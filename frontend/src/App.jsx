import './App.css'

function App() {
  const handlePlaceholderSubmit = (e) => {
    e.preventDefault()
  }

  return (
    <div className="medislot-page">
      <header className="medislot-header">
        <div className="brand">
          <span className="brand-badge" aria-hidden="true">+</span>
          <span className="brand-name">MediSlot</span>
        </div>
        <span className="status-pill">System Ready</span>
      </header>

      <main className="medislot-main">
        <section className="hero-section">
          <p className="eyebrow">Healthcare Scheduling Platform</p>
          <h1>MediSlot</h1>
          <p className="subtitle">Clinic Appointment Booking System</p>
          <p className="description">
            Book clinic appointments, manage doctor schedules, and streamline
            patient visits in one unified portal.
          </p>
          <div className="feature-list">
            <div className="feature-item">
              <strong>Real-Time Slots</strong>
              <span>View available clinic hours</span>
            </div>
            <div className="feature-item">
              <strong>Role-Based Access</strong>
              <span>Patients, doctors, and clinic staff</span>
            </div>
          </div>
        </section>

        <section className="login-card" aria-label="Login placeholder">
          <div className="login-card-header">
            <h2>Sign In</h2>
            <p>Login placeholder — authentication will be enabled in Module 2.</p>
          </div>

          <form className="login-form" onSubmit={handlePlaceholderSubmit}>
            <div className="form-group">
              <label htmlFor="email">Email Address</label>
              <input
                id="email"
                type="email"
                placeholder="patient@medislot.local"
                disabled
              />
            </div>

            <div className="form-group">
              <label htmlFor="password">Password</label>
              <input
                id="password"
                type="password"
                placeholder="••••••••"
                disabled
              />
            </div>

            <button type="submit" className="login-button" disabled>
              Sign In (Coming Soon)
            </button>
          </form>
        </section>
      </main>
    </div>
  )
}

export default App
