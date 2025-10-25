# Web3 Event Creation & Display System

## ✅ Implementation Complete

### What Was Built

A fully functional Web3-based event ticketing system with:

1. **Event Creation** - Organizers can deploy events on-chain with custom tiers
2. **Event Display** - Browse all events with metadata from IPFS
3. **Role-Based Access** - Only organizers/admins can create events
4. **IPFS Integration** - Metadata stored permanently on Pinata
5. **Type-Safe** - Full TypeScript support with Wagmi v2

---

## 📁 File Structure

```
client/src/
├── components/
│   └── events/
│       ├── CreateEventForm.tsx    # Multi-step event creation wizard
│       ├── EventCard.tsx          # Event preview card
│       ├── EventList.tsx          # Grid of all events
│       └── index.ts               # Barrel export
├── hooks/
│   ├── useEventFactory.ts         # Factory contract interactions
│   ├── useEventContract.ts        # Event contract reads
│   └── useLoadEvents.ts           # Load events with metadata
├── lib/
│   ├── contracts.ts               # Contract addresses & ABIs
│   ├── pinata.ts                  # IPFS upload/fetch utilities
│   └── wagmi.tsx                  # Wagmi configuration
├── pages/
│   ├── CreateEvent.tsx            # Create event page
│   └── Events.tsx                 # Browse events page
├── store/
│   ├── authStore.ts               # User authentication
│   └── eventStore.ts              # Event state management
└── contracts/
    ├── EventFactory.json          # Factory ABI
    ├── EventContract.json         # Event ABI
    └── EventDeployer.json         # Deployer ABI
```

---

## 🔧 Configuration

### Environment Variables (`.env`)
```env
# Wallet Connect
VITE_WALLETCONNECT_PROJECT_ID='6f421701e5b65b67d52c9c70099060b1'

# Backend API
VITE_API_URL=http://localhost:5000/api

# Smart Contracts (Sepolia)
VITE_TICKET_FACTORY_ADDRESS='0x05126EfdDF02325f0e2291D281A390c53Ba61A0E'

# Network
VITE_RPC_URL=https://sepolia.infura.io/v3/98806a1092fd4074abcdac05a0540721
VITE_CHAIN_ID=11155111

# Pinata IPFS
VITE_PINATA_GATEWAY=gray-obliged-limpet-150.mypinata.cloud
VITE_PINATA_JWT=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
VITE_PINATA_API_KEY="0e7fcea6a45a61ea8478"
VITE_PINATA_SECRET_KEY="ffc8b38acfdc8c1f77ab19818fce35cc5d94ed66b50d7e203eb2ec83eb9d4397"
```

### Deployed Contracts (Sepolia)
```json
{
  "EventFactory": "0x05126EfdDF02325f0e2291D281A390c53Ba61A0E",
  "EventDeployer": "0x4FDA7E7419b66f9876Bb53fbCa6AC44109801996",
  "AuctionHouse": "0x2Ca92C2DB08b6b71611638ceB0785Ed5851314a1"
}
```

---

## 🚀 Features

### Event Creation Flow

1. **Connect Wallet** → User connects via RainbowKit
2. **Role Check** → Verify organizer/admin role
3. **Fill Form** → Event details, schedule, tiers
4. **Upload Image** → Optional image to IPFS
5. **Upload Metadata** → JSON to IPFS
6. **Deploy Contract** → Call `EventFactory.createEvent()`
7. **Confirmation** → Wait for transaction
8. **Redirect** → Navigate to events page

### Event Display Flow

1. **Fetch Addresses** → Get all event addresses from factory
2. **Load Details** → Batch read contract data
3. **Fetch Metadata** → Load JSON from IPFS
4. **Display Cards** → Show events in grid
5. **Filter/Search** → Client-side filtering

---

## 🎨 UI Components

### CreateEventForm
- **Event Details**: Name, description, location, category, image
- **Schedule**: Event date/time, cancellation deadline
- **Tiers**: Dynamic tier management (add/remove)
- **Validation**: Real-time form validation
- **Progress**: Loading states for IPFS & blockchain

### EventCard
- **Image**: From IPFS or gradient fallback
- **Status Badge**: Upcoming, Live, Past, Cancelled
- **Details**: Date, time, location, tickets available
- **Pricing**: Starting price, tier count
- **Action**: "View Details" button

### EventList
- **Grid Layout**: Responsive 1/2/3 columns
- **Loading State**: Spinner while fetching
- **Empty State**: Message when no events
- **Auto-Refresh**: Updates when new events created

---

## 🔗 Smart Contract Integration

### EventFactory Methods Used

```typescript
// Create event
createEvent(
  eventEndTimestamp: uint256,
  cancellationDeadlineTimestamp: uint256,
  uri: string,
  tierPrices: uint256[],
  tierMaxSupplies: uint256[]
) → address eventAddr

// Get all events
getDeployedEvents(offset: uint256, limit: uint256) → address[]

// Get event count
getDeployedEventsCount() → uint256

// Get events by creator
getEventsByCreator(creator: address) → address[]
```

### EventContract Methods Used

```typescript
// Read event details
creator() → address
eventEndTimestamp() → uint256
cancellationDeadline() → uint256
isActive() → bool
tierCount() → uint256
uri(tokenId: uint256) → string

// Read tier details
tiers(tierId: uint256) → Tier {
  price: uint256,
  maxSupply: uint256,
  minted: uint256,
  locked: uint256,
  sales: uint256,
  exists: bool
}
```

---

## 📊 State Management

### eventStore (Zustand)
```typescript
interface EventState {
  events: Event[];           // All events
  myEvents: Event[];         // User's events
  isLoading: boolean;
  error: string | null;
  
  addEvent: (event: Event) => void;
  setEvents: (events: Event[]) => void;
  setMyEvents: (events: Event[]) => void;
  updateEvent: (address: string, updates: Partial<Event>) => void;
}
```

### Event Type
```typescript
interface Event {
  contractAddress: string;
  creator: string;
  eventEndTimestamp: number;
  cancellationDeadline: number;
  metadataUri: string;
  metadata?: EventMetadata;
  tiers: EventTier[];
  isActive: boolean;
  tierCount: number;
  createdAt?: number;
}
```

---

## 🔐 Access Control

### Role-Based Routes

```typescript
// Public
<Route path="/events" element={<Events />} />

// Organizer/Admin Only
<Route
  path="/create-event"
  element={
    <ProtectedRoute requiredRole="organizer">
      <CreateEvent />
    </ProtectedRoute>
  }
/>
```

### Role Checks
- **Frontend**: `useAuthStore` checks user role
- **Backend**: JWT middleware validates role
- **Smart Contract**: `creator` address validation

---

## 🌐 IPFS Integration

### Upload Flow
```typescript
// 1. Upload image (optional)
const imageUpload = await uploadFileToPinata(file, {
  name: `${eventName}-image`
});

// 2. Prepare metadata
const metadata = {
  name, description, location, category,
  imageUrl: `ipfs://${imageUpload.IpfsHash}`,
  organizer: { name, address },
  tiers: [...]
};

// 3. Upload metadata
const metadataUpload = await uploadJSONToPinata(metadata, {
  name: `${eventName}-metadata`,
  keyvalues: { type: "event-metadata", creator }
});

// 4. Use in contract
const uri = `ipfs://${metadataUpload.IpfsHash}`;
```

### Fetch Flow
```typescript
// 1. Get URI from contract
const uri = await contract.uri(0);

// 2. Fetch from IPFS
const metadata = await fetchFromIPFS<EventMetadata>(uri);

// 3. Get gateway URL for images
const imageUrl = getIPFSUrl(metadata.imageUrl);
```

---

## 🧪 Testing

### Manual Testing Steps

1. **Connect Wallet**
   - Open app
   - Click "Connect Wallet"
   - Select MetaMask/WalletConnect
   - Approve connection

2. **Create Event**
   - Navigate to `/create-event`
   - Fill in all fields
   - Add 2-3 tiers
   - Upload image (optional)
   - Submit form
   - Approve transaction in wallet
   - Wait for confirmation

3. **View Events**
   - Navigate to `/events`
   - See newly created event
   - Verify image, details, tiers
   - Check status badge

4. **Search/Filter**
   - Use search bar
   - Apply filters
   - Verify results update

### Test Data
```typescript
{
  name: "DevCon 2025",
  description: "Annual developer conference",
  location: "San Francisco, CA",
  category: "Conference",
  eventDate: "2025-12-01",
  eventTime: "09:00",
  cancellationDate: "2025-11-30",
  cancellationTime: "18:00",
  tiers: [
    { name: "VIP", price: "0.05", maxSupply: 50 },
    { name: "General", price: "0.01", maxSupply: 500 }
  ]
}
```

---

## 🐛 Troubleshooting

### Common Issues

**"Please connect your wallet"**
- Solution: Click "Connect Wallet" button
- Verify MetaMask is installed

**"Failed to upload to IPFS"**
- Solution: Check Pinata JWT in `.env`
- Verify internet connection
- Check file size (<10MB)

**"User rejected transaction"**
- Solution: User cancelled in wallet
- Try again and approve

**"Insufficient funds"**
- Solution: Get Sepolia ETH from faucet
- https://sepoliafaucet.com/

**"Event not showing"**
- Solution: Wait for transaction confirmation
- Refresh page
- Check contract address in console

---

## 📈 Next Steps

### Phase 2: Event Details Page
- [ ] Individual event page (`/event/:address`)
- [ ] Tier selection and purchase
- [ ] Real-time availability updates
- [ ] Transaction history

### Phase 3: Event Management
- [ ] Edit event details
- [ ] Add/update tiers
- [ ] Pause/unpause sales
- [ ] Analytics dashboard

### Phase 4: Marketplace
- [ ] List tickets for resale
- [ ] Buy resold tickets
- [ ] Auction system integration
- [ ] Price history charts

### Phase 5: Advanced Features
- [ ] QR code tickets
- [ ] Email notifications
- [ ] Calendar integration
- [ ] Social sharing

---

## 📚 Resources

- **Wagmi Docs**: https://wagmi.sh/
- **RainbowKit**: https://www.rainbowkit.com/
- **Pinata**: https://docs.pinata.cloud/
- **Viem**: https://viem.sh/
- **Zustand**: https://zustand-demo.pmnd.rs/

---

## 🎯 Summary

You now have a fully functional Web3 event creation and display system with:

✅ Smart contract integration (EventFactory, EventContract)
✅ IPFS metadata storage (Pinata)
✅ Role-based access control
✅ Type-safe React hooks (Wagmi v2)
✅ State management (Zustand)
✅ Responsive UI components
✅ Form validation
✅ Loading states
✅ Error handling

The system is ready for testing on Sepolia testnet!
