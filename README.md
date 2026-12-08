# MediSlot — Clinic Appointment Booking System

MediSlot is a full-stack MERN clinic appointment booking system designed to streamline patient appointment scheduling, doctor availability management, and clinic consultation workflows.

---

## Technologies & Dependencies

- **Frontend:** React (`^19.3.1`), Vite (`^8.4.0`), React Router DOM (`^7.18.7`), Native Fetch API
- **Backend:** Node.js (`v24.13.0`), Express (`^5.3.0`), Mongoose (`^9.13.2`), `dotenv` (`^18.0.10`), `cors` (`^2.8.6`), `bcrypt` (`^6.0.0`), `jsonwebtoken` (`^9.0.3`), `node-cache` (`^5.1.2`), `nodemon` (`^3.1.14` dev)
- **Database:** MongoDB (Local Community Server, `127.0.0.1:27017`)

---

## Backend Folder Structure

```text
backend/
├── config/
│   └── db.js
├── controllers/
│   ├── authController.js
│   ├── doctorController.js
│   └── appointmentController.js
├── middleware/
│   ├── authGuard.js
│   ├── authorize.js
│   ├── errorHandler.js
│   ├── requestLogger.js
│   └── validateAppointment.js
├── models/
│   ├── Appointment.js
│   ├── Doctor.js
│   └── User.js
├── routes/
│   ├── appointmentRoutes.js
│   ├── authRoutes.js
│   └── doctorRoutes.js
├── scripts/
│   └── seed.js
├── .env
├── .env.example
├── package.json
└── server.js
```

---

## Local MongoDB Setup (Windows)

1. Ensure **MongoDB Community Server** and **MongoDB Shell (`mongosh`)** are installed.
2. Verify/start the `MongoDB` Windows service:
   ```powershell
   Get-Service *Mongo*
   Start-Service MongoDB
   ```
3. Verify port `27017` is listening:
   ```powershell
   Test-NetConnection localhost -Port 27017
   ```
4. The backend connects to the local database `medislot` via `mongodb://127.0.0.1:27017/medislot` and exits on initial connection failure.

---

## Environment Variables

### Backend (`backend/.env`)

| Variable | Description | Default / Example |
| --- | --- | --- |
| `PORT` | Port on which the Express server listens | `5000` |
| `MONGO_URI` | Local MongoDB connection URI | `mongodb://127.0.0.1:27017/medislot` |
| `JWT_SECRET` | Secret key used to sign and verify JWT tokens | `medislot_exam_secret_change_this_value` |

### Frontend (`frontend/.env`)

| Variable | Description | Default / Example |
| --- | --- | --- |
| `VITE_API_URL` | Base URL for backend API requests | `http://localhost:5000/api/v1` |

---

## Installation, Seeding & Startup

### Install Dependencies

```powershell
cd backend
npm install
```

### Seed Initial Doctors & Doctor Account

```powershell
cd backend
npm run seed
```

### Start Backend Server

```powershell
cd backend
npm run dev
```

Or production mode:

```powershell
cd backend
npm start
```

Health check: `GET http://localhost:5000/health`

### Start Frontend Development Server

```powershell
cd frontend
npm install
npm run dev
```

---

## Authentication Instructions

Protected endpoints require a JWT passed in the `Authorization` header:

```http
Authorization: Bearer <token>
```

- Obtain a token via `POST /api/v1/auth/login`.
- Tokens contain `{ id, role }` and expire after `1h`.
- Public registration (`POST /api/v1/auth/register`) always creates accounts with `role: "patient"`.

---

## REST API Endpoints (8 Core Endpoints)

| # | Method | Endpoint | Access | Description |
| --- | --- | --- | --- | --- |
| 1 | `POST` | `/api/v1/auth/register` | Public | Register a new patient account |
| 2 | `POST` | `/api/v1/auth/login` | Public | Authenticate user and return JWT |
| 3 | `GET` | `/api/v1/doctors` | Public | List all doctors and availability |
| 4 | `PATCH` | `/api/v1/doctors/:id` | Doctor | Toggle doctor `isAvailable` status |
| 5 | `POST` | `/api/v1/appointments` | Patient | Book an appointment slot |
| 6 | `GET` | `/api/v1/appointments/my` | Patient | List logged-in patient's appointments |
| 7 | `PATCH` | `/api/v1/appointments/:id/cancel` | Patient (Owner) | Cancel a `booked` appointment |
| 8 | `PATCH` | `/api/v1/appointments/:id/status` | Doctor | Advance appointment status by one stage |

### Example Request Bodies

**Register Patient (`POST /api/v1/auth/register`)**
```json
{
  "name": "Aarav Verma",
  "email": "aarav@example.com",
  "password": "Password@123",
  "phone": "9876543210"
}
```

**Login (`POST /api/v1/auth/login`)**
```json
{
  "email": "aarav@example.com",
  "password": "Password@123"
}
```

**Book Appointment (`POST /api/v1/appointments`)**
```json
{
  "doctorId": "<doctor_object_id>",
  "date": "2026-12-10",
  "timeSlot": "10:00",
  "visitType": "video"
}
```

**Update Appointment Status (`PATCH /api/v1/appointments/:id/status`)**
```json
{
  "status": "checked-in"
}
```

### Example Responses

**Success (`201 Created` on booking):**
```json
{
  "success": true,
  "message": "Appointment booked successfully.",
  "appointmentNo": "MS1796718227892497",
  "appointment": {
    "_id": "...",
    "appointmentNo": "MS1796718227892497",
    "patientId": "...",
    "doctorId": "...",
    "date": "2026-12-10T00:00:00.000Z",
    "timeSlot": "10:00",
    "visitType": "video",
    "fee": 640,
    "status": "booked"
  }
}
```

**Error (`409 Conflict` on double booking):**
```json
{
  "success": false,
  "message": "This time slot is already booked for the selected doctor."
}
```

---

## Richardson Maturity Model Assessment

**Level 2 (Resources + HTTP Verbs + Status Codes)**

The API exposes resource-oriented URIs (`/api/v1/auth`, `/api/v1/doctors`, `/api/v1/appointments`), uses standard HTTP methods (`GET`, `POST`, `PATCH`) matching each operation's semantics, and returns appropriate HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`). It does not implement Level 3 HATEOAS hypermedia links in response payloads.
