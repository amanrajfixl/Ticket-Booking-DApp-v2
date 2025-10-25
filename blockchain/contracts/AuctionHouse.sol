// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "@openzeppelin/contracts/token/ERC1155/IERC1155.sol";
import "@openzeppelin/contracts/token/ERC1155/utils/ERC1155Holder.sol";

interface IEventCoreLite {
    function isActive() external view returns (bool);
    function eventEndTimestamp() external view returns (uint256);
    function platformOwner() external view returns (address);
    function platformFeeBps() external view returns (uint256);
    function resaleFeeBps() external view returns (uint256);
    function creator() external view returns (address);

    function lockUnsoldForPrimaryAuction(uint256 tierId, uint256 lotId, address initiator, uint256 qty) external;
    function unlockPrimaryAuction(uint256 tierId, uint256 lotId) external;
    function settlePrimaryAuctionMint(uint256 tierId, uint256 lotId, address to, uint256 qty) external payable;
    function auctionTokenId(uint256 tierId, uint256 lotId) external pure returns (uint256);
}

/**
 * @title AuctionHouse
 * @dev English auctions for:
 *  - PRIMARY (unsold locked in Event; mint on settle)
 *  - RESALE (escrowed ERC1155; transfer on settle)
 * Settle restrictor: only creator/seller/winner or platform admin.
 * Min bid increment per lot.
 */
contract AuctionHouse is ERC1155Holder, ReentrancyGuard {
    // ---- Shared bid escrow ----
    struct BidEscrow {
        address highestBidder;
        uint256 highestBid;
        bool settled;
        uint64 startTime;
        uint64 endTime;
        uint96 startPrice;
        uint96 minIncrement; // creator-set minimal increment
    }

    // PRIMARY lot: mints from locked unsold
    struct PrimaryLot {
        address eventAddr;
        uint256 tierId;
        uint256 quantity; // total reserved/locked
        BidEscrow esc;
    }

    // RESALE lot: escrowed tokenId
    struct ResaleLot {
        address eventAddr;
        uint256 tokenId;
        uint256 quantity;
        address seller;
        BidEscrow esc;
    }

    uint256 public nextPrimaryId;
    uint256 public nextResaleId;

    mapping(uint256 => PrimaryLot) public primaryLots;
    mapping(uint256 => ResaleLot) public resaleLots;

    // refunds for outbid bidders
    mapping(address => mapping(uint8 => mapping(uint256 => uint256))) public lockedRefunds; // user => (0 primary/1 resale) => lotId => wei

    // ---- Events ----
    event PrimaryCreated(uint256 indexed lotId, address indexed eventAddr, uint256 indexed tierId, uint256 qty, uint96 startPrice, uint96 minIncrement, uint64 startTime, uint64 endTime);
    event ResaleCreated(uint256 indexed lotId, address indexed seller, address indexed eventAddr, uint256 tokenId, uint256 qty, uint96 startPrice, uint96 minIncrement, uint64 startTime, uint64 endTime);
    event NewHighestBid(uint8 lotType, uint256 indexed lotId, address indexed bidder, uint256 amount);
    event Settled(uint8 lotType, uint256 indexed lotId, address indexed caller, address indexed winner, uint256 winningBid);
    event RefundWithdrawn(address indexed user, uint8 lotType, uint256 indexed lotId, uint256 amount);
    event PrimaryCanceledNoBids(uint256 indexed lotId);
    event ResaleCanceledNoBids(uint256 indexed lotId);

    // ---- Errors ----
    error Invalid();
    error InvalidTime();
    error AuctionLive();
    error AuctionEnded();
    error AuctionNotYetEnded();
    error AuctionAlreadySettled();
    error BidTooLow();
    error NotAllowed(); // settle restrictor
    error TransferFailed();
    error NothingToWithdraw();

    // ---------- PRIMARY ----------
    function createPrimaryAuction(
        address eventAddr,
        uint256 tierId,
        uint256 quantity,
        uint64 startTime,
        uint64 endTime,
        uint96 startPrice,
        uint96 minIncrement
    ) external nonReentrant returns (uint256 lotId) {
        if (quantity == 0 || startPrice == 0) revert Invalid();
        if (endTime <= startTime || endTime <= block.timestamp) revert InvalidTime();
        if (minIncrement == 0) revert Invalid();

        IEventCoreLite E = IEventCoreLite(eventAddr);
        if (!E.isActive() || endTime >= E.eventEndTimestamp()) revert InvalidTime();

        lotId = nextPrimaryId++;

        // Lock unsold (only Event creator can lock, enforced inside Event)
        E.lockUnsoldForPrimaryAuction(tierId, lotId, msg.sender, quantity);

        primaryLots[lotId] = PrimaryLot({
            eventAddr: eventAddr,
            tierId: tierId,
            quantity: quantity,
            esc: BidEscrow({
                highestBidder: address(0),
                highestBid: 0,
                settled: false,
                startTime: startTime,
                endTime: endTime,
                startPrice: startPrice,
                minIncrement: minIncrement
            })
        });

        emit PrimaryCreated(lotId, eventAddr, tierId, quantity, startPrice, minIncrement, startTime, endTime);
    }

    function bidPrimary(uint256 lotId) external payable nonReentrant {
        PrimaryLot storage L = primaryLots[lotId];
        BidEscrow storage B = L.esc;
        if (block.timestamp < B.startTime) revert AuctionLive();
        if (block.timestamp >= B.endTime) revert AuctionEnded();
        if (B.settled) revert AuctionAlreadySettled();

        if (B.highestBid == 0) {
            if (msg.value < B.startPrice) revert BidTooLow();
        } else {
            if (msg.value < B.highestBid + B.minIncrement) revert BidTooLow();
            lockedRefunds[B.highestBidder][0][lotId] += B.highestBid;
        }
        B.highestBidder = msg.sender;
        B.highestBid = msg.value;

        emit NewHighestBid(0, lotId, msg.sender, msg.value);
    }

    function _primarySettleAllowed(PrimaryLot storage L) internal view returns (bool) {
        IEventCoreLite E = IEventCoreLite(L.eventAddr);
        address platformAdmin = E.platformOwner();
        address eventCreator  = E.creator();
        return (msg.sender == platformAdmin || msg.sender == eventCreator || msg.sender == L.esc.highestBidder);
    }

    function settlePrimary(uint256 lotId) external nonReentrant {
        PrimaryLot storage L = primaryLots[lotId];
        BidEscrow storage B = L.esc;
        if (block.timestamp < B.endTime) revert AuctionNotYetEnded();
        if (B.settled) revert AuctionAlreadySettled();
        if (!_primarySettleAllowed(L)) revert NotAllowed();

        IEventCoreLite E = IEventCoreLite(L.eventAddr);
        B.settled = true;

        bool okSettle = false;
        if (B.highestBidder != address(0) && E.isActive() && block.timestamp < E.eventEndTimestamp()) {
            // deliver tickets and split funds inside Event
            try E.settlePrimaryAuctionMint{value: B.highestBid}(L.tierId, lotId, B.highestBidder, L.quantity) {
                okSettle = true;
            } catch {
                okSettle = false;
            }
        }

        if (!okSettle) {
            // unlock and refund winner
            try E.unlockPrimaryAuction(L.tierId, lotId) {} catch {}
            if (B.highestBid > 0) {
                (bool ok, ) = B.highestBidder.call{value: B.highestBid}("");
                if (!ok) revert TransferFailed();
            }
            emit Settled(0, lotId, msg.sender, address(0), 0);
            return;
        }

        emit Settled(0, lotId, msg.sender, B.highestBidder, B.highestBid);
    }

    function cancelPrimaryNoBids(uint256 lotId) external nonReentrant {
        PrimaryLot storage L = primaryLots[lotId];
        BidEscrow storage B = L.esc;
        if (B.highestBidder != address(0)) revert AuctionAlreadySettled();
        if (block.timestamp >= B.endTime) revert AuctionEnded();

        // only platform admin or event creator may cancel no-bid lot
        IEventCoreLite E = IEventCoreLite(L.eventAddr);
        address platformAdmin = E.platformOwner();
        address eventCreator  = E.creator();
        if (msg.sender != platformAdmin && msg.sender != eventCreator) revert NotAllowed();

        try E.unlockPrimaryAuction(L.tierId, lotId) {} catch {}
        B.settled = true; // mark as terminal to prevent new bids via race
        emit PrimaryCanceledNoBids(lotId);
    }

    function withdrawPrimaryRefund(uint256 lotId) external nonReentrant {
        PrimaryLot storage L = primaryLots[lotId];
        if (block.timestamp < L.esc.endTime) revert AuctionNotYetEnded();
        uint256 amt = lockedRefunds[msg.sender][0][lotId];
        if (amt == 0) revert NothingToWithdraw();
        lockedRefunds[msg.sender][0][lotId] = 0;
        (bool ok, ) = msg.sender.call{value: amt}("");
        if (!ok) revert TransferFailed();
        emit RefundWithdrawn(msg.sender, 0, lotId, amt);
    }

    // ---------- RESALE ----------
    function createResaleAuction(
        address eventAddr,
        uint256 tokenId,
        uint256 quantity,
        uint64 startTime,
        uint64 endTime,
        uint96 startPrice,
        uint96 minIncrement
    ) external nonReentrant returns (uint256 lotId) {
        if (quantity == 0 || startPrice == 0) revert Invalid();
        if (endTime <= startTime || endTime <= block.timestamp) revert InvalidTime();
        if (minIncrement == 0) revert Invalid();

        IEventCoreLite E = IEventCoreLite(eventAddr);
        if (!E.isActive() || endTime >= E.eventEndTimestamp()) revert InvalidTime();

        // escrow
        IERC1155(eventAddr).safeTransferFrom(msg.sender, address(this), tokenId, quantity, "");

        lotId = nextResaleId++;
        resaleLots[lotId] = ResaleLot({
            eventAddr: eventAddr,
            tokenId: tokenId,
            quantity: quantity,
            seller: msg.sender,
            esc: BidEscrow({
                highestBidder: address(0),
                highestBid: 0,
                settled: false,
                startTime: startTime,
                endTime: endTime,
                startPrice: startPrice,
                minIncrement: minIncrement
            })
        });

        emit ResaleCreated(lotId, msg.sender, eventAddr, tokenId, quantity, startPrice, minIncrement, startTime, endTime);
    }

    function bidResale(uint256 lotId) external payable nonReentrant {
        ResaleLot storage L = resaleLots[lotId];
        BidEscrow storage B = L.esc;
        if (block.timestamp < B.startTime) revert AuctionLive();
        if (block.timestamp >= B.endTime) revert AuctionEnded();
        if (B.settled) revert AuctionAlreadySettled();

        if (B.highestBid == 0) {
            if (msg.value < B.startPrice) revert BidTooLow();
        } else {
            if (msg.value < B.highestBid + B.minIncrement) revert BidTooLow();
            lockedRefunds[B.highestBidder][1][lotId] += B.highestBid;
        }
        B.highestBidder = msg.sender;
        B.highestBid = msg.value;

        emit NewHighestBid(1, lotId, msg.sender, msg.value);
    }

    function _resaleSettleAllowed(ResaleLot storage L) internal view returns (bool) {
        IEventCoreLite E = IEventCoreLite(L.eventAddr);
        address platformAdmin = E.platformOwner();
        return (msg.sender == platformAdmin || msg.sender == L.seller || msg.sender == L.esc.highestBidder);
    }

    function settleResale(uint256 lotId) external nonReentrant {
        ResaleLot storage L = resaleLots[lotId];
        BidEscrow storage B = L.esc;
        if (block.timestamp < B.endTime) revert AuctionNotYetEnded();
        if (B.settled) revert AuctionAlreadySettled();
        if (!_resaleSettleAllowed(L)) revert NotAllowed();

        IEventCoreLite E = IEventCoreLite(L.eventAddr);
        B.settled = true;

        if (B.highestBidder != address(0) && E.isActive() && block.timestamp < E.eventEndTimestamp()) {
            // pay seller minus resale fee, transfer escrowed tickets to winner
            uint256 feeBps = E.resaleFeeBps();
            uint256 fee = (B.highestBid * feeBps) / 10_000;
            uint256 sellerProceeds = B.highestBid - fee;
            address platformAdmin = E.platformOwner();

            IERC1155(L.eventAddr).safeTransferFrom(address(this), B.highestBidder, L.tokenId, L.quantity, "");

            if (fee > 0) {
                (bool okF, ) = platformAdmin.call{value: fee}("");
                if (!okF) revert TransferFailed();
            }
            (bool okS, ) = L.seller.call{value: sellerProceeds}("");
            if (!okS) revert TransferFailed();

            emit Settled(1, lotId, msg.sender, B.highestBidder, B.highestBid);
        } else {
            // return escrow and refund winner if any
            IERC1155(L.eventAddr).safeTransferFrom(address(this), L.seller, L.tokenId, L.quantity, "");
            if (B.highestBid > 0) {
                (bool ok, ) = B.highestBidder.call{value: B.highestBid}("");
                if (!ok) revert TransferFailed();
            }
            emit Settled(1, lotId, msg.sender, address(0), 0);
        }
    }

    function cancelResaleNoBids(uint256 lotId) external nonReentrant {
        ResaleLot storage L = resaleLots[lotId];
        BidEscrow storage B = L.esc;
        if (B.highestBidder != address(0)) revert AuctionAlreadySettled();
        if (block.timestamp >= B.endTime) revert AuctionEnded();
        if (msg.sender != L.seller) revert NotAllowed();

        B.settled = true;
        IERC1155(L.eventAddr).safeTransferFrom(address(this), L.seller, L.tokenId, L.quantity, "");
        emit ResaleCanceledNoBids(lotId);
    }

    function withdrawResaleRefund(uint256 lotId) external nonReentrant {
        ResaleLot storage L = resaleLots[lotId];
        if (block.timestamp < L.esc.endTime) revert AuctionNotYetEnded();
        uint256 amt = lockedRefunds[msg.sender][1][lotId];
        if (amt == 0) revert NothingToWithdraw();
        lockedRefunds[msg.sender][1][lotId] = 0;
        (bool ok, ) = msg.sender.call{value: amt}("");
        if (!ok) revert TransferFailed();
        emit RefundWithdrawn(msg.sender, 1, lotId, amt);
    }
}
