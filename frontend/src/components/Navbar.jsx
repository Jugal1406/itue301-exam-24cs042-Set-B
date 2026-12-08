import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const isLanding = location.pathname === '/';

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="brand">
          <span className="brand-badge" aria-hidden="true">
            +
          </span>
          <div className="brand-text">
            <span className="brand-name">MediSlot</span>
            <span className="brand-sub">Clinic Booking</span>
          </div>
        </Link>

        <nav className="nav-links" aria-label="Main navigation">
          {!isAuthenticated && isLanding && (
            <>
              <a href="#home" className="nav-link">
                Home
              </a>
              <a href="#about" className="nav-link">
                About
              </a>
              <a href="#features" className="nav-link">
                Features
              </a>
              <a href="#contact" className="nav-link">
                Contact
              </a>
            </>
          )}

          {!isAuthenticated && !isLanding && (
            <>
              <Link to="/" className="nav-link">
                Home
              </Link>
              <NavLink to="/doctors" className="nav-link">
                Doctors
              </NavLink>
            </>
          )}

          {isAuthenticated && user?.role === 'patient' && (
            <>
              <NavLink to="/doctors" className="nav-link">
                Doctors
              </NavLink>
              <NavLink to="/book" className="nav-link">
                Book
              </NavLink>
              <NavLink to="/my-appointments" className="nav-link">
                My Appointments
              </NavLink>
            </>
          )}

          {isAuthenticated && user?.role === 'doctor' && (
            <NavLink to="/doctor" className="nav-link">
              Doctor Panel
            </NavLink>
          )}
        </nav>

        <div className="nav-actions">
          {isAuthenticated ? (
            <>
              <span className="user-pill">
                {user.name} <strong>({user.role})</strong>
              </span>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={handleLogout}
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <NavLink to="/patient/login" className="btn btn-outline btn-sm">
                Patient Login
              </NavLink>
              <NavLink to="/doctor/login" className="btn btn-teal btn-sm">
                Doctor Login
              </NavLink>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

export default Navbar;
