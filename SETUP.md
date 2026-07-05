# Booker App — Setup Guide

This project has 3 parts:
- `backend/` — Node.js + Express + MongoDB API
- `admin-panel/` — React (Vite) web dashboard for admins
- `mobile-app/` — React Native (Expo) app for bookers

## 1. Backend

```
cd backend
cp .env.example .env
```

Open `.env` and set:
- `MONGO_URI` — your local MongoDB connection string (e.g. `mongodb://localhost:27017/booker_app`)
- `JWT_SECRET` — any long random string

Then:
```
npm install
npm run dev
```

Server runs on `http://localhost:5000`.

### Create your first admin account
Use Postman/Thunder Client (or curl) to call:
```
POST http://localhost:5000/api/auth/register
Content-Type: application/json

{
  "name": "Admin Name",
  "email": "admin@example.com",
  "password": "yourpassword",
  "role": "admin"
}
```
Use the same endpoint without `"role": "admin"` to create booker accounts (defaults to booker).

## 2. Admin Panel

```
cd admin-panel
npm install
npm run dev
```

Opens on `http://localhost:5173`. Log in with the admin account you created above.

If your backend runs on a different port/URL, edit `admin-panel/.env`:
```
VITE_API_URL=http://localhost:5000/api
```

## 3. Mobile App (Booker)

```
cd mobile-app
npm install
npx expo start
```

Scan the QR code with the Expo Go app on your phone (phone and computer must be on the same WiFi).

**Important:** Edit `mobile-app/src/api/client.js` and replace `localhost` with your computer's
local network IP address (e.g. `http://192.168.1.10:5000/api`), since `localhost` on your phone
refers to the phone itself, not your computer. Find your IP with `ipconfig` (Windows) or
`ifconfig` / `ip addr` (Mac/Linux).

Log in with a booker account (created via the register endpoint above, without the admin role).

## Notes
- Products must be added from the Admin Panel before bookers can place orders.
- Order flow: Booker logs in → browses products → adds to cart → enters shopkeeper
  name/phone/address → submits → order appears in Admin Panel under "Orders".
- Admin can update order status (pending → approved → processing → out for delivery →
  delivered/rejected) from the order detail drawer.
- The "Performance" tab in the admin panel shows order trends and a booker leaderboard
  (total orders, revenue, delivered/rejected counts), filterable by month or all-time.
