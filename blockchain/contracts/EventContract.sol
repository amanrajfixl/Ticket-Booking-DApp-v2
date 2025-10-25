// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC1155/ERC1155.sol";
import "@openzeppelin/contracts/token/ERC1155/utils/ERC1155Holder.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

/**
 * @notice Minimal interface used by AuctionHouse.
 */
interface IEventCore {
    function isActive() external view returns (bool);
    function eventEndTimestamp() external view returns (uint256);
    function platformOwner() external view returns (address);
    function platformFeeBps() external view returns (uint256);
    function resaleFeeBps() external view returns (uint256);
    function creator() external view returns (address);

    // Primary hybrid locks
    function lockUnsoldForPrimaryAuction(
        uint256 tierId,
        uint256 lotId,
        address initiator,
        uint256 qty
    ) external;
    function unlockPrimaryAuction(uint256 tierId, uint256 lotId) external;
    function settlePrimaryAuctionMint(
        uint256 tierId,
        uint256 lotId,
        address to,
        uint256 qty
    ) external payable;

    // Compose derived token id for (tierId, lotId)
    function auctionTokenId(
        uint256 tierId,
        uint256 lotId
    ) external pure returns (uint256);
}

/**
 * @title EventContract
 * @dev ERC1155 event with dynamic tiers, fixed-price sales, hybrid primary auctions
 *      via per-lot locks, fixed-price resale, resale auctions (escrow in AuctionHouse),
 *      cancellations & refunds (refunds to current holder on event cancel),
 *      on-chain settle restrictor (creator/seller/winner/platformAdmin),
 *      edit rules: event time/URI anytime; tier price before sales; supply >= minted+locked.
 */
contract EventContract is ERC1155, ERC1155Holder, ReentrancyGuard, IEventCore {
    // ---------- Types ----------
    struct Tier {
        uint256 price;
        uint256 maxSupply;
        uint256 minted; // includes base + derived (auction) mints
        uint256 locked; // total locked (sum of lots)
        uint256 sales; // number of fixed-price mints (for price edit lock)
        bool exists;
    }

    struct Sale {
        address seller;
        uint256 tokenId; // supports base tierId or derived auction tokenId
        uint256 quantity;
        uint256 pricePerTicket;
    }

    struct AuctionRefundPot {
        uint256 unitsRemaining; // total units minted for this lot minus burned on refund
        uint256 weiRemaining; // total paid for this lot minus refunded
    }

    // ---------- Constants ----------
    uint256 public constant MAX_BPS = 10_000;
    uint256 private constant SHIFT = 128; // tokenId packing: (lotId << 128) | tierId

    // ---------- State ----------
    address public immutable override creator;
    uint256 public override eventEndTimestamp;
    uint256 public immutable cancellationDeadline;
    uint256 public immutable override platformFeeBps;
    uint256 public immutable override resaleFeeBps;
    address public immutable override platformOwner;

    bool public isActive = true;

    // baseURI is single for all ids
    string private _baseURIPlain;

    // Tiers by tierId (base token id == tierId)
    mapping(uint256 => Tier) public tiers;
    uint256 public tierCount;

    // Primary hybrid locks: tierId => lotId => qty
    mapping(uint256 => mapping(uint256 => uint256)) public lockedByLot;

    // Auction refund pots: for derived tokenId (lot sub-id)
    mapping(uint256 => AuctionRefundPot) public auctionRefundPotByToken;

    // Accounting
    uint256 public proceeds; // creator's share (primary + primary-auction)
    uint256 public platformFeesAccrued; // platform fees (primary + resale + primary-auction)

    // External AuctionHouse (must be set by creator)
    address public auctionHouse;

    // Resale fixed-price listings
    mapping(uint256 => Sale) public activeSales;
    uint256 private _nextSaleId;

    // ---------- Events ----------
    event TierCreated(uint256 indexed tierId, uint256 price, uint256 maxSupply);
    event TierPriceUpdated(uint256 indexed tierId, uint256 newPrice);
    event TierSupplyUpdated(uint256 indexed tierId, uint256 newSupply);
    event EventDateUpdated(uint256 newEndTimestamp);
    event URIUpdated(string newURI);
    event AuctionHouseSet(address indexed addr);

    event TicketsPurchased(
        uint256 indexed tierId,
        address indexed buyer,
        uint256 quantity,
        uint256 totalPaid
    );
    event TicketCancelled(
        uint256 indexed tierId,
        address indexed owner,
        uint256 quantity,
        uint256 refundAmount
    );

    event EventCancelled(address indexed by);
    event RefundClaimed(
        uint256 indexed tokenId,
        address indexed holder,
        uint256 quantity,
        uint256 refundAmount
    );

    event EventProceedsWithdrawn(
        address indexed to,
        uint256 creatorAmount,
        uint256 platformAmount
    );
    event PlatformFeesWithdrawn(address indexed to, uint256 amount);

    event TicketListed(
        uint256 indexed saleId,
        address indexed seller,
        uint256 indexed tokenId,
        uint256 quantity,
        uint256 pricePerTicket
    );
    event ListingCancelled(uint256 indexed saleId, address indexed seller);
    event TicketResold(
        uint256 indexed saleId,
        address indexed seller,
        address indexed buyer,
        uint256 tokenId,
        uint256 quantity,
        uint256 totalCost
    );
    event ResalePriceUpdated(uint256 indexed saleId, uint256 newPricePerTicket);

    // ---------- Errors ----------
    error NotCreator();
    error NotAuctionHouse();
    error NotPlatformAdmin();
    error ZeroAddress();
    error Invalid();
    error EventEnded();
    error EventInactive();
    error DeadlinePassed();
    error InsufficientTickets();
    error InsufficientFunds();
    error InvalidPrice();
    error InvalidQty();
    error SupplyBelowMintedLocked();
    error ListingNotFound();
    error OnlySeller();
    error NoFunds();
    error TransferFailed();

    modifier onlyCreator() {
        if (msg.sender != creator) revert NotCreator();
        _;
    }
    modifier onlyAuctionHouse() {
        if (msg.sender != auctionHouse) revert NotAuctionHouse();
        _;
    }
    modifier onlyPlatformAdmin() {
        if (msg.sender != platformOwner) revert NotPlatformAdmin();
        _;
    }

    constructor(
        address _creator,
        uint256 _eventEndTimestamp,
        uint256 _cancellationDeadline,
        string memory _uri,
        uint256 _platformFeeBps,
        uint256 _resaleFeeBps,
        address _platformOwner,
        address _auctionHouse, // ✅ NEW PARAMETER
        uint256[] memory _tierPrices,
        uint256[] memory _tierMaxSupplies
    ) ERC1155(_uri) {
        if (_creator == address(0) || _platformOwner == address(0))
            revert ZeroAddress();
        if (_eventEndTimestamp <= block.timestamp) revert Invalid();
        if (_cancellationDeadline >= _eventEndTimestamp) revert Invalid();

        creator = _creator;
        eventEndTimestamp = _eventEndTimestamp;
        cancellationDeadline = _cancellationDeadline;
        platformFeeBps = _platformFeeBps;
        resaleFeeBps = _resaleFeeBps;
        platformOwner = _platformOwner;
        auctionHouse = _auctionHouse; // ✅ SET IN CONSTRUCTOR
        _baseURIPlain = _uri;

        if (
            _tierPrices.length == 0 ||
            _tierPrices.length != _tierMaxSupplies.length
        ) revert Invalid();

        for (uint256 i = 0; i < _tierPrices.length; i++) {
            if (_tierPrices[i] == 0 || _tierMaxSupplies[i] == 0)
                revert Invalid();
            tiers[i] = Tier({
                price: _tierPrices[i],
                maxSupply: _tierMaxSupplies[i],
                minted: 0,
                locked: 0,
                sales: 0,
                exists: true
            });
            emit TierCreated(i, _tierPrices[i], _tierMaxSupplies[i]);
        }
        tierCount = _tierPrices.length;
    }

    // ---------- Helpers ----------
    function isEventActive() internal view {
        if (!isActive) revert EventInactive();
        if (block.timestamp >= eventEndTimestamp) revert EventEnded();
    }

    function _requireExists(uint256 tierId) internal view {
        if (!tiers[tierId].exists) revert Invalid();
    }

    function uri(uint256) public view override returns (string memory) {
        return _baseURIPlain;
    }

    function auctionTokenId(
        uint256 tierId,
        uint256 lotId
    ) public pure override returns (uint256) {
        // lotId in high bits, tierId in low bits (base tier tokens are exactly == tierId when lotId == 0)
        return (uint256(lotId) << SHIFT) | tierId;
    }

    function _splitTokenId(
        uint256 tokenId
    ) internal pure returns (uint256 tierId, uint256 lotId) {
        tierId = uint256(uint128(tokenId));
        lotId = tokenId >> SHIFT;
    }

    // ---------- Admin / Edits ----------
    function setAuctionHouse(address _house) external onlyCreator {
        if (_house == address(0)) revert ZeroAddress();
        auctionHouse = _house;
        emit AuctionHouseSet(_house);
    }

    function updateEventDate(uint256 newEnd) external onlyCreator {
        require(newEnd > block.timestamp, "end <= now");
        require(newEnd > cancellationDeadline, "end <= cancelDeadline"); // ← add this line
        eventEndTimestamp = newEnd;
        emit EventDateUpdated(newEnd);
    }

    function setURI(string calldata newURI) external onlyCreator {
        _baseURIPlain = newURI;
        emit URIUpdated(newURI);
    }

    function addTier(uint256 price, uint256 maxSupply) external onlyCreator {
        if (price == 0 || maxSupply == 0) revert Invalid();
        uint256 id = tierCount;
        tiers[id] = Tier({
            price: price,
            maxSupply: maxSupply,
            minted: 0,
            locked: 0,
            sales: 0,
            exists: true
        });
        tierCount = id + 1;
        emit TierCreated(id, price, maxSupply);
    }

    function updateTierPrice(
        uint256 tierId,
        uint256 newPrice
    ) external onlyCreator {
        _requireExists(tierId);
        if (newPrice == 0) revert InvalidPrice();
        if (tiers[tierId].sales > 0 || tiers[tierId].minted > 0)
            revert Invalid(); // price locked after first sale/auction mint
        tiers[tierId].price = newPrice;
        emit TierPriceUpdated(tierId, newPrice);
    }

    function updateTierSupply(
        uint256 tierId,
        uint256 newSupply
    ) external onlyCreator {
        _requireExists(tierId);
        Tier storage t = tiers[tierId];
        if (newSupply < t.minted + t.locked) revert SupplyBelowMintedLocked();
        t.maxSupply = newSupply;
        emit TierSupplyUpdated(tierId, newSupply);
    }

    // ---------- Primary fixed-price ----------
    function buyTickets(
        uint256 tierId,
        uint256 quantity
    ) external payable nonReentrant {
        if (quantity == 0) revert InvalidQty();
        _requireExists(tierId);
        isEventActive();

        Tier storage t = tiers[tierId];
        if (t.minted + t.locked + quantity > t.maxSupply)
            revert InsufficientTickets();

        uint256 total = t.price * quantity;
        if (msg.value < total) revert InsufficientFunds();

        uint256 fee = (total * platformFeeBps) / MAX_BPS;
        platformFeesAccrued += fee;
        proceeds += (total - fee);

        t.minted += quantity;
        t.sales += quantity;

        _mint(msg.sender, tierId, quantity, "");

        if (msg.value > total) {
            (bool ok, ) = msg.sender.call{value: msg.value - total}("");
            if (!ok) revert TransferFailed();
        }

        emit TicketsPurchased(tierId, msg.sender, quantity, total);
    }

    function cancelMyTicket(
        uint256 tierId,
        uint256 quantity
    ) external nonReentrant {
        if (quantity == 0) revert InvalidQty();
        _requireExists(tierId);
        if (!isActive) revert EventInactive();
        if (block.timestamp >= cancellationDeadline) revert DeadlinePassed();
        // Only base tokens (tierId) are cancellable; derived auction tokens are not
        if (balanceOf(msg.sender, tierId) < quantity)
            revert InsufficientTickets();

        Tier storage t = tiers[tierId];
        uint256 refundAmount = t.price * quantity;

        // reverse accounting
        uint256 fee = (refundAmount * platformFeeBps) / MAX_BPS;
        if (platformFeesAccrued >= fee) platformFeesAccrued -= fee;
        uint256 creatorPortion = refundAmount - fee;
        if (proceeds >= creatorPortion) proceeds -= creatorPortion;

        t.minted -= quantity;
        t.sales -= quantity;
        _burn(msg.sender, tierId, quantity);

        (bool ok, ) = msg.sender.call{value: refundAmount}("");
        if (!ok) revert TransferFailed();

        emit TicketCancelled(tierId, msg.sender, quantity, refundAmount);
    }

    // ---------- Event cancel & refunds ----------
    function cancelEvent() external onlyCreator {
        if (!isActive) revert EventInactive();
        isActive = false;
        emit EventCancelled(msg.sender);
    }

    /**
     * @dev Refunds to current holder on event cancel.
     * - Base tokens (no lot): refund = tier.price * qty
     * - Derived auction tokens (with lot): refund from per-lot pot (weiRemaining / unitsRemaining)
     * Burns the tokens.
     */
    function claimRefund(
        uint256 tokenId,
        uint256 quantity
    ) external nonReentrant {
        if (quantity == 0) revert InvalidQty();
        if (isActive) revert EventInactive(); // must be canceled
        if (balanceOf(msg.sender, tokenId) < quantity)
            revert InsufficientTickets();

        (uint256 tierId, uint256 lotId) = _splitTokenId(tokenId);
        Tier storage t = tiers[tierId];
        uint256 refundAmount;

        if (lotId == 0) {
            refundAmount = t.price * quantity;

            // reverse fees & proceeds
            uint256 fee = (refundAmount * platformFeeBps) / MAX_BPS;
            if (platformFeesAccrued >= fee) platformFeesAccrued -= fee;
            uint256 creatorPart = refundAmount - fee;
            if (proceeds >= creatorPart) proceeds -= creatorPart;

            t.minted -= quantity;
        } else {
            AuctionRefundPot storage pot = auctionRefundPotByToken[tokenId];
            require(
                pot.unitsRemaining >= quantity && pot.weiRemaining > 0,
                "no pot"
            );
            // proportional with integer floor; last claim sweeps remainder
            refundAmount = (pot.weiRemaining * quantity) / pot.unitsRemaining;
            pot.unitsRemaining -= quantity;
            pot.weiRemaining -= refundAmount;

            // reverse accounting mirrors primary-auction split:
            uint256 fee = (refundAmount * platformFeeBps) / MAX_BPS;
            if (platformFeesAccrued >= fee) platformFeesAccrued -= fee;
            uint256 creatorPart = refundAmount - fee;
            if (proceeds >= creatorPart) proceeds -= creatorPart;

            t.minted -= quantity;
        }

        _burn(msg.sender, tokenId, quantity);

        (bool ok, ) = msg.sender.call{value: refundAmount}("");
        if (!ok) revert TransferFailed();

        emit RefundClaimed(tokenId, msg.sender, quantity, refundAmount);
    }

    // ---------- Withdraws (after event end & still active) ----------
    function withdrawEventProceeds() external nonReentrant {
        if (msg.sender != creator) revert NotCreator();
        if (!isActive) revert EventInactive(); // canceled events must refund first
        if (block.timestamp <= eventEndTimestamp) revert EventEnded();

        uint256 c = proceeds;
        uint256 p = platformFeesAccrued;
        if (c == 0 && p == 0) revert NoFunds();

        proceeds = 0;
        platformFeesAccrued = 0;

        if (c > 0) {
            (bool ok1, ) = msg.sender.call{value: c}("");
            if (!ok1) revert TransferFailed();
        }
        if (p > 0) {
            (bool ok2, ) = platformOwner.call{value: p}("");
            if (!ok2) revert TransferFailed();
        }
        emit EventProceedsWithdrawn(msg.sender, c, p);
    }

    function withdrawPlatformFees() external onlyPlatformAdmin nonReentrant {
        if (!isActive) revert EventInactive();
        if (block.timestamp <= eventEndTimestamp) revert EventEnded();
        uint256 p = platformFeesAccrued;
        if (p == 0) revert NoFunds();
        platformFeesAccrued = 0;
        (bool ok, ) = platformOwner.call{value: p}("");
        if (!ok) revert TransferFailed();
        emit PlatformFeesWithdrawn(platformOwner, p);
    }

    // ---------- Hybrid primary locks used by AuctionHouse ----------
    function lockUnsoldForPrimaryAuction(
        uint256 tierId,
        uint256 lotId,
        address initiator,
        uint256 qty
    ) external override onlyAuctionHouse {
        if (qty == 0) revert InvalidQty();
        _requireExists(tierId);
        isEventActive();
        if (initiator != creator) revert NotCreator();

        Tier storage t = tiers[tierId];
        if (t.minted + t.locked + qty > t.maxSupply)
            revert InsufficientTickets();

        t.locked += qty;
        lockedByLot[tierId][lotId] += qty;
    }

    function unlockPrimaryAuction(
        uint256 tierId,
        uint256 lotId
    ) external override onlyAuctionHouse {
        uint256 lockedQty = lockedByLot[tierId][lotId];
        if (lockedQty == 0) return;
        Tier storage t = tiers[tierId];
        t.locked -= lockedQty;
        lockedByLot[tierId][lotId] = 0;
    }

    function settlePrimaryAuctionMint(
        uint256 tierId,
        uint256 lotId,
        address to,
        uint256 qty
    ) external payable override onlyAuctionHouse nonReentrant {
        if (qty == 0 || to == address(0)) revert Invalid();
        _requireExists(tierId);
        isEventActive();

        uint256 lockedQty = lockedByLot[tierId][lotId];
        require(lockedQty == qty, "partial settle not allowed");
        Tier storage t = tiers[tierId];

        // funds flow: msg.value = winning bid
        uint256 total = msg.value;
        uint256 fee = (total * platformFeeBps) / MAX_BPS;
        platformFeesAccrued += fee;
        proceeds += (total - fee);

        // consume locks and mint derived tokens
        lockedByLot[tierId][lotId] = lockedQty - qty;
        t.locked -= qty;
        t.minted += qty;

        uint256 derivedId = auctionTokenId(tierId, lotId);
        _mint(to, derivedId, qty, "");

        // initialize refund pot for this derived tokenId
        AuctionRefundPot storage pot = auctionRefundPotByToken[derivedId];
        pot.unitsRemaining += qty;
        pot.weiRemaining += total;
    }

    // ---------- Fixed-price resale (tokenId-aware) ----------
    function listTicketsForResale(
        uint256 tokenId,
        uint256 quantity,
        uint256 pricePerTicket
    ) external {
        if (quantity == 0) revert InvalidQty();
        if (pricePerTicket == 0) revert InvalidPrice();
        isEventActive();
        if (balanceOf(msg.sender, tokenId) < quantity)
            revert InsufficientTickets();

        _safeTransferFrom(msg.sender, address(this), tokenId, quantity, "");
        uint256 saleId = _nextSaleId++;
        activeSales[saleId] = Sale({
            seller: msg.sender,
            tokenId: tokenId,
            quantity: quantity,
            pricePerTicket: pricePerTicket
        });

        emit TicketListed(
            saleId,
            msg.sender,
            tokenId,
            quantity,
            pricePerTicket
        );
    }

    function updateResalePrice(
        uint256 saleId,
        uint256 newPricePerTicket
    ) external {
        Sale storage s = activeSales[saleId];
        if (s.seller != msg.sender) revert OnlySeller();
        if (newPricePerTicket == 0) revert InvalidPrice();
        isEventActive();
        s.pricePerTicket = newPricePerTicket;
        emit ResalePriceUpdated(saleId, newPricePerTicket);
    }

    function cancelResaleListing(uint256 saleId) external {
        Sale storage s = activeSales[saleId];
        if (s.seller != msg.sender) revert OnlySeller();

        address seller = s.seller;
        uint256 tokenId = s.tokenId;
        uint256 qty = s.quantity;
        delete activeSales[saleId];

        _safeTransferFrom(address(this), seller, tokenId, qty, "");
        emit ListingCancelled(saleId, seller);
    }

    function purchaseResoldTickets(
        uint256 saleId,
        uint256 quantity
    ) external payable nonReentrant {
        if (quantity == 0) revert InvalidQty();
        Sale storage s = activeSales[saleId];
        if (s.seller == address(0)) revert ListingNotFound();
        isEventActive();
        if (s.quantity < quantity) revert InsufficientTickets();

        uint256 total = s.pricePerTicket * quantity;
        if (msg.value < total) revert InsufficientFunds();

        // fees to platform only (no creator royalty)
        uint256 fee = (total * resaleFeeBps) / MAX_BPS;
        platformFeesAccrued += fee;
        uint256 toSeller = total - fee;

        s.quantity -= quantity;
        _safeTransferFrom(address(this), msg.sender, s.tokenId, quantity, "");

        if (s.quantity == 0) delete activeSales[saleId];

        (bool okS, ) = s.seller.call{value: toSeller}("");
        if (!okS) revert TransferFailed();

        if (msg.value > total) {
            (bool okR, ) = msg.sender.call{value: msg.value - total}("");
            if (!okR) revert TransferFailed();
        }

        emit TicketResold(
            saleId,
            s.seller,
            msg.sender,
            s.tokenId,
            quantity,
            total
        );
    }

    function supportsInterface(
        bytes4 interfaceId
    ) public view override(ERC1155, ERC1155Holder) returns (bool) {
        return super.supportsInterface(interfaceId);
    }

    // ---------- Transfer guard ----------
    function _update(
        address from,
        address to,
        uint256[] memory ids,
        uint256[] memory amounts
    ) internal override(ERC1155) {
        super._update(from, to, ids, amounts);

        // Block secondary transfers after event end / when canceled,
        // BUT allow escrow returns from this contract (e.g., cancelResaleListing).
        if (from != address(0) && to != address(0)) {
            bool isEscrowReturn = (from == address(this));
            if (!isEscrowReturn) {
                if (block.timestamp >= eventEndTimestamp) revert EventEnded();
                if (!isActive) revert EventInactive();
            }
        }
    }
}

/**
 * @dev A tiny deployer so the factory can stay small and upgradable independently if you wish.
 */
contract EventDeployer {
    function deployEvent(
        address creator,
        uint256 endTs,
        uint256 cancelDeadline,
        string calldata uri,
        uint256 platformFeeBps,
        uint256 resaleFeeBps,
        address platformOwner,
        address auctionHouse, // ✅ NEW PARAMETER
        uint256[] calldata prices,
        uint256[] calldata supplies
    ) external returns (address) {
        EventContract ec = new EventContract(
            creator,
            endTs,
            cancelDeadline,
            uri,
            platformFeeBps,
            resaleFeeBps,
            platformOwner,
            auctionHouse, // ✅ PASS TO CONSTRUCTOR
            prices,
            supplies
        );
        return address(ec);
    }
}
