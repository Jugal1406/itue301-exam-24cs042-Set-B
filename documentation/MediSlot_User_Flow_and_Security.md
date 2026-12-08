# MediSlot — User Journey Redesign & Security Architecture

## 1. Public Landing Page (`/`)
- Implemented in `frontend/src/pages/LandingPage.jsx`.
- Features a responsive navigation bar (`Home`, `About`, `Features`, `Contact`, `Patient Login`, `Doctor Login`), hero banner (`"Your Health, Your Time, One Simple Booking."`), two distinct portal cards (**I'm a Patient** → `/patient/login` and **I'm a Doctor** → `/doctor/login`), four core feature highlights, clinic contact section, and appointment-system disclaimer footer.
- No doctor passwords or hardcoded credentials are exposed on the landing page.

## 2. Patient Authentication Flow
- **Routes:** `/patient/login` (`PatientLoginPage.jsx`) and `/patient/register` (`PatientRegisterPage.jsx`) (with `/login` and `/register` redirecting cleanly).
- **Registration:** Captures `name`, `email`, `phone` (10 digits), `password`, and `confirmPassword` (validated client-side before calling `POST /api/v1/auth/register`). The backend ignores any client-supplied role and always creates `role: "patient"`.
- **Login:** Calls `POST /api/v1/auth/login`, verifies `loggedInUser.role === 'patient'`, stores JWT + safe user in `AuthContext`/`localStorage`, and redirects to `/doctors`. If a doctor attempts login on `/patient/login`, the session is immediately cleared and an error directs them to `/doctor/login`.

## 3. Doctor Authentication Flow
- **Route:** `/doctor/login` (`DoctorLoginPage.jsx`).
- **No Public Doctor Registration:** There is no public doctor sign-up UI or endpoint; doctor accounts are seeded directly in MongoDB via `backend/scripts/seed.js`.
- **Login:** Calls `POST /api/v1/auth/login`, verifies `loggedInUser.role === 'doctor'`, updates `AuthContext`, and redirects to `/doctor`. If a patient attempts login on `/doctor/login`, access is rejected with a message directing them to `/patient/login`.

## 4. Patient Workflow
- **Doctor Discovery (`/doctors`):** Lists doctors with name, specialization, consultation fee, availability badge, and **Book Appointment** button (disabled for unavailable doctors).
- **Booking (`/book` & `/book/:doctorId`):** Protected for `patient` role. Supports doctor, date, slot (`09:00`–`12:30`), and visit type (`in-person` / `video`) selection with live fee preview (`80%` rounded for `video`). Server computes final fee, checks slot conflicts (`409`), saves, and emits `appointment-booked`.
- **My Appointments (`/my-appointments`):** Protected for `patient` role. Renders `AppointmentCard` with `VIDEO` tag badge for video visits, status badges, status & visit-type filters, and in-place state update on cancellation (`PATCH /api/v1/appointments/:id/cancel`).

## 5. Doctor Workflow (`/doctor`)
- Lazy-loaded via `React.lazy(() => import('./pages/DoctorPanel'))` with `Suspense` fallback `Loading doctor tools…`.
- **Header & Overview:** Displays doctor name, specialization, availability badge, logout button, and real-time summary counts (Manageable, Booked, Checked-in, In Consultation, Completed) derived from `GET /api/v1/appointments/doctor`.
- **Availability Control:** Calls `PATCH /api/v1/doctors/:id` on the doctor's own `Doctor` record (`Doctor.userId === req.user.id`), invalidating `node-cache`.
- **Appointment Status Management:** Calls `PATCH /api/v1/appointments/:id/status` with one-click next-stage buttons (`Check In` → `Start Consultation` → `Mark Completed`).
- **Endpoint Addition Note:** Added `GET /api/v1/appointments/doctor` (`authGuard`, `authorize('doctor')`) to `backend/routes/appointmentRoutes.js` so `DoctorPanel` displays real assigned appointments without hardcoding counts; it filters strictly by `Doctor.findOne({ userId: req.user.id })`.

## 6. Authentication, Authorization & Security Measures
- **Password Hashing:** `bcrypt.hash(password, 10)` on registration/seeding; `User.password` has `select: false` and is never returned in API responses.
- **JWT Verification:** `1h` tokens (`{ id, role }`) signed with `process.env.JWT_SECRET` and verified by `authGuard` on every protected route.
- **Role & Ownership Enforcement (Backend Security Boundary):**
  - `authorize(...roles)` enforces `403` for disallowed roles.
  - `PATCH /api/v1/doctors/:id` verifies `doctor.userId.toString() === req.user.id` (`403` otherwise).
  - `PATCH /api/v1/appointments/:id/status` verifies `appointment.doctorId.toString() === doctor._id.toString()` (`403` otherwise).
  - `PATCH /api/v1/appointments/:id/cancel` verifies `appointment.patientId.toString() === req.user.id` (`403` otherwise).
- **Token Storage & XSS Note:** `AuthContext` currently persists JWTs in `localStorage` for SPA simplicity in the exam environment. Because `localStorage` is readable by injected JavaScript (XSS), a production deployment should migrate to **HttpOnly, Secure, SameSite cookies** issued by the backend.

## 7. Role-Based Redirects (`ProtectedRoute.jsx`)
- Unauthenticated user on `/book` or `/my-appointments` → redirected to `/patient/login`.
- Unauthenticated user on `/doctor` → redirected to `/doctor/login`.
- Authenticated `patient` on `/doctor` → redirected to `/my-appointments`.
- Authenticated `doctor` on `/book` or `/my-appointments` → redirected to `/doctor`.

## 8. API Request Flow
1. Component calls helper in `frontend/src/services/api.js`.
2. `api.js` attaches `Authorization: Bearer <token>` from `localStorage` and sends JSON via `fetch` to `VITE_API_URL`.
3. Express runs `requestLogger` → route `authGuard` → `authorize` → controller (e.g., `validateAppointment` → Mongoose) → `errorHandler` if an error occurs.
4. On `401`, `api.js` clears stale tokens and dispatches `medislot:unauthorized` so `AuthContext` resets state cleanly.
