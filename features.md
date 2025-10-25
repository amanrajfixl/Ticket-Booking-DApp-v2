Here you go — everything in one place.

# Features (what the app supports)

* Event creation (multi-tier) and post-deploy **Add Tier**
* Event edits: **End time**, **Base URI** (anytime)
* Tier edits:

  * **Price** (only if no sales/auction mints yet)
  * **Supply** (increase anytime; decrease ≥ minted + locked)
* Primary fixed-price buys (per tier)
* User fixed-price **resale listings** (list/update price/cancel/buy)
* **Primary auctions** on **unsold** tickets (creator locks supply → auction → settle/cancel if no bids)
* **Resale auctions** for owned tickets (escrow model → auction → settle/cancel if no bids)
* Bidding: English auction (no time extension) with **per-lot min bid increment**
* Settlement (role-gated on-chain):

  * Primary: creator OR winner OR platform admin
  * Resale: seller OR winner OR platform admin
* Event cancel (creator): refunds go to **current holder**

  * Base tokens: price × qty
  * Auction tokens: proportional from lot pot
* Withdrawals (after event end & still active):

  * **Creator**: proceeds
  * **Platform admin**: platform fees
* Transfer guard: no transfers after event end / when canceled
* Activity/logs for purchases, bids, listings, settlements, refunds, edits
* Wallet & balances: show base (tierId) + derived (auction lot) tokens

---

# UI inputs (by screen / modal)

## Create Event (wizard)

* **Base URI** (string)
* **Event End Date/Time** (datetime > now)
* **Cancellation Deadline** (datetime < end)
* **Tiers** (repeatable rows):

  * **Price (ETH)** (number > 0)
  * **Max Supply** (int > 0)

## Event Manage → Add Tier

* **Price (ETH)** (number > 0)
* **Max Supply** (int > 0)

## Event Manage → Edit Tier

* **Price (ETH)** (number > 0) *(enabled only if sales==0 and minted==0)*
* **Max Supply** (int ≥ minted + locked)

## Event Manage → Edit Event

* **Event End Date/Time** (datetime > now)
* **Base URI** (string)

## Tier card → Buy

* **Quantity** (int ≥1, ≤ unsold available)
* (auto-calc) **Total (ETH)** (read-only)

## Tier card → Auction Unsold (Primary Auction modal)

* **Quantity to auction** (int ≥1, ≤ unsold available)
* **Start Price (ETH)** (number > 0)
* **Min Bid Increment (ETH)** (number > 0)
* **Start Time** (datetime ≥ now)
* **End Time** (datetime > start, < event end)

## Ticket row → List for Resale (Fixed-price modal)

* **TokenId** (read-only display)
* **Quantity** (int ≥1, ≤ owned balance)
* **Price per ticket (ETH)** (number > 0)

## Ticket row → Create Resale Auction (modal)

* **TokenId** (read-only display)
* **Quantity** (int ≥1, ≤ owned balance)
* **Start Price (ETH)** (number > 0)
* **Min Bid Increment (ETH)** (number > 0)
* **Start Time** (datetime ≥ now)
* **End Time** (datetime > start, < event end)

## Auction Detail (live)

* **Your Bid (ETH)** (number ≥ (highestBid + minIncrement) or ≥ startPrice if first)

## Auction Detail (ended; refunds)

* **Withdraw Refund** (no input; just button if you’re outbid)

## Event Canceled → Claim Refund

* **TokenId** (select from owned)
* **Quantity** (int ≥1, ≤ owned balance)
* (read-only) **Refund Preview (ETH)**

## Admin (/admin) → Withdraw Platform Fees

* **Event Address** (string / selector)
* (read-only) **Accrued Platform Fees (ETH)**
* *(No numeric input for amount; full withdrawal per event after end)*

---

# Buttons / actions (where they appear)

* **Buy Now** (tier card)
* **List for Resale** (owned ticket row)
* **Update Price** / **Cancel Listing** (listing row)
* **Auction Unsold** (tier card → primary)
* **Create Resale Auction** (owned ticket row)
* **Place Bid** (auction detail)
* **Settle** (ended, unsettled — role-gated)
* **Cancel Auction** (no bids, before end — creator for primary / seller for resale)
* **Withdraw Refund** (outbid users)
* **Claim Refund** (event canceled, holders)
* **Add Tier**, **Edit Tier**, **Save Changes** (manage)
* **Update Event Date/URI** (manage)
* **Withdraw Proceeds** (creator, after end)
* **Withdraw Platform Fees** (admin, after end)

---

# Key validations (enforced in UI too)

* Unsold available = **maxSupply − minted − locked**
* End time > start time and < event end
* Min bid increment > 0; bid ≥ highest + increment
* Price > 0; Quantity ≥1
* Supply edit: newSupply ≥ minted + locked
* Event end: > now
* Role-gated actions: Settle/Cancel per rules above

Perfect — now that your full stack is deployed, here’s a **comprehensive product & developer doc** that maps every **smart-contract feature** → to its **UI inputs, actions, and expected flows**.
This will help your frontend / dApp UX team design clean, complete interfaces.

---

# 🎟️ Ticketchain Smart Contract Feature Documentation

**Core contracts:**

* `EventFactory` — creates and tracks event instances
* `EventContract` — manages tickets, tiers, resales, refunds, and auctions
* `EventDeployer` — minimal helper to deploy new events
* `AuctionHouse` — runs English auctions (primary or resale)

---

## 🏗 EventFactory Features

### 1️⃣ Create Event

**Purpose:** Deploy a new event with multiple tiers.

**Inputs (UI form):**

| Field                 | Type     | Example                      | Description                     |
| --------------------- | -------- | ---------------------------- | ------------------------------- |
| Event Name            | text     | “DevCon 2025”                | Off-chain label (frontend only) |
| Metadata URI          | string   | `ipfs://Qm.../metadata.json` | Base metadata for all tickets   |
| End Time              | datetime | `2025-11-10 18:00 UTC`       | Event end timestamp             |
| Cancellation Deadline | datetime | `2025-11-10 12:00 UTC`       | Last time for refunds           |
| Tier Prices           | array    | `[0.01, 0.02, 0.05]` (ETH)   | One per tier                    |
| Tier Max Supplies     | array    | `[100, 50, 10]`              | Supply caps per tier            |

**UI Actions:**

* [Create Event] → calls `createEvent()`

  * After success, show contract address & store it in backend DB.

---

### 2️⃣ Update Defaults (Admin only)

| Function                            | Inputs                        | Description                      |
| ----------------------------------- | ----------------------------- | -------------------------------- |
| `updateDefaultPlatformFee(uint256)` | e.g., `500` (5%)              | Sets default platform fee        |
| `updateDefaultResaleFee(uint256)`   | e.g., `200` (2%)              | Sets resale platform fee         |
| `setAuctionHouse(address)`          | AuctionHouse contract address | Registers auction system         |
| `setPaused(bool)`                   | true/false                    | Pauses or resumes event creation |

**UI (Admin Panel):**

* Fee sliders (%)
* Input for auction house address
* Toggle “Pause Deployments”

---

## 🎫 EventContract Features

Each event contract is ERC1155-based.
Users interact through these actions.

---

### 1️⃣ View Tiers

**Display:**

| Field       | Description                  |
| ----------- | ---------------------------- |
| `tierId`    | Tier index (0-based)         |
| `price`     | Fixed price in ETH           |
| `maxSupply` | Max mintable tickets         |
| `minted`    | Number sold                  |
| `locked`    | Number reserved for auctions |
| `sales`     | Count of primary mints       |

**UI:**

* Tier cards grid: shows price, sold %, “Buy Now” button, “Auction Unsold” (for creator)

---

### 2️⃣ Buy Tickets

**Function:** `buyTickets(tierId, quantity)` (payable)

**Inputs (UI):**

| Field    | Type     | Example |
| -------- | -------- | ------- |
| Tier     | dropdown | Tier 1  |
| Quantity | number   | 2       |

**Action Flow:**

* Show total = `price * quantity`
* Pay with wallet
* Mint to user’s wallet

---

### 3️⃣ Cancel My Ticket

**Function:** `cancelMyTicket(tierId, quantity)`

**Allowed:** Before `cancellationDeadline`
Refund = full price (ETH)

**UI Inputs:**

* Dropdown for tier
* Quantity to cancel
* Confirm → shows refund amount

---

### 4️⃣ Resale (P2P Marketplace)

**Functions:**

| Action          | Function                                                  | Inputs                  |
| --------------- | --------------------------------------------------------- | ----------------------- |
| List for resale | `listTicketsForResale(tokenId, quantity, pricePerTicket)` | Choose ticket, price    |
| Update price    | `updateResalePrice(saleId, newPricePerTicket)`            | Modify listing          |
| Cancel listing  | `cancelResaleListing(saleId)`                             | Withdraw tickets        |
| Buy from resale | `purchaseResoldTickets(saleId, quantity)`                 | Pay ETH, receive ticket |

**UI Elements:**

* **My Listings** tab
* **Create Listing** modal: select ticket, set price
* **Marketplace** tab: search by event/tier, “Buy” button

---

### 5️⃣ Creator Admin Actions

| Function                              | Description                  | Inputs                      |
| ------------------------------------- | ---------------------------- | --------------------------- |
| `updateEventDate(newEnd)`             | Extend or shorten event date | New timestamp               |
| `setURI(newURI)`                      | Update base URI (metadata)   | IPFS URI                    |
| `addTier(price, maxSupply)`           | Add new ticket tier          | Price & supply              |
| `updateTierPrice(tierId, newPrice)`   | Before any sale              | New price                   |
| `updateTierSupply(tierId, newSupply)` | Change supply                | newSupply ≥ minted + locked |

**UI (Creator Dashboard):**

* Editable event info
* Add tier form
* Date/time pickers
* Supply adjustment inputs

---

### 6️⃣ Event Cancellation

**Function:** `cancelEvent()`

**Effect:**
Locks all transfers and sales; holders can claim refunds.

**UI:**

* “Cancel Event” button (creator only)
* Confirmation modal
* After cancel, all “Buy” buttons disabled
* Users get “Claim Refund” button

---

### 7️⃣ Refund Claim

**Function:** `claimRefund(tokenId, quantity)`

**Available if:** Event canceled

**Refund logic:**

* For normal tickets → price × qty
* For auction tickets → proportional refund from lot’s pot

**UI:**

* “Claim Refund” next to each ticket type owned

---

### 8️⃣ Withdraw Proceeds

**Functions:**

| Role           | Function                  | Condition       |
| -------------- | ------------------------- | --------------- |
| Creator        | `withdrawEventProceeds()` | After event end |
| Platform Admin | `withdrawPlatformFees()`  | After event end |

**UI:**

* Creator dashboard: “Withdraw Proceeds” (shows available balance)
* Admin panel: “Withdraw Platform Fees”

---

## ⚖️ Auction Integration (Hybrid)

### 1️⃣ Primary Auction Lock

**Function (via AuctionHouse):**
`lockUnsoldForPrimaryAuction(tierId, lotId, initiator, qty)`

**Purpose:** Lock unsold tickets for auction.

**UI:**

* Creator selects unsold tier
* Inputs:

  * **Qty to auction**
  * **Starting bid**
  * **Min bid increment**
  * **End time**

Shows: “Auction Live (lot #123)”

---

### 2️⃣ Auction Settlement

Handled automatically by `AuctionHouse` after auction ends.

**Function:**
`settlePrimaryAuctionMint(tierId, lotId, winner, qty)`

**Funds Flow:**

* winner → event contract
* platform fee + creator proceeds split automatically
* new ERC1155 minted to winner

**UI:**

* “Settle Auction” button (only for auction owner)
* Shows winning bid summary

---

### 3️⃣ Unlock Cancelled Auctions

**Function:** `unlockPrimaryAuction(tierId, lotId)`

**When:** Auction canceled or expired without bids.

**UI:**

* “Cancel Auction” → auto-calls unlock

---

## 🛡️ Safety & Validation Rules

| Scenario       | Behavior                          |
| -------------- | --------------------------------- |
| Event Ended    | No transfers or new sales         |
| Event Canceled | Only refunds allowed              |
| Price Edit     | Locked after first sale           |
| Supply Edit    | New supply ≥ minted + locked      |
| Refund Window  | Only before cancellation deadline |
| Paused Factory | No new event deployments          |

---

## 📊 Admin Dashboard Overview

| Section       | Controls                                         |
| ------------- | ------------------------------------------------ |
| Platform Fees | Default platform & resale fees (slider or input) |
| Auction House | Address input & “Update” button                  |
| Pause System  | Toggle “Pause new deployments”                   |
| Emergency     | “Withdraw stuck ETH”                             |

---

Would you like me to produce a **Notion-style document (markdown + emojis)** or a **UI schema table (JSON or CSV)** next — so you can plug this directly into your frontend builder?
