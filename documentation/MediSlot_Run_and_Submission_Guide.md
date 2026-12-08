# MediSlot — Windows Run & Exam Submission Guide (Parts 6 & 7)

## Part 6: How to Run the Project on Windows (`D:\MediSlot`)

### Step 1: Prerequisites
Verify installed tools in PowerShell:
```powershell
node -v       # Expected: v24.x
npm -v        # Expected: 11.x
git --version # Expected: git version 2.x
mongosh --version
```

### Step 2: Start Local MongoDB
Check and start the Windows MongoDB service:
```powershell
Get-Service *Mongo*
Start-Service MongoDB
Test-NetConnection localhost -Port 27017
```
Target connection URI: `mongodb://127.0.0.1:27017/medislot`.

### Step 3: Configure Environment Variables
Never commit `.env` files. If missing, copy from `.env.example`:
- **Backend (`D:\MediSlot\backend\.env`):**
  ```env
  PORT=5000
  MONGO_URI=mongodb://127.0.0.1:27017/medislot
  JWT_SECRET=<your_local_random_secret>
  ```
- **Frontend (`D:\MediSlot\frontend\.env`):**
  ```env
  VITE_API_URL=http://localhost:5000/api/v1
  ```

### Step 4: Seed the Database
`backend/scripts/seed.js` is idempotent (safe to re-run without duplicating doctors or accounts):
```powershell
cd D:\MediSlot\backend
npm run seed
```
This seeds 3 doctors (`Dr. Amit Patel`, `Dr. Neha Shah`, `Dr. Rahul Mehta`) and 1 development-only doctor account (printed in the terminal output when seeded).

### Step 5: Start the Backend
```powershell
cd D:\MediSlot\backend
npm run dev
```
Successful startup logs:
```text
MongoDB connected: 127.0.0.1/medislot
MediSlot server running at http://localhost:5000
```

### Step 6: Start the Frontend (Separate Terminal)
```powershell
cd D:\MediSlot\frontend
npm run dev
```
Expected URL: `http://localhost:5173`.

### Step 7: Walk Through the Web Application
1. Open `http://localhost:5173/` (Public Landing Page).
2. Click **I'm a Patient** (`/patient/login`), click **Create a patient account** (`/patient/register`) to register, and then sign in.
3. Browse `/doctors`, click **Book Appointment** (`/book`), choose a doctor, future date, slot (`09:00`–`12:30`), and visit type (`in-person` or `video`), and click **Confirm Booking**.
4. On `/my-appointments`, test **Status** and **Visit Type** filters, verify the `VIDEO` tag on video consultations, and click **Cancel Appointment** on a `booked` slot.
5. Log out, click **I'm a Doctor** (`/doctor/login`), sign in with the seeded development-only doctor account (printed by `npm run seed`), and verify `/doctor` loads the lazy-loaded **Doctor Panel** with live overview counts, availability toggle, and status progression buttons.

### Step 8: Troubleshooting
- **MongoDB connection failure:** Run `Start-Service MongoDB` (in an elevated PowerShell if needed) and verify `Test-NetConnection localhost -Port 27017`.
- **Port 5000 or 5173 already in use:** Find and stop the process:
  ```powershell
  Get-NetTCPConnection -LocalPort 5000 | Select-Object OwningProcess
  Stop-Process -Id <PID> -Force
  ```
- **Missing dependencies:** Run `npm install` inside `backend/` or `frontend/`.
- **Missing `.env`:** Copy `.env.example` to `.env` and fill in `PORT`, `MONGO_URI`, `JWT_SECRET`, and `VITE_API_URL`.
- **CORS errors:** Confirm `backend/server.js` allows `http://localhost:5173` and `VITE_API_URL` points to `http://localhost:5000/api/v1`.
- **Invalid/expired JWT (`401`):** Log out and log back in; tokens expire after `1h`.
- **Database is empty:** Run `cd D:\MediSlot\backend; npm run seed`.
- **Vite build errors:** Run `cd D:\MediSlot\frontend; npm run build` and check for missing imports or syntax errors.

---

## Part 7: Exam Submission Guide

### A. GitHub Repository
1. Create a **public** GitHub repository named: `itue301-exam-[roll-number]-[batch]`
2. Verify `.gitignore` excludes `.env` and `node_modules/` while `.env.example` is tracked:
   ```powershell
   cd D:\MediSlot
   git check-ignore -v backend/.env frontend/.env
   git status
   ```
3. Stage, commit, and push (using your actual roll number and batch):
   ```powershell
   git remote set-url origin https://github.com/<your-username>/itue301-exam-<roll-number>-<batch>.git
   git add .
   git commit -m "Complete MediSlot Module 1-3 implementation and documentation"
   git push -u origin main
   ```
4. Open the GitHub URL in an incognito window to verify it is **public** and `.env` files are **not** present.

### B. README Checklist
Verify `README.md` includes: setup/run instructions, API table, architecture, 6-request cache measurement table, lazy-loading before/after table, Richardson Maturity Model Level 2 justification, and 3-instance scaling discussion.

### C. PDF Report (`[RollNo]_SetB_Report.pdf`)
Include:
- Student details (Name, Roll No, Batch, Course `ITUE301`)
- Architecture & API summary
- Screenshots: `npm run build` chunk output, DevTools Slow 3G Network tab (before & after `/doctor`), Postman `X-Cache: MISS` & `HIT` headers, backend terminal showing `[POST] ... [201]` before `[REMINDER] start`/`done`, and UI screens (`/`, `/book`, `/my-appointments`, `/doctor`).
- Export to PDF (`[RollNo]_SetB_Report.pdf`) and verify all pages and screenshots are legible.

### D. Final Commit SHA
```powershell
git rev-parse HEAD
```
(Also visible on your GitHub repository's main page above the file list.)

### E. Google Form Submission
Submit: Public GitHub repository URL, Final Commit SHA, `[RollNo]_SetB_Report.pdf`, and any faculty-required fields.

### F. Exam-Day Final Checklist
- [ ] MongoDB service running (`27017`) and seeded (`npm run seed`)
- [ ] Backend running (`http://localhost:5000/health` returns `200`)
- [ ] Frontend running (`http://localhost:5173/`) and `npm run build` succeeds
- [ ] All screenshots captured and embedded in `[RollNo]_SetB_Report.pdf`
- [ ] `.env` files excluded from Git; `.env.example` committed
- [ ] Public GitHub repo pushed and final commit SHA recorded
