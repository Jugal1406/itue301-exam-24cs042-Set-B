# MediSlot — Viva Preparation (42 Questions & Answers)

### React & Frontend
1. **What is React and why use Vite instead of Create React App?**
   React is a component-based UI library. Vite uses native ES modules in development for instant HMR and fast Rollup/Rolldown production bundling.
2. **Why did we use `useState` in forms?**
   To create controlled components where React state holds each input's value, enabling instant validation, live fee calculation, and submit-button disabling.
3. **Why did we use `useEffect` in `DoctorsPage.jsx` and `MyAppointmentsPage.jsx`?**
   To synchronize with an external system (our REST API) after the component mounts without blocking initial rendering.
4. **Why did we use `useContext` (`AuthContext`)?**
   To share `user`, `token`, `login`, `register`, and `logout` across `Navbar`, `ProtectedRoute`, and pages without prop drilling.
5. **How does `AuthContext` survive page refreshes?**
   It reads `medislot_token` and `medislot_user` from `localStorage` during state initialization (`readStoredAuth()`) and clears corrupted JSON automatically.
6. **Why do we never store the password in `localStorage` or `AuthContext`?**
   Passwords are sensitive credentials; only the signed JWT and non-sensitive user metadata (`id`, `name`, `email`, `phone`, `role`) are needed for authenticated requests.
7. **How does `ProtectedRoute.jsx` work?**
   It checks `isAuthenticated` (redirects to `/` if false) and `allowedRoles` (redirects non-doctors from `/doctor` to `/my-appointments`).
8. **Why is `DoctorPanel` lazy-loaded with `React.lazy` and `Suspense`?**
   Patients never visit `/doctor`. Lazy loading splits `DoctorPanel` into its own `4.29 kB` chunk so patients download less JavaScript on initial load.
9. **What does `<Suspense fallback={...}>` do?**
   It renders `Loading doctor tools…` while the browser downloads and parses the lazy `DoctorPanel` JS chunk.
10. **How did you verify lazy loading worked?**
    Running `npm run build` emitted `DoctorPanel-Ckg5ekrG.js` (`4.29 kB`) separately from `index-ab6M8npX.js` (`278.66 kB`), whereas eager import produced a single `280.99 kB` main bundle.
11. **Why use native `fetch` instead of Axios?**
    `fetch` is built into modern browsers, requires zero extra bundle dependencies, and is wrapped cleanly in `frontend/src/services/api.js`.
12. **How does `MyAppointmentsPage` update the UI on cancel without a full page reload?**
    `handleCancel` updates React `appointments` state via `.map()`, changing the cancelled item's `status` to `'cancelled'` immediately.

### Express, Middleware & Security
13. **What is Express middleware?**
    Functions with `(req, res, next)` that inspect, transform, log, authenticate, or validate requests before they reach route controllers.
14. **How does `requestLogger.js` capture accurate status codes and response times?**
    It records `process.hrtime.bigint()` at request start and listens to `res.on('finish')` to log the final `res.statusCode` and elapsed milliseconds.
15. **Why is `JWT` sent in the `Authorization: Bearer <token>` header?**
    It follows the HTTP Bearer authentication standard, keeping tokens out of URLs/query strings and enabling stateless verification on every request.
16. **What is inside our JWT payload and how long is it valid?**
    `{ id, role }`, signed with `process.env.JWT_SECRET` and `expiresIn: '1h'`.
17. **What is the difference between `authGuard` (`401`) and `authorize` (`403`)?**
    `401 Unauthorized` means missing/invalid/expired authentication; `403 Forbidden` means the user is authenticated but lacks the required role.
18. **Why do we hash passwords with `bcrypt` instead of encrypting or storing plain text?**
    `bcrypt` is a one-way salted adaptive hash; even if the database is leaked, original passwords cannot be decrypted.
19. **Why does `POST /api/v1/auth/register` ignore any `role` sent by the client?**
    To prevent privilege escalation (e.g., a user registering themselves as `doctor` or `admin`). The server hardcodes `role: 'patient'`.
20. **Why is `validateAppointment.js` placed before the controller?**
    To fail fast with HTTP `400` on invalid ObjectIds, past dates, or bad slots before wasting a MongoDB query.
21. **How does `errorHandler.js` handle Mongoose errors?**
    It maps `ValidationError` → `400` (with message list), duplicate key `11000` → `409`, `CastError` → `400`, and unexpected errors → `500` without leaking stack traces.
22. **Why must `notFound` and `errorHandler` be registered last in `server.js`?**
    Express executes middleware in order; registering them last ensures they only catch unmatched routes or errors forwarded via `next(err)`.

### MongoDB & Mongoose
23. **What is the difference between a Schema, Model, Document, and Collection?**
    A Schema defines structure/validation; a Model is the constructor compiled from a Schema; a Document is one record; a Collection holds documents in MongoDB.
24. **Why does `User.password` have `select: false`?**
    So `User.find()` or `findById()` never accidentally returns password hashes; login explicitly opts in with `.select('+password')`.
25. **Why does `Appointment` use `ObjectId` references and `.populate()`?**
    `patientId` and `doctorId` store `ObjectId` references to avoid duplicating doctor/user data; `.populate('doctorId', 'name specialization')` joins those fields on read.
26. **Why are compound indexes `{ doctorId: 1, date: 1, timeSlot: 1 }` and `{ patientId: 1, date: -1 }` declared?**
    The first speeds up slot conflict checks; the second speeds up fetching a patient's appointments sorted newest-first.
27. **Why is appointment `date` normalized to midnight UTC?**
    So `"2026-12-10"` always maps to `2026-12-10T00:00:00.000Z`, ensuring exact equality when checking slot conflicts across timezones.
28. **Why is `fee` calculated on the backend instead of trusting the frontend?**
    Frontend values can be tampered with in DevTools; the server computes `consultationFee` (in-person) or `Math.round(consultationFee * 0.8)` (video) authoritatively.
29. **Why does the conflict query exclude `status: 'cancelled'`?**
    Because cancelling an appointment must free that doctor's date/time slot so another patient can book it.
30. **How is appointment status progression enforced?**
    Using a strict `NEXT_STATUS` map (`booked` → `checked-in` → `in-consultation` → `completed`); skipping or reversing returns `400`.
31. **How is the logged-in doctor User mapped to a Doctor document?**
    `Doctor.userId` references `User._id`, seeded by `seed.js` and matched in `DoctorPanel.jsx` via `d.userId === user.id`.

### Caching, Events & Scaling
32. **What is `node-cache` and what TTL did we use?**
    An in-memory Node.js key-value cache; we set `stdTTL: 60` seconds and `checkperiod: 120` seconds for key `doctors:all`.
33. **Why are `X-Cache: HIT` responses faster than `MISS`?**
    A `HIT` reads from Node.js RAM (`7.90 ms` avg) instead of querying MongoDB over TCP (`12.68 ms` avg).
34. **Why do we invalidate `doctors:all` inside `PATCH /api/v1/doctors/:id`?**
    Otherwise patients would see stale `isAvailable` status for up to 60 seconds after a doctor toggles availability.
35. **Why do we NOT cache `/appointments/my` or user profiles?**
    They contain private, user-specific, frequently mutating data where stale reads or cross-user leaks would be a security/correctness risk.
36. **What is `EventEmitter` and why use it for appointment reminders?**
    A Node.js publish/subscribe pattern (`events` module) that decouples saving an appointment from sending reminders.
37. **Why does `appointmentReminder.js` use `setImmediate` and `setTimeout`?**
    `setImmediate` defers execution until after the current I/O phase, and `setTimeout(..., 2000)` simulates async SMS delivery so HTTP `201` returns in ~6 ms without waiting 2 seconds.
38. **Why do we guard `registerAppointmentListeners()` with `isRegistered`?**
    To ensure the `appointment-booked` listener is attached only once, preventing duplicate reminders per booking.
39. **What Richardson Maturity Model level is MediSlot and why?**
    Level 2: it uses resource URIs, proper HTTP methods (`GET`, `POST`, `PATCH`), and semantic status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`), without Level 3 HATEOAS links.
40. **Why does `node-cache` break with 3 backend instances behind a load balancer?**
    Each instance has separate RAM, so invalidating `doctors:all` on Instance A leaves stale data on Instances B and C. Solution: shared **Redis** cache.
41. **Why does in-process `EventEmitter` fail across 3 instances?**
    Events stay inside one Node process and are lost if it crashes. Solution: **RabbitMQ**, **Kafka**, or **Redis Streams**.
42. **How do you prevent double-booking race conditions across multiple instances?**
    Use a MongoDB partial unique index on `{ doctorId: 1, date: 1, timeSlot: 1 }` with `partialFilterExpression: { status: { $ne: 'cancelled' } }` (or DB transactions).
