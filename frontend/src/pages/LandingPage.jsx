import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const FEATURES = [
  {
    code: '01',
    title: 'Easy Appointment Booking',
    description:
      'Choose a specialist, pick an open slot, and select in-person or video consultation in seconds.',
  },
  {
    code: '02',
    title: 'Doctor Availability',
    description:
      'View live clinic availability before booking so patients only schedule with active doctors.',
  },
  {
    code: '03',
    title: 'Appointment Tracking',
    description:
      'Filter upcoming and past visits by status or consultation mode and cancel booked slots anytime.',
  },
  {
    code: '04',
    title: 'Secure Authentication',
    description:
      'Role-based JWT authentication and bcrypt password hashing keep patient and doctor portals separated.',
  },
];

function LandingPage() {
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();

  return (
    <div className="landing-page">
      <section id="home" className="hero-banner">
        <div className="hero-grid">
          <div className="hero-content">
            <span className="hero-eyebrow">Clinic Appointment Platform</span>
            <h1>Your Health, Your Time, One Simple Booking.</h1>
            <p className="hero-description">
              MediSlot makes healthcare appointments simple. Find the right
              doctor, book a consultation and manage your visits from one
              place.
            </p>

            {isAuthenticated && (
              <div className="hero-session-bar">
                <span>
                  Signed in as <strong>{user?.name}</strong> ({user?.role})
                </span>
                <Link
                  to={user?.role === 'doctor' ? '/doctor' : '/doctors'}
                  className="btn btn-primary btn-sm"
                >
                  Go to Dashboard
                </Link>
              </div>
            )}

            <div className="hero-highlights">
              <div>
                <strong>8 Daily Slots</strong>
                <span>09:00 – 12:30</span>
              </div>
              <div>
                <strong>Video Discount</strong>
                <span>20% off clinic fee</span>
              </div>
              <div>
                <strong>Live Status</strong>
                <span>Booked to completed</span>
              </div>
            </div>
          </div>

          <div className="portal-stack">
            <button
              type="button"
              className="portal-card portal-patient"
              onClick={() => navigate('/patient/login')}
            >
              <span className="portal-tag">Patient Portal</span>
              <strong>I&apos;m a Patient</strong>
              <span className="portal-copy">
                Browse doctors, book clinic or video slots, and track visits.
              </span>
              <span className="portal-cta">Continue as Patient →</span>
            </button>

            <button
              type="button"
              className="portal-card portal-doctor"
              onClick={() => navigate('/doctor/login')}
            >
              <span className="portal-tag">Doctor Portal</span>
              <strong>I&apos;m a Doctor</strong>
              <span className="portal-copy">
                Manage clinic availability and update consultation stages.
              </span>
              <span className="portal-cta">Continue as Doctor →</span>
            </button>
          </div>
        </div>
      </section>

      <section id="about" className="landing-section">
        <div className="card about-card">
          <div>
            <span className="section-eyebrow">About MediSlot</span>
            <h2>Designed for Clear, Reliable Clinic Scheduling</h2>
            <p>
              MediSlot connects patients and clinic doctors through a structured
              booking workflow with real-time slot conflict checks, transparent
              consultation fees, and automated booking reminders.
            </p>
          </div>
          <div className="about-metrics">
            <div className="about-metric">
              <strong>Conflict-Free</strong>
              <span>Prevents double-booking</span>
            </div>
            <div className="about-metric">
              <strong>Role-Separated</strong>
              <span>Dedicated Patient &amp; Doctor portals</span>
            </div>
          </div>
        </div>
      </section>

      <section id="features" className="landing-section">
        <div className="section-heading">
          <span className="section-eyebrow">Features</span>
          <h2>Everything Needed for Modern Clinic Visits</h2>
        </div>

        <div className="features-grid">
          {FEATURES.map((feature) => (
            <article key={feature.title} className="card feature-card">
              <span className="feature-index">{feature.code}</span>
              <h3>{feature.title}</h3>
              <p>{feature.description}</p>
            </article>
          ))}
        </div>
      </section>

      <section id="contact" className="landing-section">
        <div className="card contact-card">
          <div className="contact-info">
            <span className="section-eyebrow">Contact</span>
            <h2>Clinic Support &amp; Scheduling Desk</h2>
            <p>
              Questions about an upcoming appointment? Reach our front-desk
              coordination team during clinic hours (09:00 – 13:00).
            </p>
          </div>
          <div className="contact-meta">
            <div className="contact-box">
              <span className="meta-label">Support Email</span>
              <strong>support@medislot.local</strong>
            </div>
            <div className="contact-box">
              <span className="meta-label">Clinic Hours</span>
              <strong>Mon – Sat, 09:00 – 13:00</strong>
            </div>
          </div>
        </div>
      </section>

      <footer className="site-footer">
        <div className="footer-inner">
          <div className="footer-brand">
            <strong>MediSlot</strong>
            <p>
              Clinic Appointment Booking System for streamlined patient scheduling
              and doctor availability management.
            </p>
          </div>
          <div className="footer-links">
            <a href="#home">Home</a>
            <a href="#about">About</a>
            <a href="#features">Features</a>
            <a href="#contact">Contact</a>
            <Link to="/patient/login">Patient Login</Link>
            <Link to="/doctor/login">Doctor Login</Link>
          </div>
        </div>
        <p className="footer-disclaimer">
          Disclaimer: MediSlot is an appointment management system and does not
          provide emergency medical care or clinical diagnosis.
        </p>
      </footer>
    </div>
  );
}

export default LandingPage;
