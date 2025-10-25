# TicketChain Setup Guide

## Backend Setup

1. Navigate to server directory:
```bash
cd server
```

2. Install dependencies:
```bash
npm install
```

3. Environment variables are already configured in `server/.env`

4. Start the backend server:
```bash
npm run dev
```

Server will run on `http://localhost:5000`

## Frontend Setup

1. Navigate to client directory:
```bash
cd client
```

2. Install dependencies (if not already installed):
```bash
npm install
```

3. Environment variables are configured in `client/.env`

4. Start the development server:
```bash
npm run dev
```

Client will run on `http://localhost:5173`

## Features

### Authentication
- Connect wallet with MetaMask
- Sign message to authenticate (no gas fees)
- Automatic user creation on first login
- JWT token-based sessions

### User Roles

1. **Attendee** (Default)
   - View events
   - Purchase tickets
   - View profile

2. **Organizer**
   - Create and manage events
   - View attendee lists
   - Request via "Become Organizer" form

3. **Admin**
   - Manage all users
   - Approve/reject organizer requests
   - Change user roles
   - Admin wallet: `0x541C2a4304dB6015E8B3740150Eacab7B1486F95`

### User Flow

1. **Connect Wallet**: Click "Connect Wallet" button
2. **Sign Message**: Approve signature request in MetaMask
3. **Profile Setup**: Edit profile in Profile Settings
4. **Become Organizer**: Submit request in Profile Settings > Become Organizer tab
5. **Admin Approval**: Admin reviews and approves request in Admin Dashboard

### Pages

- `/` - Home page
- `/organizers` - Browse all organizers
- `/profile/:identifier` - Public user/organizer profile
- `/profile/settings` - Edit profile and request organizer role
- `/admin` - Admin dashboard (admin only)

## API Structure

```
server/
├── config/          # Database, Cloudinary, Multer configs
├── controllers/     # Request handlers
├── middleware/      # Auth middleware
├── models/          # Mongoose schemas
├── routes/          # API routes
├── utils/           # Helper functions
└── index.js         # Server entry point
```

## Frontend Structure

```
client/src/
├── components/      # Reusable components
│   ├── ui/         # Shadcn components
│   ├── ConnectWallet.tsx
│   └── ProtectedRoute.tsx
├── pages/          # Page components
├── store/          # Zustand stores
├── lib/            # Utilities
└── App.tsx         # Main app component
```

## Tech Stack

### Backend
- Express.js
- MongoDB with Mongoose
- JWT authentication
- Ethers.js for signature verification
- Cloudinary for image uploads
- Multer for file handling

### Frontend
- React + TypeScript
- Vite
- Zustand for state management
- Axios for API calls
- Ethers.js for wallet connection
- Shadcn UI components
- TailwindCSS
- React Router

## Testing

1. Connect with MetaMask
2. Sign the authentication message
3. Edit your profile
4. Submit organizer request
5. Login with admin wallet to approve requests
6. View public profiles

## Notes

- Admin wallet is automatically assigned admin role
- First-time users get a random username (can be changed)
- Avatar uploads are stored in Cloudinary
- All wallet addresses are stored in lowercase
