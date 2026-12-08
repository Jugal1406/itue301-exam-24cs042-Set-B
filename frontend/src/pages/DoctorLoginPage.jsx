import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function DoctorLoginPage() {
  const { login, logout } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isPatientAttempt, setIsPatientAttempt] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    setError('');
    setIsPatientAttempt(false);
    setIsSubmitting(true);

    try {
      const loggedInUser = await login({ email, password });
      if (loggedInUser.role !== 'doctor') {
        logout();
        setIsPatientAttempt(true);
        setError(
          'Patient accounts cannot access the Doctor Portal. Please sign in through the Patient Portal.'
        );
        return;
      }

      navigate('/doctor', { replace: true });
    } catch (err) {
      setError(err.message || 'Login failed. Please check your credentials.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="auth-wrapper">
      <div className="card auth-card">
        <span className="portal-badge portal-badge-doctor">Doctor Portal</span>
        <h1>Doctor Sign In</h1>
        <p className="card-subtitle">
          Authorized clinic doctors only. Sign in to manage availability and
          patient consultations.
        </p>

        {error && (
          <div className="alert alert-error" role="alert">
            {error}{' '}
            {isPatientAttempt && (
              <Link to="/patient/login" className="alert-link">
                Go to Patient Login
              </Link>
            )}
          </div>
        )}

        <form className="form" onSubmit={handleSubmit} autoComplete="off">
          <div className="form-group">
            <label htmlFor="doctor-login-email">Doctor Email</label>
            <input
              id="doctor-login-email"
              name="doctor_email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="doctor@clinic.local"
              autoComplete="off"
            />
          </div>

          <div className="form-group">
            <label htmlFor="doctor-login-password">Password</label>
            <input
              id="doctor-login-password"
              name="doctor_password"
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
            className="btn btn-teal btn-full"
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Signing in...' : 'Sign In as Doctor'}
          </button>
        </form>

        <div className="auth-links">
          <p className="auth-footer">
            <Link to="/">← Back to MediSlot Home</Link>
          </p>
        </div>
      </div>
    </section>
  );
}

export default DoctorLoginPage;
