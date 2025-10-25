# Event Creation Guide

## Overview
This guide explains how to create and manage events using the Web3-based ticketing system.

## Architecture

### Smart Contracts
- **EventFactory** (`0x05126EfdDF02325f0e2291D281A390c53Ba61A0E`): Deploys and tracks event contracts
- **EventContract**: Individual event with tiers, tickets, and marketplace
- **AuctionHouse** (`0x2Ca92C2DB08b6b71611638ceB0785Ed5851314a1`): Handles primary and resale auctions

### Data Flow
1. **Frontend** → Upload metadata to IPFS (Pinata)
2. **Frontend** → Call `EventFactory.createEvent()` with IPFS URI
3. **Blockchain** → Deploy new `EventContract` instance
4. **Frontend** → Listen for `NewEventCreated` event
5. **Frontend** → Fetch and display events

## Components

### Hooks
- `useEventFactory`: Create events, fetch event list
- `useEventContract`: Read event details and tiers
- `useLoadEvents`: Load full event data including metadata

### Stores
- `eventStore`: Zustand store for event state management
- `authStore`: User authentication and role management

### Components
- `CreateEventForm`: Multi-step event creation wizard
- `EventList`: Display all events with filtering
- `EventCard`: Individual event preview card

## Creating an Event

### Prerequisites
1. Connect wallet (MetaMask, WalletConnect, etc.)
2. Have organizer or admin role
3. Have ETH for gas fees (Sepolia testnet)

### Steps

#### 1. Event Details
```typescript
{
  name: "DevCon 2025",
  description: "Annual developer conference",
  location: "San Francisco, CA",
  category: "Conference",
  imageUrl: "ipfs://..." // Optional
}
```

#### 2. Event Schedule
- **Event Date/Time**: When the event ends (must be > 1 hour from now)
- **Cancellation Deadline**: Last time for refunds (must be > 1 hour before event)

#### 3. Ticket Tiers
Each tier requires:
- **Name**: "VIP", "General Admission", etc.
- **Description**: Benefits and details
- **Price**: In ETH (e.g., 0.01 ETH)
- **Max Supply**: Total tickets available

Example:
```typescript
[
  {
    name: "VIP",
    description: "Front row seats + meet & greet",
    price: "0.05",
    maxSupply: 50
  },
  {
    name: "General",
    description: "Standard admission",
    price: "0.01",
    maxSupply: 500
  }
]
```

### Validation Rules
- Event must be at least 1 hour in the future
- Cancellation deadline must be at least 1 hour before event
- All tier prices must be > 0
- All tier supplies must be > 0
- Maximum 50 tiers per event

## Metadata Storage

### IPFS Structure
```json
{
  "name": "Event Name",
  "description": "Event description",
  "location": "City, State",
  "category": "Conference",
  "imageUrl": "ipfs://...",
  "organizer": {
    "name": "0x...",
    "address": "0x..."
  },
  "tiers": [
    {
      "tierId": 0,
      "name": "VIP",
      "description": "VIP benefits",
      "price": "0.05",
      "maxSupply": 50
    }
  ]
}
```

### Pinata Configuration
- **Gateway**: `gray-obliged-limpet-150.mypinata.cloud`
- **JWT**: Stored in `.env`
- Files are pinned permanently

## Smart Contract Interaction

### Create Event Transaction
```typescript
await createEvent({
  eventEndTimestamp: 1735689600, // Unix timestamp
  cancellationDeadlineTimestamp: 1735686000,
  metadataUri: "ipfs://Qm...",
  tierPrices: ["0.01", "0.05"], // In ETH
  tierMaxSupplies: [100, 50]
});
```

### Gas Estimation
- Event creation: ~500,000 gas
- Cost on Sepolia: ~0.001 ETH

## Fetching Events

### Get All Events
```typescript
const { events, totalEvents } = useGetEvents();
```

### Get My Events
```typescript
const { myEvents } = useGetMyEvents(creatorAddress);
```

### Load Event Details
```typescript
const { events, isLoading } = useLoadEvents(eventAddresses);
```

## Event Display

### EventCard Features
- Event image from IPFS
- Event name, description, location
- Date and time
- Available tickets
- Starting price
- Status badges (Upcoming, Live, Past, Cancelled)

### Filtering & Search
- Search by name
- Filter by category
- Filter by date range
- Filter by price range

## Role-Based Access

### Organizer Role
- Create events
- Manage own events
- View analytics

### Admin Role
- All organizer permissions
- Manage all events
- Withdraw platform fees
- Update platform settings

### Attendee Role
- View events
- Purchase tickets
- Resell tickets

## Error Handling

### Common Errors
1. **"Please connect your wallet"**: User not connected
2. **"Event must be at least 1 hour in the future"**: Invalid date
3. **"Failed to upload to IPFS"**: Pinata API error
4. **"User rejected transaction"**: User cancelled in wallet
5. **"Insufficient funds"**: Not enough ETH for gas

### Debugging
- Check browser console for detailed errors
- Verify wallet connection
- Check network (must be Sepolia)
- Verify contract addresses in `.env`

## Testing

### Local Testing
1. Connect to Sepolia testnet
2. Get test ETH from faucet
3. Create test event
4. Verify on Etherscan

### Testnet Faucets
- Sepolia: https://sepoliafaucet.com/
- Alchemy: https://sepoliafaucet.com/

## Next Steps

After creating an event:
1. Share event link with attendees
2. Monitor ticket sales
3. Manage tiers (add, update supply)
4. Create auctions for unsold tickets
5. Withdraw proceeds after event

## Support

For issues or questions:
- Check console logs
- Verify contract addresses
- Test on Sepolia first
- Review transaction on Etherscan
