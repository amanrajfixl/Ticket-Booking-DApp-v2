# TicketChain Backend

## Features

- **Wallet Authentication**: Sign-in with MetaMask using signature verification
- **Role-Based Access Control**: Admin, Organizer, and Attendee roles
- **User Profiles**: Customizable profiles with avatar upload
- **Organizer Requests**: Users can request to become organizers
- **Admin Dashboard**: Manage users and approve organizer requests

## Setup

1. Install dependencies:
```bash
npm install
```

2. Configure environment variables in `.env`

3. Start the server:
```bash
npm run dev
```

## API Endpoints

### Authentication
- `POST /api/auth/nonce` - Get nonce for wallet signature
- `POST /api/auth/verify` - Verify signature and login
- `GET /api/auth/me` - Get current user

### Users
- `PUT /api/users/profile` - Update profile
- `POST /api/users/avatar` - Upload avatar
- `GET /api/users/profile/:identifier` - Get public profile
- `POST /api/users/organizer-request` - Request organizer role
- `GET /api/users/organizer-request` - Get my organizer request

### Admin (Admin only)
- `GET /api/admin/users` - Get all users
- `PUT /api/admin/users/:userId/role` - Update user role
- `DELETE /api/admin/users/:userId` - Delete user
- `GET /api/admin/organizer-requests` - Get organizer requests
- `PUT /api/admin/organizer-requests/:requestId` - Review request

### Organizers
- `GET /api/organizer` - Get all organizers
- `GET /api/organizer/:identifier` - Get organizer profile

## Roles

- **Attendee**: Default role, can attend events
- **Organizer**: Can create and manage events
- **Admin**: Full access to manage users and approve organizers
