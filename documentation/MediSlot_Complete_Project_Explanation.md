# MediSlot — Complete Project Explanation (Parts 1, 2 & 3)

## Part 1: Complete Project Inspection & Directory Tree

```text
D:\MediSlot\
├── backend/
│   ├── config/
│   │   ├── cache.js                 # NodeCache instance (60s TTL, 120s checkperiod)
│   │   └── db.js                    # Mongoose connection to local MongoDB (medislot)
│   ├── controllers/
│   │   ├── appointmentController.js # Book, list my, cancel, update status
│   │   ├── authController.js        # Patient register & user login (bcrypt + JWT)
│   │   └── doctorController.js      # List doctors (cached) & toggle availability
│   ├── events/
│   │   └── appointmentEvents.js     # Singleton Node.js EventEmitter
│   ├── listeners/
│   │   └── appointmentReminder.js   # Async appointment-booked reminder listener
│   ├── middleware/
│   │   ├── authGuard.js             # Verifies Bearer JWT, sets req.user
│   │   ├── authorize.js             # Role-based access control (authorize(...roles))
│   │   ├── errorHandler.js          # 404 notFound + global error mapper
│   │   ├── requestLogger.js         # Logs [METHOD] [PATH] [STATUS] [TIME ms]
│   │   └── validateAppointment.js   # Pre-DB validation for POST /appointments
│   ├── models/
│   │   ├── Appointment.js           # Appointment schema + compound indexes
│   │   ├── Doctor.js                # Doctor schema + userId ref to User
│   │   └── User.js                  # User schema (password select: false)
│   ├── routes/
│   │   ├── appointmentRoutes.js     # /api/v1/appointments routes
│   │   ├── authRoutes.js            # /api/v1/auth routes
│   │   └── doctorRoutes.js          # /api/v1/doctors routes
│   ├── scripts/
│   │   └── seed.js                  # Idempotent seeder for 3 doctors + 1 doctor user
│   ├── .env                         # Local backend secrets (ignored by Git)
│   ├── .env.example                 # Placeholder env template
│   ├── package.json                 # Backend scripts & dependencies
│   └── server.js                    # Express app entry point
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── AppointmentCard.jsx  # Reusable appointment display & cancel card
│   │   │   ├── DoctorCard.jsx       # Reusable doctor card with Book button
│   │   │   ├── Loading.jsx          # Reusable loading spinner component
│   │   │   ├── Navbar.jsx           # Role-aware navigation bar
│   │   │   └── ProtectedRoute.jsx   # Auth & role route guard
│   │   ├── context/
│   │   │   └── AuthContext.jsx      # Global auth state + localStorage persistence
│   │   ├── pages/
│   │   │   ├── BookAppointmentPage.jsx # Booking form with live fee preview
│   │   │   ├── DoctorPanel.jsx      # Lazy-loaded doctor availability & status panel
│   │   │   ├── DoctorsPage.jsx      # Public doctors listing page
│   │   │   ├── LoginPage.jsx        # Login form (route /)
│   │   │   ├── MyAppointmentsPage.jsx # Patient appointments + filters + cancel
│   │   │   └── RegisterPage.jsx     # Patient registration form
│   │   ├── services/
│   │   │   └── api.js               # Native fetch wrapper with Bearer JWT & 401 handling
│   │   ├── App.jsx                  # Routes + React.lazy DoctorPanel + Suspense
│   │   ├── index.css                # Clean medical theme styling
│   │   └── main.jsx                 # BrowserRouter + AuthProvider root mount
│   ├── .env                         # Local VITE_API_URL (ignored by Git)
│   ├── .env.example                 # Placeholder frontend env template
│   ├── index.html                   # HTML shell
│   └── package.json                 # Frontend scripts & dependencies
├── .gitignore                       # Excludes node_modules, .env, dist, build, coverage
├── MODULE_2_SUMMARY.md
├── MODULE_3_SUMMARY.md
├── MODULE_3_FINAL_SUMMARY.md
└── README.md
```

### File-by-File Breakdown

#### Backend Files
1. **`backend/server.js`**
   - **What it does:** Initializes Express, loads `.env`, configures JSON parsing, CORS (`http://localhost:5173`, `5174`), global `requestLogger`, `/health`, `/api/v1/auth`, `/api/v1/doctors`, `/api/v1/appointments`, `notFound`, and `errorHandler`. Connects to MongoDB via `connectDB()` and registers event listeners before `app.listen()`.
   - **Imports:** `express`, `dotenv`, `cors`, `db.js`, `appointmentReminder.js`, `requestLogger.js`, `errorHandler.js`, and the 3 route files.
2. **`backend/config/db.js`**
   - **What it does:** Exports `connectDB()` which connects Mongoose to `process.env.MONGO_URI` and exits (`process.exit(1)`) if connection fails so the server never runs without a database.
3. **`backend/config/cache.js`**
   - **What it does:** Exports a singleton `NodeCache({ stdTTL: 60, checkperiod: 120 })` used by `doctorController.js`.
4. **`backend/models/User.js`**
   - **What it does:** Defines `User` schema (`name`, `email` unique/lowercase, `password` with `select: false`, 10-digit `phone`, `role` enum `patient|doctor|admin`, `timestamps: true`). Used by `authController.js`, `appointmentReminder.js`, `seed.js`.
5. **`backend/models/Doctor.js`**
   - **What it does:** Defines `Doctor` schema (`name`, `specialization`, `consultationFee` 100–5000, `isAvailable`, `userId` ref `User`, `timestamps: true`). Used by `doctorController.js`, `appointmentController.js`, `seed.js`.
6. **`backend/models/Appointment.js`**
   - **What it does:** Defines `Appointment` schema (`appointmentNo` unique, `patientId` ref `User`, `doctorId` ref `Doctor`, `date`, `timeSlot` enum, `visitType` enum `in-person|video`, `fee`, `status` enum, `timestamps: true`) and two compound indexes: `{ doctorId: 1, date: 1, timeSlot: 1 }` and `{ patientId: 1, date: -1 }`.
7. **`backend/middleware/requestLogger.js`**
   - **What it does:** Global middleware using `process.hrtime.bigint()` and `res.on('finish')` to log `[METHOD] [PATH] [STATUS] [RESPONSE-TIME ms]`.
8. **`backend/middleware/authGuard.js`**
   - **What it does:** Reads `Authorization: Bearer <token>`, verifies JWT with `process.env.JWT_SECRET`, sets `req.user = { id, role }`, or returns `401`.
9. **`backend/middleware/authorize.js`**
   - **What it does:** Returns middleware `authorize(...roles)` that checks `req.user.role` and returns `403` if unauthorized.
10. **`backend/middleware/validateAppointment.js`**
    - **What it does:** Validates `POST /api/v1/appointments` before DB queries: checks required fields, `mongoose.Types.ObjectId.isValid(doctorId)`, valid non-past UTC date, allowed `timeSlot`, and valid `visitType`.
11. **`backend/middleware/errorHandler.js`**
    - **What it does:** Exports `notFound` (`404`) and `errorHandler` (maps `ValidationError` → `400`, `11000` → `409`, `CastError` → `400`, unexpected → `500` without stack traces).
12. **`backend/controllers/authController.js`** & **`backend/routes/authRoutes.js`**
    - **What it does:** `register` hashes password with `bcrypt.hash(password, 10)` and forces `role: 'patient'`. `login` selects `+password`, verifies with `bcrypt.compare`, and signs a `1h` JWT `{ id, role }`.
13. **`backend/controllers/doctorController.js`** & **`backend/routes/doctorRoutes.js`**
    - **What it does:** `getDoctors` serves cached `doctors:all` (`X-Cache: HIT`) or queries MongoDB (`X-Cache: MISS`). `toggleDoctorAvailability` (`PATCH /:id`, doctor-only) flips `isAvailable` and deletes `doctors:all` from cache.
14. **`backend/controllers/appointmentController.js`** & **`backend/routes/appointmentRoutes.js`**
    - **What it does:** `bookAppointment` checks doctor existence/availability, normalizes date to UTC midnight, checks slot conflict (`status: { $ne: 'cancelled' }`), computes fee server-side (`80%` for `video`), generates `appointmentNo`, saves to MongoDB, and emits `appointment-booked`. `getMyAppointments` filters by `req.user.id`, sorts newest first, and populates `doctorId`. `cancelAppointment` enforces ownership (`403`) and `booked` status (`400`). `updateAppointmentStatus` enforces strict one-step progression (`booked` → `checked-in` → `in-consultation` → `completed`).
15. **`backend/events/appointmentEvents.js`** & **`backend/listeners/appointmentReminder.js`**
    - **What it does:** Singleton `EventEmitter` + single-registration `appointment-booked` listener using `setImmediate` + 2s `setTimeout` so HTTP `201` returns immediately.
16. **`backend/scripts/seed.js`**
    - **What it does:** Idempotently seeds `doctor@medislot.local` (`role: 'doctor'`) and 3 doctors, linking `Dr. Amit Patel` via `userId`.

#### Frontend Files
1. **`frontend/src/main.jsx`**: Mounts `<App />` inside `<BrowserRouter>` and `<AuthProvider>`.
2. **`frontend/src/App.jsx`**: Defines routes (`/`, `/login`, `/register`, `/doctors`, `/book`, `/book/:doctorId`, `/my-appointments`, `/doctor`) with `React.lazy(() => import('./pages/DoctorPanel'))` and `<Suspense fallback={<div>Loading doctor tools…</div>}>`.
3. **`frontend/src/services/api.js`**: Native `fetch` wrapper reading `VITE_API_URL`, attaching `Authorization: Bearer <token>`, parsing JSON, and dispatching `medislot:unauthorized` on `401`.
4. **`frontend/src/context/AuthContext.jsx`**: Stores `user` & `token` in React state and `localStorage`, restores on refresh, clears invalid JSON, provides `login`, `register`, `logout`, `useAuth()`.
5. **`frontend/src/components/ProtectedRoute.jsx`**: Redirects unauthenticated users to `/` and disallowed roles to `/my-appointments` (or `/doctor` for doctors).
6. **`frontend/src/components/Navbar.jsx`**: Role-based navigation links and logout button.
7. **`frontend/src/components/DoctorCard.jsx`**, **`AppointmentCard.jsx`**, **`Loading.jsx`**: Reusable UI cards and loading indicator.
8. **`frontend/src/pages/*`**: `LoginPage`, `RegisterPage`, `DoctorsPage`, `BookAppointmentPage`, `MyAppointmentsPage`, and lazy-loaded `DoctorPanel`.

---

## Part 2: Complete System Architecture

### Frontend Concepts
- **React & Vite:** React builds declarative UI from components; Vite provides fast ESM dev server (`5173`) and Rollup/Rolldown production bundling with code splitting.
- **React Router (`BrowserRouter`, `Routes`, `Route`, `Navigate`, `useNavigate`, `useParams`):** Enables client-side SPA navigation without full page reloads (`frontend/src/App.jsx`).
- **React Hooks (`useState`, `useEffect`, `useContext`):** `useState` tracks form inputs, loading, errors, and lists; `useEffect` fetches API data on mount (`DoctorsPage.jsx`, `MyAppointmentsPage.jsx`); `useContext` reads `AuthContext`.
- **`AuthContext` & `ProtectedRoute`:** Centralizes auth state so any component knows if the user is logged in and what their role is, while `ProtectedRoute` blocks unauthorized route access.
- **`React.lazy` & `Suspense`:** Defers downloading `DoctorPanel.jsx` until a doctor visits `/doctor`, showing `Loading doctor tools…` while the chunk downloads.
- **Controlled Forms & Fetch API:** Inputs bind `value` and `onChange` to state; `services/api.js` uses native `fetch()` so zero extra HTTP libraries are needed.

### Backend & Database Concepts
- **Node.js & Express.js:** Event-driven JavaScript runtime and web framework handling REST routes, middleware pipelines, and JSON responses.
- **Middleware (`requestLogger`, `authGuard`, `authorize`, `validateAppointment`, `errorHandler`):** Functions executed in sequence during the request-response cycle before/after controllers.
- **JWT (JSON Web Token) & `bcrypt`:** `bcrypt` irreversibly hashes passwords with salt; JWT cryptographically signs `{ id, role }` with `JWT_SECRET` for stateless authentication (`1h` expiry).
- **MongoDB & Mongoose:** Document database (`medislot`) with Mongoose schemas enforcing types, enums, min/max, regex, `ObjectId` references (`ref: 'Doctor'`, `ref: 'User'`), `.populate()`, and compound indexes for fast conflict and history queries.

### Performance & Asynchronous Concepts
- **`node-cache` (HIT, MISS, Invalidation):** Stores `doctors:all` in RAM for 60s. Cache HIT skips MongoDB (`X-Cache: HIT`); `PATCH /api/v1/doctors/:id` deletes the key so stale availability is never served.
- **`EventEmitter`, `setImmediate`, `setTimeout`:** Decouples booking persistence from reminder logging. `setImmediate` schedules the listener after the current I/O phase, and `setTimeout(..., 2000)` simulates a 2-second SMS gateway without blocking the HTTP `201` response.

---

## Part 3: Complete End-to-End Workflows

### A. Patient Registration
1. User fills `name`, `email`, `phone`, `password` in `RegisterPage.jsx`.
2. `handleSubmit` calls `register(formData)` → `POST /api/v1/auth/register`.
3. `authController.register` validates fields, checks duplicate email (`409`), hashes password (`bcrypt.hash(password, 10)`), and creates `User` with hardcoded `role: 'patient'`.
4. Returns `201` with safe user fields (no password); frontend redirects to `/`.

### B. Patient Login
1. User submits `email` and `password` on `LoginPage.jsx` (`/`).
2. `AuthContext.login()` calls `POST /api/v1/auth/login`.
3. `authController.login` queries `User.findOne({ email }).select('+password')`, runs `bcrypt.compare()`, and signs a `1h` JWT `{ id, role }`.
4. Frontend stores `medislot_token` and `medislot_user` in `localStorage` and React state, then redirects `patient` → `/book` (or `doctor` → `/doctor`).

### C. Appointment Booking & Double-Booking Prevention
1. `BookAppointmentPage.jsx` fetches `GET /api/v1/doctors` and shows live fee preview (`80%` for `video`).
2. On submit, `POST /api/v1/appointments` passes `authGuard`, `authorize('patient')`, and `validateAppointment` (ObjectId, non-past UTC date, valid slot/visitType).
3. `bookAppointment` verifies doctor exists and `isAvailable === true`, normalizes `date` to midnight UTC, and checks `Appointment.findOne({ doctorId, date, timeSlot, status: { $ne: 'cancelled' } })`. If found → `409 Conflict`.
4. Server calculates `fee` (`consultationFee` or `Math.round(consultationFee * 0.8)`), generates `MS<timestamp><3digits>`, saves to MongoDB, emits `appointment-booked`, and returns `201` immediately.
5. `appointmentReminder.js` logs `[REMINDER] start ...` via `setImmediate` and `[REMINDER] done ...` 2 seconds later.

### D. Patient Appointment Tracking & Cancellation
1. `MyAppointmentsPage.jsx` calls `GET /api/v1/appointments/my` with `Authorization: Bearer <token>`.
2. Backend filters `{ patientId: req.user.id }`, sorts `{ date: -1, createdAt: -1 }`, and populates `doctorId` (`name`, `specialization`).
3. Frontend filters in-memory by `statusFilter` and `visitTypeFilter`.
4. Clicking `Cancel Appointment` calls `PATCH /api/v1/appointments/:id/cancel` and updates React state immediately without reloading the page.

### E. Doctor Workflow
1. Doctor logs in with `doctor@medislot.local` → redirected to `/doctor` (`DoctorPanel` lazy chunk downloads on demand).
2. `ProtectedRoute` allows only `role === 'doctor'` (patients are redirected to `/my-appointments`, guests to `/`).
3. `DoctorPanel` matches `d.userId === user.id`, toggles `isAvailable` via `PATCH /api/v1/doctors/:id` (invalidating `node-cache`), and updates appointment status strictly one stage forward via `PATCH /api/v1/appointments/:id/status`.
