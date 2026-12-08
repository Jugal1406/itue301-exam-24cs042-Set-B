import React, { Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import BookAppointmentPage from './pages/BookAppointmentPage';
import DoctorLoginPage from './pages/DoctorLoginPage';
import DoctorsPage from './pages/DoctorsPage';
import LandingPage from './pages/LandingPage';
import MyAppointmentsPage from './pages/MyAppointmentsPage';
import PatientLoginPage from './pages/PatientLoginPage';
import PatientRegisterPage from './pages/PatientRegisterPage';

const DoctorPanel = React.lazy(() => import('./pages/DoctorPanel'));

function App() {
  return (
    <div className="app-shell">
      <Navbar />
      <main className="main-container">
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/patient/login" element={<PatientLoginPage />} />
          <Route path="/patient/register" element={<PatientRegisterPage />} />
          <Route path="/doctor/login" element={<DoctorLoginPage />} />
          <Route path="/login" element={<Navigate to="/patient/login" replace />} />
          <Route path="/register" element={<Navigate to="/patient/register" replace />} />
          <Route path="/doctors" element={<DoctorsPage />} />
          <Route
            path="/book"
            element={
              <ProtectedRoute allowedRoles={['patient']}>
                <BookAppointmentPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/book/:doctorId"
            element={
              <ProtectedRoute allowedRoles={['patient']}>
                <BookAppointmentPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/my-appointments"
            element={
              <ProtectedRoute allowedRoles={['patient']}>
                <MyAppointmentsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/doctor"
            element={
              <ProtectedRoute allowedRoles={['doctor']}>
                <Suspense
                  fallback={
                    <div className="loading-box" role="status">
                      Loading doctor tools…
                    </div>
                  }
                >
                  <DoctorPanel />
                </Suspense>
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;
