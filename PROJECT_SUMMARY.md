# TicketChain - Authentication & Role Management System

## Overview
Complete authentication and role management system for a decentralized ticketing platform with wallet-based authentication, user profiles, and admin controls.

## Architecture

### Backend (Express + MongoDB)
```
server/
├── config/
│   ├── cloudinary.js       # Image upload configuration
│   ├── database.js         # MongoDB connection
│   └── multer.js           # File upload middleware
├── controllers/
│   ├── admin.controller.js # Admin operations
│   ├── auth.controller.js  # Authentication logic
│   ├── organizer.controller.js # Organizer profiles
│   └── user.controller.js  # User profile management
├── middleware/
│   └── auth.middleware.js  # JWT & role verification
├── models/
│   ├── OrganizerRequest.model.js # Organizer applications
│   └── User.model.js       # User schema
├── routes/
│   ├── admin.routes.js     # Admin endpoints
│   ├── auth.routes.js      # Auth endpoints
│   ├── organizer.routes.js # Organizer endpoints
│   └── user.routes.js      # User endpoints
├── utils/
│   └── auth.utils.js       # Signature verification
└── index.js                # Server entry
```

### Frontend (React + TypeScript + Zustand)
```
client/src/
├── components/
│   ├── ui/                 # Shadcn components
│   ├── ConnectWallet.tsx   # Wallet connection
│   └── ProtectedRoute.tsx  # Route guards
├── pages/
│   ├── AdminDashboard.tsx  # Admin panel
│   ├── Organizers.tsx      # Organizer directory
│   ├── ProfileSettings.tsx # Profile editor
│   └── PublicProfile.tsx   # Public user view
├── store/
│   └── authStore.ts        # Zustand auth state
├── lib/
│   └── api.ts              # Axios instance
└── App.tsx                 # Main app
```

## Key Features

### 1. Wallet Authentication
- MetaMask integration
- Signature-based login (no gas fees)
- Automatic user creation
- JWT token sessions (7-day expiry)

### 2. Role System
- **Attendee**: Default role for all new users
- **Organizer**: Can create and manage events
- **Admin**: Full system access

### 3. User Profiles
- Customizable username, email, bio
- Avatar upload via Cloudinary
- Social links (Twitter, LinkedIn, Website)
- Public profile pages
- Events attended/organized tracking

### 4. Organizer Requests
- Application form with organization details
- Admin review and approval system
- Status tracking (pending/approved/rejected)
- Automatic role upgrade on approval

### 5. Admin Dashboard
- User management (view, edit roles, delete)
- Organizer request review
- Search and filter capabilities
- Role assignment controls

## API Endpoints

### Authentication
- `POST /api/auth/nonce` - Get signing nonce
- `POST /api/auth/verify` - Verify signature & login
- `GET /api/auth/me` - Get current user

### Users
- `PUT /api/users/profile` - Update profile
- `POST /api/users/avatar` - Upload avatar
- `GET /api/users/profile/:identifier` - Public profile
- `POST /api/users/organizer-request` - Apply for organizer
- `GET /api/users/organizer-request` - Get my request

### Admin (Protected)
- `GET /api/admin/users` - List all users
- `PUT /api/admin/users/:userId/role` - Change role
- `DELETE /api/admin/users/:userId` - Delete user
- `GET /api/admin/organizer-requests` - List requests
- `PUT /api/admin/organizer-requests/:requestId` - Review request

### Organizers
- `GET /api/organizer` - List all organizers
- `GET /api/organizer/:identifier` - Organizer profile

## Tech Stack

### Backend
- **Express.js** - Web framework
- **MongoDB + Mongoose** - Database
- **Ethers.js** - Signature verification
- **JWT** - Token authentication
- **Cloudinary** - Image hosting
- **Multer** - File uploads
- **Morgan** - Request logging

### Frontend
- **React 19** - UI framework
- **TypeScript** - Type safety
- **Vite** - Build tool
- **Zustand** - State management
- **Axios** - HTTP client
- **Ethers.js** - Wallet interaction
- **React Router** - Navigation
- **Shadcn UI** - Component library
- **TailwindCSS** - Styling
- **Sonner** - Toast notifications

## Security Features

1. **Signature Verification**: Cryptographic proof of wallet ownership
2. **JWT Tokens**: Secure session management
3. **Role-Based Access**: Protected routes and endpoints
4. **Input Validation**: File type and size restrictions
5. **CORS Protection**: Configured allowed origins
6. **Admin Protection**: Admin wallet cannot be demoted/deleted

## Database Schema

### User
```javascript
{
  walletAddress: String (unique, lowercase),
  username: String (unique),
  email: String,
  bio: String,
  avatar: String,
  role: Enum ['attendee', 'organizer', 'admin'],
  isVerified: Boolean,
  socialLinks: Object,
  eventsAttended: [ObjectId],
  eventsOrganized: [ObjectId],
  nonce: String
}
```

### OrganizerRequest
```javascript
{
  user: ObjectId,
  organizationName: String,
  organizationType: Enum,
  description: String,
  address: Object,
  contactEmail: String,
  contactPhone: String,
  website: String,
  socialLinks: Object,
  documents: Array,
  status: Enum ['pending', 'approved', 'rejected'],
  reviewedBy: ObjectId,
  reviewNote: String,
  reviewedAt: Date
}
```

## Environment Variables

### Backend (.env)
- `PORT` - Server port
- `MONGODB_URI` - Database connection
- `JWT_SECRET` - Token signing key
- `CLOUDINARY_*` - Image upload credentials
- `CORS_ORIGIN` - Allowed frontend URL
- `ADMIN_WALLET_ADDRESS` - Admin wallet

### Frontend (.env)
- `VITE_API_URL` - Backend API URL

## Getting Started

1. **Install Dependencies**
   ```bash
   cd server && npm install
   cd ../client && npm install
   ```

2. **Start Backend**
   ```bash
   cd server && npm run dev
   ```

3. **Start Frontend**
   ```bash
   cd client && npm run dev
   ```

4. **Connect Wallet**
   - Open http://localhost:5173
   - Click "Connect Wallet"
   - Sign message in MetaMask

## Mobile Responsive
All UI components are fully responsive with mobile-first design using TailwindCSS breakpoints.

## Future Enhancements
- Event creation and management
- Ticket NFT minting
- QR code ticket verification
- Email notifications
- Advanced analytics
- Multi-chain support
