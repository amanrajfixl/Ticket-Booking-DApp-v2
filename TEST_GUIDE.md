# Testing Guide

## Quick Test Steps

### 1. Start Backend
```bash
cd server
npm run dev
```

Expected output: `Server running on port 5000` and `MongoDB connected successfully`

### 2. Start Frontend
```bash
cd client
npm run dev
```

Expected output: Server running on `http://localhost:5173`

### 3. Test Wallet Connection

1. Open `http://localhost:5173` in browser
2. Click "Connect Wallet" button
3. Approve MetaMask connection
4. Sign the authentication message (no gas fees)
5. You should be logged in with a random username

### 4. Test Profile Update

1. Click on your avatar/username in top right
2. Select "Profile Settings"
3. Update your username, email, bio
4. Add social links
5. Click "Save Changes"

### 5. Test Organizer Request

1. Go to Profile Settings
2. Click "Become Organizer" tab
3. Fill out the form:
   - Organization Name
   - Organization Type
   - Description
   - Contact Email
   - Other optional fields
4. Click "Submit Request"
5. You should see success message

### 6. Test Admin Dashboard

1. Connect with admin wallet: `0x541C2a4304dB6015E8B3740150Eacab7B1486F95`
2. Click avatar > "Admin Dashboard"
3. View all users in "Users" tab
4. View organizer requests in "Organizer Requests" tab
5. Approve or reject requests
6. Change user roles

### 7. Test Public Profiles

1. Navigate to `/organizers` to see all organizers
2. Click "View Profile" on any organizer
3. See their events attended/organized
4. View their social links

## API Testing with cURL

### Get Nonce
```bash
curl -X POST http://localhost:5000/api/auth/nonce \
  -H "Content-Type: application/json" \
  -d '{"walletAddress":"0x1234..."}'
```

### Get All Organizers
```bash
curl http://localhost:5000/api/organizer
```

### Health Check
```bash
curl http://localhost:5000/health
```

## Common Issues

### MetaMask Not Detected
- Install MetaMask browser extension
- Refresh the page

### MongoDB Connection Error
- Check MongoDB URI in `.env`
- Ensure MongoDB cluster is accessible

### CORS Error
- Verify `CORS_ORIGIN` in `.env` matches frontend URL
- Default: `http://localhost:5173`

### Token Expired
- Logout and login again
- Tokens expire after 7 days

## Role Hierarchy

1. **Attendee** → Can view and attend events
2. **Organizer** → Can create events + attendee permissions
3. **Admin** → Full access + organizer permissions

## Database Collections

- `users` - User profiles and authentication
- `organizerrequests` - Pending/approved/rejected organizer requests
- `events` - Event data (to be implemented)

## Security Features

- Wallet signature verification (no password needed)
- JWT token authentication
- Role-based access control
- Protected admin routes
- Secure file uploads with validation
