# 🔧 LocalServe — Local Service Management System
### Full MERN Stack College Project

---

## 📁 Project Structure

```
local-service-system/
├── backend/
│   ├── config/
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── bookingController.js
│   │   ├── serviceController.js
│   │   └── adminController.js
│   ├── middleware/
│   │   └── authMiddleware.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Service.js
│   │   ├── Booking.js
│   │   └── OTP.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── bookingRoutes.js
│   │   ├── serviceRoutes.js
│   │   ├── paymentRoutes.js
│   │   ├── adminRoutes.js
│   │   └── staffRoutes.js
│   ├── scripts/
│   │   └── seedAdmin.js
│   ├── utils/
│   │   ├── generateOTP.js
│   │   └── sendEmail.js
│   ├── .env
│   ├── package.json
│   └── server.js
└── frontend/
    ├── src/
    │   ├── api/
    │   │   └── axios.js
    │   ├── components/
    │   │   ├── Navbar.jsx
    │   │   └── OTPModal.jsx
    │   ├── context/
    │   │   └── AuthContext.jsx
    │   └── pages/
    │       ├── Home.jsx
    │       ├── Login.jsx
    │       ├── Signup.jsx
    │       ├── Services.jsx
    │       ├── BookService.jsx
    │       ├── UserDashboard.jsx
    │       ├── AdminDashboard.jsx
    │       ├── StaffDashboard.jsx
    │       └── BookingDetail.jsx
    ├── index.html
    ├── package.json
    ├── tailwind.config.js
    └── vite.config.js
```

---

## ⚙️ PREREQUISITES — Install These First

### 1. Install Node.js (v18+)
Download from: https://nodejs.org/en/download
```
node --version   # Should show v18+
npm --version    # Should show 9+
```

### 2. Install MongoDB Community Edition
Download from: https://www.mongodb.com/try/download/community
```
# After install, start MongoDB service:
# Windows: It auto-starts as a service
# Mac: brew services start mongodb/brew/mongodb-community
# Linux: sudo systemctl start mongod
```

### 3. Install MongoDB Compass (GUI)
Download from: https://www.mongodb.com/try/download/compass

---

## 🚀 STEP-BY-STEP SETUP

### STEP 1 — Clone / Extract Project
```bash
# If you have the folder already, open terminal in it
cd local-service-system
```

---

### STEP 2 — Setup Backend

```bash
# 1. Navigate to backend folder
cd backend

# 2. Install all dependencies
npm install

# 3. The .env file is already created. Edit it with your Gmail:
#    Open: backend/.env
#    Change: EMAIL_USER and EMAIL_PASS (see Gmail setup below)
#    Note: For college demo, email is optional — OTP shows in console/response

# 4. Seed the database (creates admin, staff, user accounts + 12 services)
node scripts/seedAdmin.js

# 5. Start the backend server
npm run dev
# ✅ Server running on http://localhost:5000
```

---

### STEP 3 — Setup Frontend (New terminal window)

```bash
# 1. Navigate to frontend folder
cd frontend

# 2. Install all dependencies
npm install

# 3. Start the frontend dev server
npm run dev
# ✅ App running on http://localhost:5173
```

---

## 🍃 HOW TO CONNECT WITH MONGODB COMPASS

1. Open **MongoDB Compass**
2. In the connection string field, enter:
   ```
   mongodb://localhost:27017
   ```
3. Click **Connect**
4. You will see your database: **local-service-system**
5. Collections available:
   - `users` — all user accounts
   - `services` — 12 seeded services
   - `bookings` — all bookings
   - `otps` — temporary OTP records (auto-delete)

> 💡 Run `node scripts/seedAdmin.js` first, then refresh Compass to see data.

---

## 🔐 DEFAULT LOGIN CREDENTIALS

After running `node scripts/seedAdmin.js`:

| Role  | Email                    | Password   |
|-------|--------------------------|------------|
| Admin | admin@localserve.com     | admin123   |
| Staff | staff@localserve.com     | staff123   |
| User  | user@localserve.com      | user123    |

---

## 📧 GMAIL APP PASSWORD SETUP (For OTP Emails — Optional)

1. Go to your Google Account → Security
2. Enable **2-Step Verification**
3. Search for **App Passwords**
4. Create a new app password for "Mail"
5. Copy the 16-character password
6. In `backend/.env`:
   ```
   EMAIL_USER=youremail@gmail.com
   EMAIL_PASS=xxxx xxxx xxxx xxxx
   ```
> ⚠️ Without email setup: OTP is returned in the API response (visible in browser console / Network tab) for development.

---

## 🌐 FREE APIs USED

| API                         | Purpose              | Key Needed? |
|-----------------------------|----------------------|-------------|
| OpenWeatherMap              | Weather on home page | Yes (free)  |
| DiceBear Avatars            | User avatars         | No          |
| ipapi.co                    | Location detection   | No          |

### Get Free OpenWeatherMap Key:
1. Register at https://openweathermap.org/api
2. Get API key from dashboard
3. Add to frontend `.env`:
   ```
   VITE_WEATHER_KEY=your_key_here
   ```
   Create file: `frontend/.env`

---

## 📱 PAYMENT FLOW (UPI/Cash + OTP)

```
User books service → selects Cash or UPI
         ↓
Staff arrives and completes work
         ↓
Staff clicks "Send OTP to User" in Staff Dashboard
         ↓
OTP sent to user's email (or shown in dev mode)
         ↓
User enters OTP in User Dashboard
         ↓
Booking marked as COMPLETED + Payment confirmed
         ↓
User can now rate the service ⭐
```

> No online payment gateway required! Payment happens directly between user and staff (UPI to staff's UPI ID, or cash in hand).

---

## 🛣️ API ROUTES REFERENCE

### Auth Routes (`/api/auth`)
```
POST   /register         → Register new user (no OTP)
POST   /login            → Login with email + password
GET    /me               → Get current user profile
PUT    /update-profile   → Update profile
PUT    /change-password  → Change password
```

### Service Routes (`/api/services`)
```
GET    /               → Get all services (public)
GET    /:id            → Get single service
POST   /seed           → Seed default services (admin)
POST   /               → Create service (admin)
PUT    /:id            → Update service (admin)
DELETE /:id            → Delete service (admin)
```

### Booking Routes (`/api/bookings`)
```
POST   /                    → Create booking (user)
GET    /my                  → My bookings (user)
GET    /all                 → All bookings (admin)
GET    /staff-bookings      → Staff's bookings (staff)
GET    /:id                 → Booking detail
PUT    /:id/cancel          → Cancel booking (user)
PUT    /:id/rate            → Rate booking (user)
POST   /:id/generate-otp   → Send completion OTP (staff)
POST   /:id/verify-otp     → Verify OTP (user)
PUT    /:id/assign-staff   → Assign staff (admin)
```

### Admin Routes (`/api/admin`)
```
GET    /stats              → Dashboard statistics
GET    /users              → All users (filter by role)
POST   /staff              → Create staff member
PUT    /users/:id/toggle   → Activate/deactivate user
PUT    /bookings/:id/status → Update booking status
```

---

## 🎨 FEATURES SUMMARY

### ✅ Core Features
- [x] Home page with animated hero, services, testimonials
- [x] JWT Authentication (Login / Signup — no OTP for signup)
- [x] Role-based access: Admin / Staff / User
- [x] Service browsing with search & category filter
- [x] 3-step booking form (date/time, address, payment)
- [x] OTP-secured work completion (6-digit, 10-min expiry)
- [x] Payment via Cash or UPI (offline, no gateway)
- [x] Email notifications via Gmail SMTP (free)
- [x] Star ratings & reviews after service completion
- [x] Admin: user management, staff creation, booking control
- [x] Staff: view assignments, start work, send OTP
- [x] Responsive design — mobile friendly
- [x] Weather widget on home page (OpenWeatherMap API)
- [x] Auto-generated avatars (DiceBear API — free)
- [x] MongoDB Compass compatible

### 🎨 UI Features
- [x] Dark purple gradient theme
- [x] Unique glowing buttons with hover animations
- [x] Floating hero animation
- [x] Animated background gradients
- [x] Custom scrollbar
- [x] Status badges with colors
- [x] Loading skeletons
- [x] Toast notifications (top-right)
- [x] Glass morphism cards
- [x] Mobile responsive navbar

---

## 🔧 TROUBLESHOOTING

**MongoDB not connecting:**
```bash
# Windows: Check if MongoDB service is running
services.msc → MongoDB → Start

# Mac/Linux:
sudo systemctl start mongod
```

**Port already in use:**
```bash
# Kill process on port 5000
npx kill-port 5000

# Kill process on port 5173
npx kill-port 5173
```

**npm install fails:**
```bash
# Clear cache and retry
npm cache clean --force
npm install
```

**CORS error in browser:**
- Make sure backend is running on port 5000
- Make sure frontend is running on port 5173
- Check `server.js` CORS origin matches

---

## 🏃 QUICK RUN COMMANDS

```bash
# Terminal 1 — Backend
cd backend && npm run dev

# Terminal 2 — Frontend
cd frontend && npm run dev

# Seed database (first time only)
cd backend && node scripts/seedAdmin.js

# Open app
http://localhost:5173
```

---

*Built with ❤️ using MERN Stack (MongoDB, Express, React, Node.js)*
*© 2024 LocalServe — College Project*
