# Namma Ooru Helper - Location-Based Local Services Marketplace

**Namma Ooru Helper** is a full-stack, location-based local services marketplace web application designed for urban neighborhoods (Chennai, Bengaluru, etc.). It connects users directly with background-verified service providers such as plumbers, electricians, AC technicians, mechanics, laptop/mobile repair experts, carpenters, and deep cleaners.

---

## 🌟 Key Features

### 👤 1. Customer Role
- **Hyperlocal Discovery**: Search services near your neighborhood or use live GPS location.
- **List & Interactive Map Views**: View service providers on OpenStreetMap with Leaflet pins, ratings, distance in km, and price estimates.
- **Advanced Filtering**: Filter providers by distance radius, star rating, price range, availability, and verification status.
- **Seamless Booking Flow**: Schedule date, time slot, doorstep address, and issue description.
- **Live Booking Tracker**: Visual step-by-step status tracker (Pending → Accepted → On The Way → In Progress → Completed).
- **Real-Time Chat**: Socket.io live chat drawer to talk directly with the assigned service provider.
- **Verified Reviews**: Submit ratings and reviews after completed service bookings.
- **Favorites**: Save trusted service providers.

### 🛠️ 2. Service Provider Role
- **Provider Onboarding**: Register business profile with service location, bio, working hours, and price ranges.
- **Live Availability Toggle**: One-click online/offline status switch ("Available Today" vs "Away").
- **Order Management Queue**: Accept or decline incoming service requests and update job status.
- **Real-Time Communication**: Chat with customers regarding doorstep directions.
- **Earnings & Analytics**: Recharts weekly revenue graphs and completed jobs counter.

### 👑 3. Admin Role
- **Platform Analytics**: Total users, verified providers, total bookings, and monthly revenue trends.
- **Provider Verification Panel**: One-click verification approval or rejection for new service provider applications.
- **User Moderation**: View all registered users, roles, and toggle user suspension.
- **Category Management**: Add and update service categories.

---

## 🛠️ Tech Stack

- **Frontend**: React 18, TypeScript, Vite, Tailwind CSS, Lucide React, Recharts, React Leaflet (OpenStreetMap), Axios.
- **Backend**: Node.js, Express, TypeScript, Prisma ORM, Socket.io, JWT Authentication, bcryptjs password hashing.
- **Database**: SQLite (default zero-config for instant out-of-the-box dev run) / PostgreSQL compatible.

---

## 🔑 Demo Account Credentials

| Role | Email | Password | Access / Features |
| :--- | :--- | :--- | :--- |
| **👑 Admin** | `admin@nammaooru.com` | `admin123` | Full control panel, verification approvals, user moderation, analytics |
| **👤 Customer** | `customer@nammaooru.com` | `password123` | Search, book services, live tracking, real-time chat, review submission |
| **🛠️ Provider** | `provider@nammaooru.com` | `password123` | Accept orders, status updates, live availability toggle, earnings charts |

*(One-click demo login buttons are also provided directly on the Login page for convenience!)*

---

## 🚀 Quick Start Instructions

### Prerequisites
- **Node.js**: v18+ installed

### 1. Install Dependencies
Run from the root directory:
```bash
npm run install:all
```
*Or manually in `server/` and `client/` directories:*
```bash
cd server && npm install
cd ../client && npm install
```

### 2. Database Setup & Seeding
The backend is preconfigured with SQLite for zero-config execution without needing external database servers.

From the `server/` directory:
```bash
cd server
npx prisma generate
npx prisma db push
npm run seed
```

### 3. Running the Application
From the root directory, start both client and server concurrently:
```bash
npm run dev
```

Or start them individually:
- **Backend API**: `cd server && npm run dev` (Runs at `http://localhost:5000`)
- **Frontend App**: `cd client && npm run dev` (Runs at `http://localhost:5173`)

Open your browser at: **`http://localhost:5173`**

---

## 🐘 Switching to PostgreSQL (Optional)

To switch from SQLite to PostgreSQL:
1. Edit `server/prisma/schema.prisma`:
   ```prisma
   datasource db {
     provider = "postgresql"
     url      = env("DATABASE_URL")
   }
   ```
2. Update `server/.env`:
   ```env
   DATABASE_URL="postgresql://postgres:password@localhost:5432/namma_ooru_db?schema=public"
   ```
3. Run migrations and seed:
   ```bash
   npx prisma db push
   npm run seed
   ```

---

## 📁 Monorepo Structure

```
namma-ooru-helper/
├── package.json               # Root scripts for concurrent client & server
├── README.md
├── server/                    # Node.js + Express + Prisma + Socket.io Backend
│   ├── .env                   # Environment secrets
│   ├── prisma/
│   │   ├── schema.prisma      # Prisma database schema
│   │   └── seed.ts            # Rich seed script with 20+ service providers
│   └── src/
│       ├── index.ts           # Express & Socket.io server
│       ├── middleware/        # JWT & Role authorization
│       ├── routes/            # REST API endpoints
│       └── utils/             # Haversine distance calculator
└── client/                    # React + Vite + TypeScript Frontend
    ├── vite.config.ts
    ├── tailwind.config.js
    └── src/
        ├── components/        # Navbar, Footer, ProviderCard, MapView, BookingModal, ChatModal, StatusStepper
        ├── context/           # AuthContext, LocationContext, SocketContext
        ├── pages/             # Landing, Search, ProviderDetail, CustomerDashboard, ProviderDashboard, AdminDashboard
        ├── services/          # Axios API client
        └── types/             # TypeScript interfaces
```
