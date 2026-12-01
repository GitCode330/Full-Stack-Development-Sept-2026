# Hotel Room Booking System

A full-stack hotel room booking system built for the MAL3020 Full-Stack Development module. Guests can search for rooms by date, make and cancel bookings, and see real-time availability updates across multiple clients. Administrators have full CRUD control over rooms, room types, and bookings.

**Video demonstration:** [https://youtu.be/YNYi0WD_FkM](https://youtu.be/YNYi0WD_FkM)

---

## Features

- **Authentication** — JWT-based registration and login with bcrypt password hashing
- **Role-based access control** — `guest` and `admin` roles, with middleware guards on all protected routes
- **Room search** — date-based availability filter with overlap prevention
- **Bookings** — create, view, cancel, with server-side validation (overlap, capacity, dates)
- **Real-time updates** — Socket.io broadcasts availability changes to all connected clients
- **Admin dashboard** — full CRUD on rooms and room types; booking status management (check-in / check-out / cancel)
- **Automated tests** — 37 Jest + Supertest tests covering unit, integration, and system level (~75% coverage)
- **CI pipeline** — GitHub Actions runs tests, static syntax check, and frontend build on every push

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + Vite + React Router + Axios |
| Real-time | Socket.io (client + server) |
| Backend | Node.js 20 + Express + Mongoose |
| Database | MongoDB 7 |
| Auth | JWT + bcrypt |
| Testing | Jest + Supertest |
| Deployment | Docker Compose (3 containers) |
| CI | GitHub Actions |

---

## Architecture

Three Docker containers on a shared bridge network:


nginx in the client container reverse-proxies `/api/*` and `/socket.io/*` to `server:5000`, so the React client uses relative URLs and no CORS configuration is needed in the browser.

See the full report for architecture diagrams and design rationale.

---

## Running the Project

### Option A — Docker Compose (recommended)

Requires Docker Desktop.

```bash
docker compose up --build

Then open http://localhost:5173 in a browser.

To seed the database with test data:
docker exec hotel-server node -e "
  const m = require('mongoose');
  m.connect('mongodb://mongo:27017/hotel_booking').then(async () => {
    const User = require('./src/models/User');
    const RoomType = require('./src/models/RoomType');
    const Room = require('./src/models/Room');
    await Promise.all([User.deleteMany({}), RoomType.deleteMany({}), Room.deleteMany({})]);
    await User.create({ name:'Admin User', email:'admin@hotel.test', passwordHash:'Admin123!', role:'admin' });
    await User.create({ name:'Gina Guest', email:'guest@hotel.test', passwordHash:'Guest123!', role:'guest' });
    const s = await RoomType.create({ name:'Single', basePrice:80, capacity:1 });
    const d = await RoomType.create({ name:'Double', basePrice:120, capacity:2 });
    const u = await RoomType.create({ name:'Suite', basePrice:250, capacity:4 });
    await Room.create([
      { roomNumber:'101', roomType:s._id, floor:1 },
      { roomNumber:'102', roomType:s._id, floor:1 },
      { roomNumber:'201', roomType:d._id, floor:2 },
      { roomNumber:'202', roomType:d._id, floor:2 },
      { roomNumber:'301', roomType:u._id, floor:3 }
    ]);
    console.log('Seeded OK');
    await m.connection.close(); process.exit(0);
  });
"
```

### Option B — Local development
Requires Node.js 20+ and MongoDB running on localhost:27017.

```bash
# Terminal 1 — backend
cd server
npm install
cp .env.example .env       # edit if your MongoDB is not on 27017
npm run seed
npm run dev

# Terminal 2 — frontend
cd client
npm install
npm run dev
```

Open http://localhost:5173.

## Test Credentials

| Role | Email |  Password |
|-------|-----------|-----------|
| Admin | admin@hotel.test | 	Admin123! |
| Guest | 	guest@hotel.test | Guest123! |

### Running the Tests
```bash
cd server
npm test                  # runs all 37 tests
npm run test:coverage     # runs with coverage report
```
Tests require a running MongoDB instance (either the Docker container from Option A, or local MongoDB on 27017).

