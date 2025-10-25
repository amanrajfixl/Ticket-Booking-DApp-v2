# Quick Start Guide

## 🚀 Start Servers

### Backend
```bash
cd server
npm run dev
```
✅ Server: http://localhost:5000

### Frontend
```bash
cd client
npm run dev
```
✅ Client: http://localhost:5173

## 🔑 Admin Access
**Admin Wallet**: `0x541C2a4304dB6015E8B3740150Eacab7B1486F95`

Connect with this wallet to get admin access automatically.

## 📋 User Flow

### New User
1. Click "Connect Wallet"
2. Approve MetaMask connection
3. Sign authentication message
4. ✅ Logged in as Attendee

### Update Profile
1. Click avatar → "Profile Settings"
2. Edit username, email, bio, social links
3. Upload avatar
4. Click "Save Changes"

### Become Organizer
1. Go to "Profile Settings"
2. Click "Become Organizer" tab
3. Fill organization details
4. Submit request
5. Wait for admin approval

### Admin Approval
1. Login with admin wallet
2. Click avatar → "Admin Dashboard"
3. Go to "Organizer Requests" tab
4. Review and approve/reject requests

## 🎯 Key Pages

| Page | URL | Access |
|------|-----|--------|
| Home | `/` | Public |
| Organizers | `/organizers` | Public |
| Public Profile | `/profile/:username` | Public |
| Profile Settings | `/profile/settings` | Authenticated |
| Admin Dashboard | `/admin` | Admin Only |

## 🔐 Roles

| Role | Permissions |
|------|-------------|
| **Attendee** | View events, edit own profile |
| **Organizer** | + Create events, manage events |
| **Admin** | + Manage users, approve organizers |

## 📱 Features

✅ Wallet-based authentication (no passwords)  
✅ Automatic user creation  
✅ Profile customization  
✅ Avatar uploads  
✅ Role management  
✅ Organizer applications  
✅ Admin dashboard  
✅ Public profiles  
✅ Mobile responsive  

## 🛠️ Tech Stack

**Backend**: Express, MongoDB, JWT, Ethers.js  
**Frontend**: React, TypeScript, Zustand, Shadcn UI  

## 📝 API Base URL
`http://localhost:5000/api`

## 🐛 Troubleshooting

**MetaMask not detected?**
→ Install MetaMask extension and refresh

**MongoDB connection error?**
→ Check MONGODB_URI in server/.env

**CORS error?**
→ Verify CORS_ORIGIN matches frontend URL

**Token expired?**
→ Logout and login again

## 📚 Documentation

- Full setup: `SETUP.md`
- Testing guide: `TEST_GUIDE.md`
- Project details: `PROJECT_SUMMARY.md`
- Backend API: `server/README.md`
