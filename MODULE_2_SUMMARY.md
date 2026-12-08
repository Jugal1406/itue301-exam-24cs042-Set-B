# MODULE 2 SUMMARY — Backend, MongoDB, Mongoose Schemas, REST APIs & Authentication

## 1. Module Name & Completion Date
- **Module:** Module 2 — Backend Development, MongoDB, Mongoose Schemas, REST APIs and Authentication
- **Completion Date:** 2026-12-08

## 2. Overall Implementation Status
- **Status:** Completed and verified.
- All Module 2 requirements (MongoDB connection, 3 Mongoose models with indexes, 5 middleware modules, 8 REST API endpoints, seed script, essential API verification, and README update) are implemented and tested against local MongoDB.
- Module 3 items (`node-cache`, `EventEmitter` / reminder listeners, React API integration) were intentionally not started.

## 3. Actual Folder Structure Created

```text
D:\MediSlot\backend\
├── config/
│   └── db.js
├── controllers/
│   ├── appointmentController.js
│   ├── authController.js
│   └── doctorController.js
├── events/                  (empty, reserved for Module 3)
├── listeners/               (empty, reserved for Module 3)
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

## 4. Installed Dependencies & Versions (`backend/package.json`)
- `express`: `^5.3.0`
- `mongoose`: `^9.13.2`
- `dotenv`: `^18.0.10`
- `cors`: `^2.8.6`
- `bcrypt`: `^6.0.0`
- `jsonwebtoken`: `^9.0.3`
- `node-cache`: `^5.1.2`
- `nodemon` (devDependency): `^3.1.14`

## 5. MongoDB Connection Status
- **Service:** `MongoDB` (`MongoDB Server (MongoDB)`) — Running on Windows.
- **Port:** `127.0.0.1:27017` — Listening (`TcpTestSucceeded: True`).
- **Connection Behavior:** `backend/config/db.js` connects via `mongoose.connect(process.env.MONGO_URI)` and logs `MongoDB connected: 127.0.0.1/medislot`. If the initial connection fails, the process exits (`process.exit(1)`) before starting the HTTP server.

## 6. Database Name & Collection Names
- **Database Name:** `medislot`
- **Collections:** `users`, `doctors`, `appointments`

## 7. Mongoose Schemas & Fields

### `User` (`backend/models/User.js`)
- `name`: `String`, required, trimmed
- `email`: `String`, required, unique, lowercase, trimmed
- `password`: `String`, required, `select: false`
- `phone`: `String`, required, regex `/^\d{10}$/`
- `role`: `String`, enum `['patient', 'doctor', 'admin']`, default `'patient'`
- `timestamps: true` (`createdAt`, `updatedAt`)

### `Doctor` (`backend/models/Doctor.js`)
- `name`: `String`, required, trimmed
- `specialization`: `String`, required, trimmed
- `consultationFee`: `Number`, required, `min: 100`, `max: 5000`
- `isAvailable`: `Boolean`, default `true`
- `timestamps: true`

### `Appointment` (`backend/models/Appointment.js`)
- `appointmentNo`: `String`, required, unique
- `patientId`: `ObjectId` (`ref: 'User'`), required
- `doctorId`: `ObjectId` (`ref: 'Doctor'`), required
- `date`: `Date`, required
- `timeSlot`: `String`, required, enum `['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '12:30']`
- `visitType`: `String`, enum `['in-person', 'video']`, default `'in-person'`
- `fee`: `Number`, `min: 0`
- `status`: `String`, enum `['booked', 'checked-in', 'in-consultation', 'completed', 'cancelled']`, default `'booked'`
- `timestamps: true`

## 8. Validation Rules & Indexes Implemented
- **Pre-DB Request Validation (`validateAppointment.js`):** Validates presence of `doctorId`, `date`, `timeSlot`; validates `ObjectId` format; rejects past dates (compared at UTC midnight); enforces allowed `timeSlot` values; validates `visitType` (`in-person` or `video`).
- **Schema Validation:** 10-digit phone regex on `User`; `consultationFee` range `100–5000` on `Doctor`; `timeSlot`, `visitType`, `status`, and `fee >= 0` on `Appointment`.
- **Declared Schema Indexes (`Appointment`):**
  - `{ doctorId: 1, date: 1, timeSlot: 1 }`
  - `{ patientId: 1, date: -1 }`
  - Unique index on `appointmentNo` (and `email` on `User`).

## 9. REST API Endpoints & Access Roles

| Method | Endpoint | Access | Notes |
| --- | --- | --- | --- |
| `POST` | `/api/v1/auth/register` | Public | Always forces `role: 'patient'`; returns `201` or `409` |
| `POST` | `/api/v1/auth/login` | Public | Verifies bcrypt hash; returns `1h` JWT + safe user |
| `GET` | `/api/v1/doctors` | Public | Returns `_id`, `name`, `specialization`, `consultationFee`, `isAvailable` |
| `PATCH` | `/api/v1/doctors/:id` | `doctor` | Toggles `isAvailable` boolean; returns `404` if missing |
| `POST` | `/api/v1/appointments` | `patient` | Books slot, computes fee server-side, prevents double-booking (`409`) |
| `GET` | `/api/v1/appointments/my` | `patient` | Filters by `req.user.id`, sorted newest first, populates `doctorId` (`name`, `specialization`) |
| `PATCH` | `/api/v1/appointments/:id/cancel` | Authenticated owner | Verifies `patientId === req.user.id` (`403` otherwise); only `booked` can be cancelled (`400` otherwise) |
| `PATCH` | `/api/v1/appointments/:id/status` | `doctor` | Enforces strict single-step progression (`booked` -> `checked-in` -> `in-consultation` -> `completed`) |

## 10. Middleware Implementation Details
- `backend/middleware/requestLogger.js`: Global middleware using `res.on('finish')` and `process.hrtime.bigint()` to log `[METHOD] [PATH] [STATUS] [RESPONSE-TIME ms]`.
- `backend/middleware/authGuard.js`: Reads `Authorization: Bearer <token>`, verifies JWT with `process.env.JWT_SECRET`, attaches `req.user = { id, role }`, returns `401` on missing/invalid/expired tokens.
- `backend/middleware/authorize.js`: Factory `authorize(...roles)` returning `403` when `req.user.role` is not permitted.
- `backend/middleware/validateAppointment.js`: Validates `POST /api/v1/appointments` payload prior to controller/DB access.
- `backend/middleware/errorHandler.js`: Exports `notFound` (404 handler) and `errorHandler` (maps `ValidationError` -> `400` with `errors` list, `11000` -> `409`, `CastError` -> `400`, fallback -> `500`, without stack traces).

## 11. JWT Authentication & bcrypt Details
- **Hashing:** `bcrypt.hash(password, 10)` on registration and doctor seeding; `bcrypt.compare(password, user.password)` on login.
- **JWT Payload & Expiry:** `{ id: user._id, role: user.role }`, signed with `process.env.JWT_SECRET`, `expiresIn: '1h'`.
- **Password Protection:** `User.password` has `select: false` and is explicitly selected only during login; never returned in API responses.

## 12. Appointment Booking Business Rules
- Appointment `date` is normalized to **midnight UTC** (`Date.UTC(year, month, day)`) before querying and saving.
- Double-booking check queries `{ doctorId, date, timeSlot, status: { $ne: 'cancelled' } }` and returns `409` if found.
- Cancelled appointments free their slot so another patient can book the same `doctorId`, `date`, and `timeSlot`.
- **Server-side Fee Calculation:** `in-person` = `doctor.consultationFee`; `video` = `Math.round(doctor.consultationFee * 0.8)`.
- **Appointment Number:** Generated server-side as `MS<timestamp><3-digit-random>`.
- **Status Progression:** Strict one-step forward transition only (`booked` -> `checked-in` -> `in-consultation` -> `completed`); skipping or moving backward returns `400`.

## 13. Seeded Doctor Details (`backend/scripts/seed.js`)
1. **Dr. Amit Patel** — Cardiologist — Fee: `800` — Available: `true`
2. **Dr. Neha Shah** — Dermatologist — Fee: `600` — Available: `true`
3. **Dr. Rahul Mehta** — Neurologist — Fee: `1000` — Available: `false`

*(Seeding checks for existing records and is safe to rerun without creating duplicates.)*

## 14. Doctor Login Credentials for Local Testing
- **Email:** `doctor@medislot.local`
- **Password:** `Doctor@123`
- **Role:** `doctor`
- *(Seeded directly via `User` model with `bcrypt`, not via `/api/v1/auth/register`.)*

## 15. Backend Startup Commands
```powershell
cd backend
npm run seed
npm run dev
```
- `npm start` runs `node server.js`
- `npm run dev` runs `nodemon server.js`
- `npm run seed` runs `node scripts/seed.js`

## 16. API Verification Results
All 15 essential checks plus `/health` were executed against `http://localhost:5000` and local MongoDB:
- `GET /health` -> `200` (`MediSlot API is running`)
- Patient registration (even with `role: "admin"` in payload) -> `201`, forced `role: "patient"`
- Patient login -> `200`, returned JWT
- `GET /api/v1/doctors` -> `200`, returned 3 seeded doctors
- Unauthorized `GET /api/v1/appointments/my` -> `401`
- Doctor login (`doctor@medislot.local`) -> `200`, `role: "doctor"`
- Book video appointment with Dr. Amit Patel (fee `800`) -> `201`, server calculated `fee: 640`
- Double-booking same doctor/date/slot -> `409`
- `GET /api/v1/appointments/my` -> `200`, populated `doctorId.name`
- Patient 2 attempting to cancel Patient 1's appointment -> `403`
- Patient 1 cancelling own `booked` appointment -> `200`, `status: "cancelled"`
- Rebooking the cancelled slot (`in-person`) -> `201`, `fee: 800`
- Doctor advancing status `booked` -> `checked-in` -> `200`
- Doctor attempting invalid skip `checked-in` -> `completed` -> `400`

## 17. Unresolved Errors or Incomplete Features
- **Unresolved Errors:** None.
- **Intentionally Deferred to Module 3:** `node-cache` caching, `EventEmitter` / reminder listeners, and React frontend API integration.

## 18. Important Files Created or Modified
- `D:\MediSlot\backend\config\db.js`
- `D:\MediSlot\backend\models\User.js`
- `D:\MediSlot\backend\models\Doctor.js`
- `D:\MediSlot\backend\models\Appointment.js`
- `D:\MediSlot\backend\middleware\requestLogger.js`
- `D:\MediSlot\backend\middleware\authGuard.js`
- `D:\MediSlot\backend\middleware\authorize.js`
- `D:\MediSlot\backend\middleware\validateAppointment.js`
- `D:\MediSlot\backend\middleware\errorHandler.js`
- `D:\MediSlot\backend\controllers\authController.js`
- `D:\MediSlot\backend\controllers\doctorController.js`
- `D:\MediSlot\backend\controllers\appointmentController.js`
- `D:\MediSlot\backend\routes\authRoutes.js`
- `D:\MediSlot\backend\routes\doctorRoutes.js`
- `D:\MediSlot\backend\routes\appointmentRoutes.js`
- `D:\MediSlot\backend\scripts\seed.js`
- `D:\MediSlot\backend\server.js`
- `D:\MediSlot\backend\package.json`
- `D:\MediSlot\README.md`
- `D:\MediSlot\MODULE_2_SUMMARY.md`

## 19. Implementation Decisions for Module 3
- `PATCH /api/v1/appointments/:id/status` expects `{ "status": "<nextStatus>" }` in the request body and validates it against the strict `NEXT_STATUS` map (`booked` -> `checked-in` -> `in-consultation` -> `completed`).
- `Appointment.date` is always stored at midnight UTC (`YYYY-MM-DDT00:00:00.000Z`) for consistent slot conflict queries.
- `backend/events/` and `backend/listeners/` directories already exist and are empty, ready for Module 3 `EventEmitter` integration.
- `node-cache` is already installed in `backend/package.json` (`^5.1.2`) and ready for Module 3 caching on `GET /api/v1/doctors`.
