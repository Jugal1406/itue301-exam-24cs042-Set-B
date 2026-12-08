# MediSlot — Complete Bug Audit Report (Part 5)

## Audit Scope & Procedure
1. Inspected all frontend (`src/services/`, `src/context/`, `src/components/`, `src/pages/`, `App.jsx`, `main.jsx`) and backend (`server.js`, `config/`, `models/`, `middleware/`, `controllers/`, `routes/`, `events/`, `listeners/`, `scripts/seed.js`) source files.
2. Ran `oxlint` (`npm run lint`) and Vite production build (`npm run build`) in `D:\MediSlot\frontend`.
3. Verified MongoDB connection (`127.0.0.1/medislot`), `npm run seed`, cache `MISS`/`HIT` + invalidation, booking conflict (`409`), and asynchronous `appointment-booked` reminder logs on `http://localhost:5000`.
4. Verified `.gitignore` exclusion of `backend/.env` and `frontend/.env` via `git check-ignore`.

---

## Confirmed Bugs Found & Fixed

| Bug | Severity | File | Explanation | Fix | Verification |
| --- | --- | --- | --- | --- | --- |
| Route mismatch with exam spec (`/`, `/book`, `/doctor`) | High | `frontend/src/App.jsx`, `Navbar.jsx`, `ProtectedRoute.jsx`, `LoginPage.jsx`, `RegisterPage.jsx` | `/` redirected to `/doctors` instead of `LoginPage`; `/doctor-panel` was used instead of `/doctor`; `/book` required `:doctorId`; non-doctors redirected to `/doctors` instead of `/my-appointments`; Suspense fallback text did not match `Loading doctor tools…`. | Aligned routes to `/`, `/book`, `/my-appointments`, `/doctor`; updated redirects and `Suspense` fallback to `Loading doctor tools…`. | Verified via `npm run build` (separate `DoctorPanel` chunk) and HTTP `200` on Vite dev server. |
| Fragile name-based Doctor-to-User mapping | Medium | `backend/models/Doctor.js`, `backend/controllers/doctorController.js`, `backend/scripts/seed.js`, `frontend/src/pages/DoctorPanel.jsx` | `DoctorPanel` matched logged-in doctor by `d.name.toLowerCase() === user.name.toLowerCase()`, which breaks if names differ or duplicate. | Added `userId` (`ObjectId` ref `User`) to `Doctor` schema, linked `Dr. Amit Patel` in `seed.js`, and matched via `d.userId === user.id`. | Verified `npm run seed` linked `userId` and API returned `Doctor.userId === DoctorUser.id` (`Match=True`). |
| Missing status & visit-type filters on `MyAppointmentsPage` | Medium | `frontend/src/pages/MyAppointmentsPage.jsx`, `frontend/src/index.css` | `MyAppointmentsPage` lacked status and visit-type filter controls, and `handleCancel` re-fetched all appointments instead of updating state directly. | Added `statusFilter` and `visitTypeFilter` dropdowns and updated `appointments` state in-place on cancel. | Verified via `npm run build` and `oxlint` (0 errors). |
| Reminder event naming & 2s async simulation | Low | `backend/controllers/appointmentController.js`, `backend/listeners/appointmentReminder.js` | Event was named `appointmentBooked` instead of `appointment-booked` and lacked `[REMINDER] start` / `[REMINDER] done` 2s async sequence. | Standardized to `appointment-booked` with `setImmediate` + 2s `setTimeout` logging `[REMINDER] start` and `[REMINDER] done`. | Verified in backend console: `[POST] ... [201] [6.33 ms]` → `[REMINDER] start` → `[REMINDER] done` (~2s later). |
| `/book` could pre-select an unavailable first doctor | Low | `frontend/src/pages/BookAppointmentPage.jsx` | When visiting `/book` without `:doctorId`, `setSelectedDoctorId(list[0]._id)` would select `list[0]` even if `isAvailable === false`. | Changed to `list.find((d) => d.isAvailable) || list[0]`. | Verified via `npm run build` (0 errors). |
| Missing `frontend/.env.example` template | Low | `frontend/.env.example` | `backend/.env.example` existed, but `frontend/.env.example` was missing for GitHub submission. | Created `frontend/.env.example` with `VITE_API_URL=http://localhost:5000/api/v1`. | File created and verified. |

---

## Area-by-Area Audit Notes (No Additional Bugs Found)

- **Backend Auth, Middleware & Security:** No issue found during inspection (`bcrypt` 10 rounds, `password` `select: false`, `role` forced to `'patient'` on register, `authGuard` `401`, `authorize` `403`, `validateAppointment` pre-DB checks, `errorHandler` without stack traces).
- **Database & Indexes:** No issue found during inspection (`User`, `Doctor`, `Appointment` schemas, UTC midnight normalization, `{ doctorId: 1, date: 1, timeSlot: 1 }` and `{ patientId: 1, date: -1 }` indexes).
- **Caching:** No issue found during inspection (`stdTTL: 60`, `X-Cache: HIT/MISS` verified, `PATCH /doctors/:id` invalidates cache).
- **Linting (`oxlint`):** 0 errors; 5 non-blocking React Compiler style warnings (`only-export-components` in `AuthContext.jsx`, `set-state-in-effect` in `DoctorsPage.jsx`, `MyAppointmentsPage.jsx`, `DoctorPanel.jsx`, `purity` on `new Date()` in `BookAppointmentPage.jsx`).

---

## Remaining Limitations
1. **In-Memory Cache & EventEmitter:** Single-process `node-cache` and `EventEmitter` are not shared across multiple backend instances (documented in `README.md` Section 14 with Redis/RabbitMQ/DB-index solutions).
2. **Manual Browser Walkthrough:** DevTools Slow 3G network throttling screenshots and interactive UI form clicks should be performed manually in Chrome for exam submission.
