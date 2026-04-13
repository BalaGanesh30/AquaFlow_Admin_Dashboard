# AquaFlow

AquaFlow is a full-stack MERN application for a water can distribution business. It now includes role-based experiences for Admin, Driver, and Customer:

- Live dashboard metrics for orders, cans, stock, revenue, dues, and route activity
- Order management with search, filtering, and delivery status updates
- Route management with driver runs, stop progress, and completion actions
- Inventory tracking with low-stock alerts and restock actions
- Customer directory with dues tracking and account status updates
- Payment overview with transaction history and collection entry
- Driver workspace with today's route, one-tap delivery, and payment collection log
- Customer portal with order form, history, and live order tracking
- Built-in route map visualization using stored customer coordinates
- WhatsApp/SMS notification logging with demo mode and webhook-ready delivery hooks

## Stack

- Frontend: React + Vite
- Backend: Node.js + Express
- Database: MongoDB + Mongoose

## Project structure

```text
client/   React admin dashboard
server/   Express API, Mongo models, seed data
```

## Quick start

1. Start MongoDB.

   Option A: local MongoDB service

   Option B: Docker

   ```bash
   docker compose up -d mongo
   ```

2. Create environment files.

   Copy `server/.env.example` to `server/.env`

   Copy `client/.env.example` to `client/.env`

3. Install dependencies.

   ```bash
   npm install
   npm run install:all
   ```

4. Seed demo data.

   ```bash
   npm run seed
   ```

5. Start the full stack.

   ```bash
   npm run dev
   ```

## Default URLs

- Frontend: `http://localhost:5173`
- Backend: `http://localhost:5000`
- API health check: `http://localhost:5000/api/health`

## Demo data

The backend auto-seeds demo records the first time it starts on an empty database. You can reset the sample dataset any time with:

```bash
npm run seed
```

## Environment

### `server/.env`

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/aquaflow
CLIENT_URL=http://localhost:5173
NOTIFICATION_MODE=demo
NOTIFICATION_WEBHOOK_URL=
```

### `client/.env`

```env
VITE_API_URL=http://localhost:5000/api
```

## Notes

- The admin UI refreshes from the API after every create or update action.
- Marking an order or route stop as delivered updates can stock automatically.
- Recording completed payments updates customer dues and order payment status.
- `NOTIFICATION_MODE=demo` writes simulated WhatsApp/SMS logs to MongoDB.
- Set `NOTIFICATION_MODE=webhook` and `NOTIFICATION_WEBHOOK_URL` to forward notification payloads to your own SMS/WhatsApp integration service.
