# MediSlot — Examination Task-Wise Explanation (Part 4)

## Task 1: React Frontend & Routing
- **What the question demands:** Build a React + Vite SPA with `/` (Login), `/book` (protected booking), `/my-appointments` (protected tracking), `/doctor` (lazy-loaded doctor-only panel), `AuthContext`, `ProtectedRoute`, reusable `AppointmentCard`, and clean forms.
- **Why it exists:** Demonstrates component architecture, client-side routing, role-based UI protection, and controlled form state.
- **How we implemented it:**
  - `frontend/src/context/AuthContext.jsx` manages `user`, `token`, `login()`, `register()`, `logout()` with `localStorage` persistence.
  - `frontend/src/components/ProtectedRoute.jsx` redirects unauthenticated users to `/` and non-doctors attempting `/doctor` to `/my-appointments`.
  - `frontend/src/components/AppointmentCard.jsx` renders `appointmentNo`, doctor name/specialization, date, slot, visitType, fee, status badge, and conditional Cancel button.
  - `frontend/src/App.jsx` configures all routes and lazy-loads `DoctorPanel`.
- **How to demonstrate:** Open `http://localhost:5173/`, register/login as a patient, visit `/book`, try visiting `/doctor` as a patient (redirects to `/my-appointments`), then log out and log in as doctor to open `/doctor`.
- **Likely viva Q&A:**
  - *Q: Why use `AuthContext` instead of prop drilling?* A: Multiple components (`Navbar`, `ProtectedRoute`, `DoctorPanel`, `LoginPage`) need auth state; Context avoids passing props through every intermediate component.

## Task 2: API Consumption & Performance (Lazy Loading)
- **What the question demands:** Consume backend REST APIs using `fetch`, handle loading/error states, support status & visit-type filters, cancel without full reload, and lazy-load `DoctorPanel` with `Suspense` fallback `Loading doctor tools…`.
- **Why it exists:** Tests asynchronous React state management (`useEffect`), UX resilience, and bundle optimization via code splitting.
- **How we implemented it:**
  - `frontend/src/services/api.js` centralizes `fetch` calls, attaches `Bearer` JWT, parses JSON errors, and clears stale tokens on `401`.
  - `frontend/src/pages/MyAppointmentsPage.jsx` fetches on mount, filters by `status` and `visitType`, and updates state in-place on cancel.
  - `frontend/src/App.jsx` uses `React.lazy(() => import('./pages/DoctorPanel'))` and `<Suspense fallback={...}>Loading doctor tools…</Suspense>`.
  - Measured `npm run build`: Main bundle dropped from `280.99 kB` (before) to `278.66 kB` + separate `DoctorPanel` chunk `4.29 kB`.
- **How to demonstrate:** Run `npm run build` in `frontend/` to show the separate `DoctorPanel-*.js` chunk, and open DevTools Network tab (Slow 3G) to show it only downloads when navigating to `/doctor`.

## Task 3: Express REST API & Authentication
- **What the question demands:** Build 8 REST endpoints, global `requestLogger`, `authGuard`, `authorize(...roles)`, `validateAppointment`, `errorHandler`, `bcrypt` hashing, and `1h` JWTs.
- **Why it exists:** Tests secure backend API design, middleware pipelines, and stateless authentication.
- **How we implemented it:**
  - `backend/server.js` mounts `requestLogger`, `/health`, `/api/v1/auth`, `/api/v1/doctors`, `/api/v1/appointments`, `notFound`, and `errorHandler`.
  - `authController.js` forces `role: 'patient'` on `/register`, hashes with `bcrypt` (10 rounds), and signs `{ id, role }` JWT (`1h`) on `/login`.
  - `authGuard.js` & `authorize.js` enforce `401` (missing/invalid token) and `403` (wrong role).
- **How to demonstrate:** Show `POST /api/v1/auth/register` (`201`), `POST /api/v1/auth/login` (`200` + JWT), unauthenticated `GET /api/v1/appointments/my` (`401`), and backend terminal `[METHOD] [PATH] [STATUS] [TIME ms]` logs.

## Task 4: MongoDB & Mongoose Business Rules
- **What the question demands:** Implement `User`, `Doctor`, and `Appointment` models with validation, compound indexes, `populate()`, server-side fee calculation (`80%` video), UTC midnight date normalization, slot conflict (`409`), cancellation freeing slots, and strict status progression.
- **Why it exists:** Ensures data integrity and prevents client-side tampering (like fake fees or double-booked slots).
- **How we implemented it:**
  - `backend/models/Appointment.js` declares `{ doctorId: 1, date: 1, timeSlot: 1 }` and `{ patientId: 1, date: -1 }`.
  - `backend/controllers/appointmentController.js` normalizes dates to UTC midnight, checks `{ status: { $ne: 'cancelled' } }` before booking, computes `fee` server-side, and uses `NEXT_STATUS` map for `booked` → `checked-in` → `in-consultation` → `completed`.
- **How to demonstrate:** Book a video appointment (`fee: 640` for `800` doctor), try booking the same slot (`409`), cancel it (`200`), rebook it (`201`), and test valid vs skipped status transition (`200` vs `400`).

## Task 5: Caching (`node-cache`) & Asynchronous `EventEmitter`
- **What the question demands:** Cache `GET /api/v1/doctors` (`60s` TTL) with `X-Cache: HIT/MISS` headers, invalidate on `PATCH /api/v1/doctors/:id`, emit `appointment-booked` on booking, and run a non-blocking 2-second reminder listener.
- **Why it exists:** Demonstrates backend performance optimization, cache invalidation consistency, and non-blocking event-driven architecture.
- **How we implemented it:**
  - `backend/config/cache.js` (`stdTTL: 60`, `checkperiod: 120`), `doctorController.js` (`doctors:all` + `cache.del()`).
  - Measured client-side timings: Average MISS `12.68 ms` vs Average HIT `7.90 ms`.
  - `backend/events/appointmentEvents.js` & `backend/listeners/appointmentReminder.js` use `setImmediate` + 2s `setTimeout`, logging `[POST] ... [201]`, `[REMINDER] start`, and `[REMINDER] done`.
- **How to demonstrate:** Send `GET /api/v1/doctors` twice (inspect `X-Cache: MISS` then `HIT`), toggle availability (`PATCH`), send `GET` again (`MISS`), and book an appointment while watching the backend console.
