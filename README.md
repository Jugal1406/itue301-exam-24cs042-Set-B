# MediSlot — Clinic Appointment Booking System

## 1. Project Overview

MediSlot is a full-stack MERN clinic appointment booking system built for patient appointment scheduling, doctor availability management, and clinic consultation status tracking. It features JWT role-based authentication, MongoDB persistence with Mongoose schemas and indexes, `node-cache` in-memory caching for doctor listings, asynchronous `EventEmitter` appointment reminders, and a responsive React + Vite frontend with lazy-loaded doctor tools.

---

## 2. Technologies Used

- **Frontend:** React (`^19.3.1`), Vite (`^8.4.0`), React Router DOM (`^7.18.7`), Native Fetch API
- **Backend:** Node.js (`v24.13.0`), Express (`^5.3.0`), Mongoose (`^9.13.2`), `dotenv` (`^18.0.10`), `cors` (`^2.8.6`), `bcrypt` (`^6.0.0`), `jsonwebtoken` (`^9.0.3`), `node-cache` (`^5.1.2`), Node.js `EventEmitter`, `nodemon` (`^3.1.14` dev)
- **Database:** MongoDB Community Server (`127.0.0.1:27017`, database: `medislot`)

---

## 3. Project Folder Structure

```text
medislot/
├── backend/
│   ├── config/
│   │   ├── cache.js
│   │   └── db.js
│   ├── controllers/
│   │   ├── appointmentController.js
│   │   ├── authController.js
│   │   └── doctorController.js
│   ├── events/
│   │   └── appointmentEvents.js
│   ├── listeners/
│   │   └── appointmentReminder.js
│   ├── middleware/
│   │   ├── authGuard.js
│   │   ├── authorize.js
│   │   ├── errorHandler.js
│   │   ├── requestLogger.js
│   │   └── validateAppointment.js
│   ├── models/
│   │   ├── Appointment.js
│   │   ├── Doctor.js
│   │   └── User.js
│   ├── routes/
│   │   ├── appointmentRoutes.js
│   │   ├── authRoutes.js
│   │   └── doctorRoutes.js
│   ├── scripts/
│   │   └── seed.js
│   ├── .env
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── AppointmentCard.jsx
│   │   │   ├── DoctorCard.jsx
│   │   │   ├── Loading.jsx
│   │   │   ├── Navbar.jsx
│   │   │   └── ProtectedRoute.jsx
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── pages/
│   │   │   ├── BookAppointmentPage.jsx
│   │   │   ├── DoctorLoginPage.jsx
│   │   │   ├── DoctorPanel.jsx
│   │   │   ├── DoctorsPage.jsx
│   │   │   ├── LandingPage.jsx
│   │   │   ├── MyAppointmentsPage.jsx
│   │   │   ├── PatientLoginPage.jsx
│   │   │   └── PatientRegisterPage.jsx
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env
│   ├── .env.example
│   ├── index.html
│   └── package.json
├── documentation/
│   ├── MediSlot_Bug_Audit_Report.md
│   ├── MediSlot_Complete_Project_Explanation.md
│   ├── MediSlot_Exam_Task_Explanation.md
│   ├── MediSlot_Run_and_Submission_Guide.md
│   ├── MediSlot_Technical_Documentation.docx
│   ├── MediSlot_User_Flow_and_Security.md
│   └── MediSlot_Viva_Questions.md
├── .gitignore
├── MODULE_2_SUMMARY.md
├── MODULE_3_FINAL_SUMMARY.md
└── README.md
```

---

## 4. Prerequisites & Installation Instructions

- **Node.js** `v24.x` and **npm** `v11.x`
- **MongoDB Community Server** running locally on `127.0.0.1:27017` and **mongosh**

### Install & Seed Backend

```powershell
cd backend
npm install
npm run seed
```

### Install Frontend

```powershell
cd frontend
npm install
```

---

## 5. Backend & Frontend Startup Commands

### Start Backend (Development)

```powershell
cd backend
npm run dev
```

*(Runs at `http://localhost:5000`; health check at `GET http://localhost:5000/health`)*

### Start Frontend (Development)

```powershell
cd frontend
npm run dev
```

*(Runs at `http://localhost:5173/`)*

### Frontend Production Build

```powershell
cd frontend
npm run build
```

---

## 6. Environment Variables

### Backend (`backend/.env`)

| Variable | Description | Example |
| --- | --- | --- |
| `PORT` | Port for Express server | `5000` |
| `MONGO_URI` | Local MongoDB connection string | `mongodb://127.0.0.1:27017/medislot` |
| `JWT_SECRET` | Secret key for signing/verifying JWTs | `your_jwt_secret_here` |

### Frontend (`frontend/.env`)

| Variable | Description | Example |
| --- | --- | --- |
| `VITE_API_URL` | Base URL for backend API requests | `http://localhost:5000/api/v1` |

*(Both `.env` files are excluded from Git via root `.gitignore`.)*

---

## 7. API Endpoint Table

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/health` | Public | Server health check |
| `POST` | `/api/v1/auth/register` | Public | Register a new patient (`role` forced to `patient`) |
| `POST` | `/api/v1/auth/login` | Public | Authenticate user and return `1h` JWT |
| `GET` | `/api/v1/doctors` | Public | List doctors (`X-Cache: HIT` / `MISS`) |
| `PATCH` | `/api/v1/doctors/:id` | Doctor | Toggle doctor `isAvailable` and invalidate cache |
| `POST` | `/api/v1/appointments` | Patient | Book appointment, compute fee, emit reminder event |
| `GET` | `/api/v1/appointments/my` | Patient | Get logged-in patient's appointments |
| `GET` | `/api/v1/appointments/doctor` | Doctor | Get appointments assigned to logged-in doctor |
| `PATCH` | `/api/v1/appointments/:id/cancel` | Owner | Cancel a `booked` appointment |
| `PATCH` | `/api/v1/appointments/:id/status` | Doctor | Advance status one stage (`booked` → `checked-in` → `in-consultation` → `completed`) |

---

## 8. MongoDB Collections & Schema Overview

Database: `medislot` (`127.0.0.1:27017`)

- **`users` (`User`):** `name`, `email` (unique, lowercase), `password` (`select: false`, bcrypt-hashed), `phone` (10 digits), `role` (`patient | doctor | admin`, default `patient`), timestamps.
- **`doctors` (`Doctor`):** `name`, `specialization`, `consultationFee` (`100–5000`), `isAvailable` (boolean), `userId` (`ObjectId` ref `User` for stable doctor-account mapping), timestamps.
- **`appointments` (`Appointment`):** `appointmentNo` (unique), `patientId` (ref `User`), `doctorId` (ref `Doctor`), `date` (UTC midnight), `timeSlot` (`09:00`–`12:30`), `visitType` (`in-person | video`), `fee`, `status` (`booked | checked-in | in-consultation | completed | cancelled`), timestamps.
  - Indexes: `{ doctorId: 1, date: 1, timeSlot: 1 }` and `{ patientId: 1, date: -1 }`.

---

## 9. Authentication & Authorization

- Passwords are hashed using `bcrypt` (10 salt rounds).
- `POST /api/v1/auth/login` issues a JWT (`{ id, role }`, `1h` expiry).
- `authGuard` verifies `Authorization: Bearer <token>` and attaches `req.user`.
- `authorize(...roles)` restricts routes by role (`403` if disallowed).
- Frontend `AuthContext` stores token and safe user metadata in `localStorage`. `ProtectedRoute` redirects unauthenticated users to `/` and non-doctor users attempting `/doctor` to `/my-appointments`.

---

## 10. Cache Implementation & Measured Performance

`backend/config/cache.js` configures `node-cache` with `stdTTL: 60` seconds and `checkperiod: 120` seconds under key `doctors:all`. `GET /api/v1/doctors` sets `X-Cache: MISS` on a MongoDB query and `X-Cache: HIT` on cached responses. `PATCH /api/v1/doctors/:id` invalidates `doctors:all`.

### Measured `GET /api/v1/doctors` Response Times (Client-Measured HTTP Round-Trip)

| Request | Cache Status | Response Time |
| --- | --- | --- |
| 1 | MISS | `19.71 ms` |
| 2 | MISS | `8.90 ms` |
| 3 | MISS | `9.42 ms` |
| 1 | HIT | `7.74 ms` |
| 2 | HIT | `8.46 ms` |
| 3 | HIT | `7.49 ms` |

- **Average MISS response time:** `12.68 ms`
- **Average HIT response time:** `7.90 ms`
- **Why cache hits are faster:** Cache hits read the serialized doctor array directly from Node.js process RAM, skipping MongoDB query execution, network/socket round-trip to port `27017`, and Mongoose document hydration.

---

## 11. Lazy-Loading Implementation & Bundle Comparison

`DoctorPanel` (`frontend/src/pages/DoctorPanel.jsx`) is code-split using `React.lazy(() => import('./pages/DoctorPanel'))` in `frontend/src/App.jsx` and wrapped in `<Suspense fallback={<div>Loading doctor tools…</div>}>` on route `/doctor`.

| Version | Main JS Bundle | DoctorPanel Chunk |
| --- | ---: | ---: |
| Before lazy loading | `280.99 kB` (`87.20 kB` gzip) | Included in main bundle |
| After lazy loading | `289.55 kB` (`89.32 kB` gzip) | `6.42 kB` (`1.83 kB` gzip) |

### How to Capture Screenshot Evidence

1. **Vite Production Build Output:** Run `cd frontend` then `npm run build` and screenshot the terminal showing `dist/assets/DoctorPanel-*.js` emitted separately from `dist/assets/index-*.js`.
2. **Browser DevTools Network Tab (Slow 3G):**
   - Open Chrome DevTools → **Network** tab → select **Slow 3G** throttling and **Disable cache**.
   - Load `http://localhost:5173/` (or `/doctors` / `/book`) and confirm `DoctorPanel-*.js` is **not** downloaded on initial load.
   - Log in as `doctor@medislot.local` / `Doctor@123` and navigate to `/doctor`; confirm `DoctorPanel-*.js` is downloaded on demand while `Loading doctor tools…` appears briefly.

---

## 12. EventEmitter & Asynchronous Reminder

- `backend/events/appointmentEvents.js` exports a singleton `EventEmitter`.
- `backend/listeners/appointmentReminder.js` registers one `appointment-booked` listener at server startup.
- On successful booking (`POST /api/v1/appointments`), the controller emits `appointment-booked` and immediately returns HTTP `201`.
- The listener uses `setImmediate` + `setTimeout(..., 2000)` to simulate a 2-second SMS reminder asynchronously without blocking the HTTP response (`[POST] ... [201]` is logged before `[REMINDER] start` and `[REMINDER] done`).

---

## 13. Richardson Maturity Model

**Level 2 (Resources + HTTP Verbs + Status Codes)**

MediSlot organizes endpoints around domain resources (`/api/v1/auth`, `/api/v1/doctors`, `/api/v1/appointments`), applies appropriate HTTP verbs (`GET`, `POST`, `PATCH`), and returns semantically accurate HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`). It does not implement Level 3 HATEOAS hypermedia links in response payloads.

---

## 14. Scaling Limitations & Possible Solutions

If MediSlot is scaled to **three backend instances behind a load balancer**:

1. **Local `node-cache` is not shared:** Each Node.js process maintains its own memory. Invalidating `doctors:all` on Instance A leaves stale cached data on Instances B and C until their 60s TTL expires.
   - **Solution:** Replace `node-cache` with a shared **Redis** cache so all instances read and invalidate the same cache key.
2. **In-process `EventEmitter` is not shared:** Events emitted on Instance A are only visible to listeners inside Instance A; if Instance A crashes before the 2-second timer completes, the reminder is lost.
   - **Solution:** Use a distributed message broker/queue such as **RabbitMQ**, **Apache Kafka**, or **Redis Streams** so reminder jobs persist and can be processed by dedicated workers.
3. **Check-then-insert booking race condition:** Two concurrent requests for the same doctor, date, and slot on different instances can both pass `Appointment.findOne(...)` before either inserts, causing a double booking.
   - **Solution:** Enforce a **database-level partial unique index** on `{ doctorId: 1, date: 1, timeSlot: 1 }` with `partialFilterExpression: { status: { $ne: 'cancelled' } }` (and/or MongoDB transactions/atomic locking) so MongoDB rejects concurrent duplicate bookings atomically.
