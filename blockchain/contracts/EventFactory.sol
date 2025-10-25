// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/Ownable.sol";

interface IEventDeployer {
    function deployEvent(
        address creator,
        uint256 eventEndTimestamp,
        uint256 cancellationDeadlineTimestamp,
        string calldata uri,
        uint256 platformFeeBps,
        uint256 resaleFeeBps,
        address platformOwner,
        address auctionHouse, // ✅ FIX #1: Pass auction house to constructor
        uint256[] calldata tierPrices,
        uint256[] calldata tierMaxSupplies
    ) external returns (address);
}

/**
 * @title EventFactory
 * @dev Platform admin = owner(). Manages defaults and deploys EventContract instances.
 *      Includes comprehensive validation, indexing, and safety features.
 */
contract EventFactory is Ownable {
    // ========== Constants ==========
    uint256 public constant MAX_BPS = 10_000;
    uint256 public constant MAX_TIERS_PER_EVENT = 50; // Gas limit protection
    uint256 public constant MIN_EVENT_DURATION = 1 hours;
    uint256 public constant MIN_CANCELLATION_BUFFER = 1 hours;

    // ========== State Variables ==========
    uint256 public defaultPlatformFeeBps; // Applied to primary sales/primary-auction settles
    uint256 public defaultResaleFeeBps;   // Applied to resale (fixed or auction) sales
    
    address public immutable eventDeployer; // Trusted deployer contract
    address public auctionHouse;           // AuctionHouse contract address
    bool public paused;                    // Emergency pause for deployments

    // Event registry
    address[] public deployedEvents;
    mapping(address => address[]) public eventsByCreator;
    mapping(address => bool) public isDeployedEvent;

    // ========== Events ==========
    event NewEventCreated(
        address indexed eventAddr,
        address indexed creator,
        uint256 eventEndTimestamp,
        uint256 tierCount
    );
    event DefaultPlatformFeeUpdated(uint256 newBps);
    event DefaultResaleFeeUpdated(uint256 newBps);
    event AuctionHouseUpdated(address indexed newAuctionHouse);
    event PausedUpdated(bool paused);
    event EmergencyWithdrawal(address indexed to, uint256 amount);

    // ========== Errors ==========
    error FeeTooHigh();
    error ZeroAddress();
    error EmptyURI();
    error EventTooShort();
    error InvalidCancellationDeadline();
    error InvalidTiers();
    error ZeroPrice();
    error ZeroSupply();
    error TooManyTiers(); // ✅ FIX #2: Consistent error
    error DeploymentFailed();
    error Paused();
    error TransferFailed();

    // ========== Modifiers ==========
    modifier whenNotPaused() {
        if (paused) revert Paused();
        _;
    }

    // ========== Constructor ==========
    constructor(
        uint256 initialPlatformFeeBps,
        uint256 initialResaleFeeBps,
        address _eventDeployer
    ) Ownable(msg.sender) {
        if (initialPlatformFeeBps > MAX_BPS || initialResaleFeeBps > MAX_BPS) {
            revert FeeTooHigh();
        }
        if (_eventDeployer == address(0)) revert ZeroAddress();
        
        defaultPlatformFeeBps = initialPlatformFeeBps;
        defaultResaleFeeBps = initialResaleFeeBps;
        eventDeployer = _eventDeployer;
    }

    // ========== Admin Functions ==========
    
    /**
     * @notice Update the default platform fee for new events
     * @param newBps New fee in basis points (1 = 0.01%, 10000 = 100%)
     */
    function updateDefaultPlatformFee(uint256 newBps) external onlyOwner {
        if (newBps > MAX_BPS) revert FeeTooHigh();
        defaultPlatformFeeBps = newBps;
        emit DefaultPlatformFeeUpdated(newBps);
    }

    /**
     * @notice Update the default resale fee for new events
     * @param newBps New fee in basis points (1 = 0.01%, 10000 = 100%)
     */
    function updateDefaultResaleFee(uint256 newBps) external onlyOwner {
        if (newBps > MAX_BPS) revert FeeTooHigh();
        defaultResaleFeeBps = newBps;
        emit DefaultResaleFeeUpdated(newBps);
    }

    /**
     * @notice Set the AuctionHouse contract address
     * @dev This will be automatically passed to all newly deployed events via constructor
     * @param _auctionHouse Address of the AuctionHouse contract
     */
    function setAuctionHouse(address _auctionHouse) external onlyOwner {
        if (_auctionHouse == address(0)) revert ZeroAddress();
        auctionHouse = _auctionHouse;
        emit AuctionHouseUpdated(_auctionHouse);
    }

    /**
     * @notice Pause or unpause event deployments
     * @dev Use in case of critical bugs in EventContract or AuctionHouse
     * @param _paused True to pause, false to unpause
     */
    function setPaused(bool _paused) external onlyOwner {
        paused = _paused;
        emit PausedUpdated(_paused);
    }

    /**
     * @notice Emergency withdrawal of any ETH accidentally sent to factory
     * @dev Should never be needed in normal operation
     */
    function emergencyWithdraw() external onlyOwner {
        uint256 balance = address(this).balance;
        if (balance == 0) return;
        
        (bool ok, ) = owner().call{value: balance}("");
        if (!ok) revert TransferFailed();
        
        emit EmergencyWithdrawal(owner(), balance);
    }

    // ========== Event Creation ==========
    
    /**
     * @notice Deploy a new EventContract with full validation
     * @param eventEndTimestamp When the event ends (must be at least MIN_EVENT_DURATION from now)
     * @param cancellationDeadlineTimestamp Last moment users can cancel tickets (must be MIN_CANCELLATION_BUFFER before end)
     * @param uri Base URI for all token metadata
     * @param tierPrices Array of prices in wei for each tier
     * @param tierMaxSupplies Array of max supply for each tier
     * @return eventAddr Address of the newly deployed event contract
     */
    function createEvent(
        uint256 eventEndTimestamp,
        uint256 cancellationDeadlineTimestamp,
        string calldata uri,
        uint256[] calldata tierPrices,
        uint256[] calldata tierMaxSupplies
    ) external whenNotPaused returns (address eventAddr) {
        // ===== Input Validation =====
        
        // URI validation
        if (bytes(uri).length == 0) revert EmptyURI();
        
        // Time validation
        if (eventEndTimestamp < block.timestamp + MIN_EVENT_DURATION) {
            revert EventTooShort();
        }
        
        if (
            cancellationDeadlineTimestamp <= block.timestamp ||
            cancellationDeadlineTimestamp + MIN_CANCELLATION_BUFFER > eventEndTimestamp
        ) {
            revert InvalidCancellationDeadline();
        }
        
        // Tier validation
        if (
            tierPrices.length == 0 ||
            tierPrices.length != tierMaxSupplies.length
        ) {
            revert InvalidTiers();
        }
        
        // ✅ FIX #2: Consistent error for tier count
        if (tierPrices.length > MAX_TIERS_PER_EVENT) {
            revert TooManyTiers();
        }

        // Validate each tier
        for (uint256 i = 0; i < tierPrices.length; i++) {
            if (tierPrices[i] == 0) revert ZeroPrice();
            if (tierMaxSupplies[i] == 0) revert ZeroSupply();
        }

        // ===== Deploy Event =====
        // ✅ FIX #1: Pass auctionHouse to constructor (can be address(0) if not set yet)
        eventAddr = IEventDeployer(eventDeployer).deployEvent(
            msg.sender,
            eventEndTimestamp,
            cancellationDeadlineTimestamp,
            uri,
            defaultPlatformFeeBps,
            defaultResaleFeeBps,
            owner(),
            auctionHouse, // ✅ Passed to constructor, no post-deployment call needed
            tierPrices,
            tierMaxSupplies
        );
        
        if (eventAddr == address(0)) revert DeploymentFailed();

        // ===== Register Event =====
        deployedEvents.push(eventAddr);
        eventsByCreator[msg.sender].push(eventAddr);
        isDeployedEvent[eventAddr] = true;

        emit NewEventCreated(
            eventAddr,
            msg.sender,
            eventEndTimestamp,
            tierPrices.length
        );
    }

    /**
     * @notice Create event with custom fees (owner only)
     * @dev Allows platform admin to create special events with custom fee structure
     * @param eventEndTimestamp When the event ends
     * @param cancellationDeadlineTimestamp Last moment users can cancel tickets
     * @param uri Base URI for all token metadata
     * @param customPlatformFeeBps Custom platform fee in basis points
     * @param customResaleFeeBps Custom resale fee in basis points
     * @param tierPrices Array of prices in wei for each tier
     * @param tierMaxSupplies Array of max supply for each tier
     * @return eventAddr Address of the newly deployed event contract
     */
    function createEventWithCustomFees(
        uint256 eventEndTimestamp,
        uint256 cancellationDeadlineTimestamp,
        string calldata uri,
        uint256 customPlatformFeeBps,
        uint256 customResaleFeeBps,
        uint256[] calldata tierPrices,
        uint256[] calldata tierMaxSupplies
    ) external onlyOwner whenNotPaused returns (address eventAddr) {
        // Validate custom fees
        if (customPlatformFeeBps > MAX_BPS || customResaleFeeBps > MAX_BPS) {
            revert FeeTooHigh();
        }

        // Same validation as createEvent
        if (bytes(uri).length == 0) revert EmptyURI();
        
        if (eventEndTimestamp < block.timestamp + MIN_EVENT_DURATION) {
            revert EventTooShort();
        }
        
        if (
            cancellationDeadlineTimestamp <= block.timestamp ||
            cancellationDeadlineTimestamp + MIN_CANCELLATION_BUFFER > eventEndTimestamp
        ) {
            revert InvalidCancellationDeadline();
        }
        
        if (
            tierPrices.length == 0 ||
            tierPrices.length != tierMaxSupplies.length
        ) {
            revert InvalidTiers();
        }

        // ✅ FIX #2: Use same TooManyTiers error
        if (tierPrices.length > MAX_TIERS_PER_EVENT) {
            revert TooManyTiers();
        }

        for (uint256 i = 0; i < tierPrices.length; i++) {
            if (tierPrices[i] == 0) revert ZeroPrice();
            if (tierMaxSupplies[i] == 0) revert ZeroSupply();
        }

        // ✅ FIX #1: Pass auctionHouse to constructor
        eventAddr = IEventDeployer(eventDeployer).deployEvent(
            msg.sender,
            eventEndTimestamp,
            cancellationDeadlineTimestamp,
            uri,
            customPlatformFeeBps,
            customResaleFeeBps,
            owner(),
            auctionHouse, // ✅ Passed to constructor
            tierPrices,
            tierMaxSupplies
        );
        
        if (eventAddr == address(0)) revert DeploymentFailed();

        // Register event
        deployedEvents.push(eventAddr);
        eventsByCreator[msg.sender].push(eventAddr);
        isDeployedEvent[eventAddr] = true;

        emit NewEventCreated(
            eventAddr,
            msg.sender,
            eventEndTimestamp,
            tierPrices.length
        );
    }

    // ========== View Functions ==========
    
    /**
     * @notice Get total number of deployed events
     * @return Total count of events deployed through this factory
     */
    function getDeployedEventsCount() external view returns (uint256) {
        return deployedEvents.length;
    }

    /**
     * @notice Get paginated list of deployed events
     * @dev Use this instead of calling deployedEvents array directly to avoid gas issues
     * @param offset Starting index
     * @param limit Maximum number of results to return
     * @return events Array of event addresses
     */
    function getDeployedEvents(
        uint256 offset,
        uint256 limit
    ) external view returns (address[] memory events) {
        uint256 total = deployedEvents.length;
        
        // Return empty array if offset is beyond total
        if (offset >= total) {
            return new address[](0);
        }
        
        // Calculate end index
        uint256 end = offset + limit;
        if (end > total) {
            end = total;
        }
        
        // Build result array
        uint256 resultLength = end - offset;
        events = new address[](resultLength);
        
        for (uint256 i = 0; i < resultLength; i++) {
            events[i] = deployedEvents[offset + i];
        }
    }

    /**
     * @notice Get all events created by a specific address
     * @param creator Address of the event creator
     * @return Array of event addresses created by this address
     */
    function getEventsByCreator(
        address creator
    ) external view returns (address[] memory) {
        return eventsByCreator[creator];
    }

    /**
     * @notice Get number of events created by a specific address
     * @param creator Address of the event creator
     * @return Count of events created by this address
     */
    function getEventsCountByCreator(
        address creator
    ) external view returns (uint256) {
        return eventsByCreator[creator].length;
    }

    /**
     * @notice Check if an address is a deployed event from this factory
     * @param eventAddr Address to check
     * @return True if address is a valid event from this factory
     */
    function isValidEvent(address eventAddr) external view returns (bool) {
        return isDeployedEvent[eventAddr];
    }

    /**
     * @notice Get current configuration
     * @return platformFee Current default platform fee in basis points
     * @return resaleFee Current default resale fee in basis points
     * @return auctionHouseAddr Current auction house address
     * @return isPaused Current pause status
     * @return totalEvents Total number of deployed events
     */
    function getConfiguration() external view returns (
        uint256 platformFee,
        uint256 resaleFee,
        address auctionHouseAddr,
        bool isPaused,
        uint256 totalEvents
    ) {
        return (
            defaultPlatformFeeBps,
            defaultResaleFeeBps,
            auctionHouse,
            paused,
            deployedEvents.length
        );
    }

    /**
     * @notice Get the latest N events
     * @param count Number of recent events to return
     * @return events Array of most recent event addresses
     */
    function getLatestEvents(
        uint256 count
    ) external view returns (address[] memory events) {
        uint256 total = deployedEvents.length;
        
        if (total == 0 || count == 0) {
            return new address[](0);
        }
        
        uint256 resultCount = count > total ? total : count;
        events = new address[](resultCount);
        
        for (uint256 i = 0; i < resultCount; i++) {
            events[i] = deployedEvents[total - resultCount + i];
        }
    }
}