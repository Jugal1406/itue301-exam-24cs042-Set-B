# MediSlot — Clinic Appointment Booking System

MediSlot is a full-stack MERN clinic appointment booking system designed to streamline patient appointment scheduling, doctor availability management, and clinic workflows.

## Technologies Used

- **Frontend:** React, Vite, React Router DOM, Native Fetch API
- **Backend:** Node.js, Express.js, Mongoose, JWT (`jsonwebtoken`), `bcrypt`, `node-cache`, Node.js `EventEmitter`, `dotenv`, `cors`
- **Database:** MongoDB (Local Community Server)

## Project Structure

```
medislot/
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── context/
│   │   ├── services/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env
│   └── package.json
├── backend/
│   ├── config/
│   ├── models/
│   ├── routes/
│   ├── middleware/
│   ├── events/
│   ├── listeners/
│   ├── server.js
│   ├── package.json
│   ├── .env
│   └── .env.example
├── .gitignore
└── README.md
```

## Installation

### 1. Frontend Setup

```bash
cd frontend
npm install
```

### 2. Backend Setup

```bash
cd backend
npm install
```

## Running the Application

### Start Backend Server (Development)

```bash
cd backend
npm run dev
```

Or in production mode:

```bash
cd backend
npm start
```

The backend API runs at `http://localhost:5000` with health check at `http://localhost:5000/health`.

### Start Frontend Development Server

```bash
cd frontend
npm run dev
```

The frontend runs on Vite's development server (default `http://localhost:5173`).

## Local MongoDB Setup (Windows)

1. Install **MongoDB Community Server** and **MongoDB Shell (`mongosh`)**.
2. Ensure the `MongoDB` Windows service is running:
   ```powershell
   Get-Service *Mongo*
   Start-Service MongoDB
   ```
3. Verify MongoDB is listening on port `27017`:
   ```powershell
   Test-NetConnection localhost -Port 27017
   ```
4. Connect using `mongosh`:
   ```powershell
   mongosh
   ```

## Environment Variables

### Backend (`backend/.env`)

| Variable | Description | Default / Example |
| --- | --- | --- |
| `PORT` | Port on which the Express server listens | `5000` |
| `MONGO_URI` | MongoDB connection string | `mongodb://127.0.0.1:27017/medislot` |
| `JWT_SECRET` | Secret key used to sign and verify JWT tokens | `medislot_exam_secret_change_this_value` |

### Frontend (`frontend/.env`)

| Variable | Description | Default / Example |
| --- | --- | --- |
| `VITE_API_URL` | Base URL for backend API requests | `http://localhost:5000/api/v1` |
