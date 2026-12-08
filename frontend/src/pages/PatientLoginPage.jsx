import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function PatientLoginPage() {
  const { login, logout } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isDoctorAttempt, setIsDoctorAttempt] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    setError('');
    setIsDoctorAttempt(false);
    setIsSubmitting(true);

    try {
      const loggedInUser = await login({ email, password });
      if (loggedInUser.role !== 'patient') {
        logout();
        setIsDoctorAttempt(true);
        setError(
          'Doctor accounts cannot sign in through the Patient Portal. Please use the Doctor Portal.'
        );
        return;
      }

      navigate('/doctors', { replace: true });
    } catch (err) {
      setError(err.message || 'Login failed. Please check your credentials.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="auth-wrapper">
      <div className="card auth-card">
        <span className="portal-badge portal-badge-patient">Patient Portal</span>
        <h1>Patient Sign In</h1>
        <p className="card-subtitle">
          Sign in to browse doctors, book visits, and track your appointments.
        </p>

        {error && (
          <div className="alert alert-error" role="alert">
            {error}{' '}
            {isDoctorAttempt && (
              <Link to="/doctor/login" className="alert-link">
                Go to Doctor Login
              </Link>
            )}
          </div>
        )}

        <form className="form" onSubmit={handleSubmit} autoComplete="off">
          <div className="form-group">
            <label htmlFor="patient-login-email">Email Address</label>
            <input
              id="patient-login-email"
              name="patient_email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="patient@example.com"
              autoComplete="off"
            />
          </div>

          <div className="form-group">
            <label htmlFor="patient-login-password">Password</label>
            <input
              id="patient-login-password"
              name="patient_password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              autoComplete="new-password"
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary btn-full"
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Signing in...' : 'Sign In as Patient'}
          </button>
        </form>

        <div className="auth-links">
          <p className="auth-footer">
            New patient?{' '}
            <Link to="/patient/register">Create a patient account</Link>
          </p>
          <p className="auth-footer">
            <Link to="/">← Back to MediSlot Home</Link>
          </p>
        </div>
      </div>
    </section>
  );
}

export default PatientLoginPage;
