# Booker — Field Sales Order Management System

Booker is a complete field-sales order management platform built for distribution and sales teams. It lets field "bookers" (sales reps) take orders from shopkeepers via a mobile app, while an admin panel gives management full visibility into products, stock, orders, and sales performance.

## Overview

The system is built as three connected services:

- **Mobile App** — React Native (Expo) app used by field bookers to browse the product catalog, place orders on behalf of shopkeepers, and view their order history.
- **Admin Panel** — React (Vite) web dashboard for managing products, stock, orders, and viewing booker performance analytics.
- **Backend API** — Node.js/Express REST API with MongoDB, handling authentication, business logic, and data for both clients.

## Features

- **JWT Authentication** with role-based access control (Admin / Booker roles)
- **Product & Stock Management** — add, update, and track inventory levels
- **Order Workflow** — bookers create orders, admins track and manage order status end-to-end
- **Shopkeeper Management** — bookers maintain shopkeeper details tied to each order
- **Booker Performance Analytics** — MongoDB aggregation pipelines powering sales/performance dashboards, visualized with Recharts
- **Cart-based Ordering** — mobile app cart flow for building multi-product orders
- **Dockerized Setup** — backend containerized with Docker for consistent deployment

## Tech Stack

| Layer | Technology |
|---|---|
| Mobile App | React Native, Expo |
| Admin Panel | React, Vite |
| Backend | Node.js, Express |
| Database | MongoDB (Mongoose) |
| Auth | JWT |
| Analytics/Charts | MongoDB Aggregation Pipelines, Recharts |
| Deployment | Docker, Docker Compose |

## Project Structure

```
booker-app/
├── backend/           # Express REST API + MongoDB
│   └── src/
│       ├── config/
│       ├── controllers/
│       ├── middleware/
│       ├── models/
│       └── routes/
├── admin-panel/       # React + Vite admin dashboard
│   └── src/
│       ├── api/
│       ├── components/
│       ├── context/
│       └── pages/
├── mobile-app/        # React Native (Expo) mobile app
│   └── src/
│       ├── api/
│       ├── components/
│       ├── context/
│       └── screens/
├── docker-compose.yml
└── SETUP.md
```

## Getting Started

### Prerequisites

- Node.js (v18+)
- MongoDB (local or Atlas)
- Expo CLI (for mobile app)
- Docker (optional, for containerized backend)

### Backend Setup

```bash
cd backend
cp .env.example .env   # fill in your own MongoDB URI and JWT secret
npm install
npm run dev
```

### Admin Panel Setup

```bash
cd admin-panel
npm install
npm run dev
```

### Mobile App Setup

```bash
cd mobile-app
npm install
npx expo start
```

### Using Docker (Backend)

```bash
docker-compose up --build
```

See `SETUP.md` for more detailed setup instructions.

## Roles

- **Admin** — manages products, stock, views all orders, and accesses booker performance analytics
- **Booker** — logs in via mobile app, browses catalog, places orders for shopkeepers, views own order history

## Author

Built by [Muhammad Hassan](https://github.com/HassanAli212) — full-stack developer specializing in MERN stack and React Native.

- Portfolio: [muhammadhassan123portfolio.netlify.app](https://muhammadhassan123portfolio.netlify.app)
- LinkedIn: [linkedin.com/in/muhammad-hassan-125433249](https://linkedin.com/in/muhammad-hassan-125433249)
