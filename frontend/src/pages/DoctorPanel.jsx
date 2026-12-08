import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Loading from '../components/Loading';
import { useAuth } from '../context/AuthContext';
import {
  getDoctorAppointments,
  getDoctors,
  toggleDoctorAvailability,
  updateAppointmentStatus,
} from '../services/api';

const NEXT_STAGE_MAP = {
  booked: { next: 'checked-in', label: 'Check In' },
  'checked-in': { next: 'in-consultation', label: 'Start Consultation' },
  'in-consultation': { next: 'completed', label: 'Mark Completed' },
};

function DoctorPanel() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [doctorProfile, setDoctorProfile] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toggling, setToggling] = useState(false);
  const [updatingId, setUpdatingId] = useState('');
  const [statusMessage, setStatusMessage] = useState('');
  const [error, setError] = useState('');
  const [apptError, setApptError] = useState('');
  const [apptMessage, setApptMessage] = useState('');

  const loadDashboard = async () => {
    setLoading(true);
    setError('');
    try {
      const [doctorsData, apptsData] = await Promise.all([
        getDoctors(),
        getDoctorAppointments(),
      ]);

      const list = doctorsData.doctors || [];
      const matched = list.find((d) => d.userId && d.userId === user?.id);
      setDoctorProfile(matched || null);
      setAppointments(apptsData.appointments || []);
    } catch (err) {
      setError(err.message || 'Failed to load doctor dashboard.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleToggleAvailability = async () => {
    if (!doctorProfile || toggling) return;
    setToggling(true);
    setError('');
    setStatusMessage('');

    try {
      const data = await toggleDoctorAvailability(doctorProfile._id);
      setDoctorProfile(data.doctor);
      setStatusMessage(
        data.message || 'Doctor availability updated successfully.'
      );
    } catch (err) {
      setError(err.message || 'Failed to update availability.');
    } finally {
      setToggling(false);
    }
  };

  const handleAdvanceStatus = async (appointmentId, nextStatus) => {
    if (updatingId) return;
    setUpdatingId(appointmentId);
    setApptError('');
    setApptMessage('');

    try {
      const data = await updateAppointmentStatus(appointmentId, nextStatus);
      setAppointments((prev) =>
        prev.map((appt) =>
          appt._id === appointmentId
            ? { ...appt, status: data.appointment?.status || nextStatus }
            : appt
        )
      );
      setApptMessage(data.message || `Status updated to ${nextStatus}.`);
    } catch (err) {
      setApptError(err.message || 'Failed to update appointment status.');
    } finally {
      setUpdatingId('');
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  if (loading) {
    return <Loading message="Loading Doctor Panel..." />;
  }

  const activeAppointments = appointments.filter(
    (a) => a.status !== 'cancelled'
  );
  const counts = {
    manageable: activeAppointments.length,
    booked: appointments.filter((a) => a.status === 'booked').length,
    checkedIn: appointments.filter((a) => a.status === 'checked-in').length,
    inConsultation: appointments.filter((a) => a.status === 'in-consultation')
      .length,
    completed: appointments.filter((a) => a.status === 'completed').length,
  };

  return (
    <section className="page-section">
      <div className="card doctor-header-card">
        <div className="doctor-header-info">
          <span className="portal-badge portal-badge-doctor">Doctor Panel</span>
          <h1>{doctorProfile?.name || user?.name}</h1>
          <p className="card-subtitle">
            {doctorProfile?.specialization || 'Clinic Specialist'} •{' '}
            {user?.email}
          </p>
        </div>

        <div className="doctor-header-actions">
          {doctorProfile && (
            <span
              className={`badge ${
                doctorProfile.isAvailable ? 'badge-success' : 'badge-muted'
              }`}
            >
              {doctorProfile.isAvailable ? 'Available' : 'Unavailable'}
            </span>
          )}
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={handleLogout}
          >
            Logout
          </button>
        </div>
      </div>

      <div className="stats-grid">
        <div className="card stat-card">
          <span className="meta-label">Manageable</span>
          <strong className="stat-value">{counts.manageable}</strong>
        </div>
        <div className="card stat-card">
          <span className="meta-label">Booked</span>
          <strong className="stat-value">{counts.booked}</strong>
        </div>
        <div className="card stat-card">
          <span className="meta-label">Checked-in</span>
          <strong className="stat-value">{counts.checkedIn}</strong>
        </div>
        <div className="card stat-card">
          <span className="meta-label">In Consultation</span>
          <strong className="stat-value">{counts.inConsultation}</strong>
        </div>
        <div className="card stat-card">
          <span className="meta-label">Completed</span>
          <strong className="stat-value">{counts.completed}</strong>
        </div>
      </div>

      <article className="card">
        <div className="availability-row">
          <div>
            <h2>Availability Control</h2>
            <p className="card-subtitle">
              Toggle your clinic availability. Updating this invalidates the
              public doctor cache immediately.
            </p>
          </div>
          {doctorProfile && (
            <button
              type="button"
              className="btn btn-teal"
              disabled={toggling}
              onClick={handleToggleAvailability}
            >
              {toggling
                ? 'Updating...'
                : doctorProfile.isAvailable
                  ? 'Set Unavailable'
                  : 'Set Available'}
            </button>
          )}
        </div>

        {error && (
          <div className="alert alert-error" role="alert">
            {error}
          </div>
        )}
        {statusMessage && (
          <div className="alert alert-success" role="status">
            {statusMessage}
          </div>
        )}
      </article>

      <article className="card">
        <div className="page-header">
          <div>
            <h2>Assigned Appointments</h2>
            <p className="card-subtitle">
              Advance active consultations one stage at a time: booked →
              checked-in → in-consultation → completed.
            </p>
          </div>
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={loadDashboard}
          >
            Refresh
          </button>
        </div>

        {apptError && (
          <div className="alert alert-error" role="alert">
            {apptError}
          </div>
        )}
        {apptMessage && (
          <div className="alert alert-success" role="status">
            {apptMessage}
          </div>
        )}

        {appointments.length === 0 ? (
          <div className="empty-state">
            <p>No appointments assigned to you yet.</p>
          </div>
        ) : (
          <div className="card-grid">
            {appointments.map((appt) => {
              const transition = NEXT_STAGE_MAP[appt.status];
              const formattedDate = appt.date
                ? new Date(appt.date).toISOString().slice(0, 10)
                : 'N/A';
              const isUpdating = updatingId === appt._id;

              return (
                <div key={appt._id} className="card appointment-card">
                  <div className="card-header">
                    <div>
                      <div className="appt-header-tags">
                        <span className="appt-number">
                          {appt.appointmentNo}
                        </span>
                        {appt.visitType === 'video' && (
                          <span className="badge badge-video">VIDEO</span>
                        )}
                      </div>
                      <h3 className="card-title">
                        {appt.patientId?.name || 'Patient'}
                      </h3>
                      <p className="card-subtitle">
                        {appt.patientId?.phone || appt.patientId?.email || ''}
                      </p>
                    </div>
                    <span className={`badge status-${appt.status}`}>
                      {appt.status}
                    </span>
                  </div>

                  <div className="appt-details-grid">
                    <div>
                      <span className="meta-label">Date</span>
                      <strong className="meta-value">{formattedDate}</strong>
                    </div>
                    <div>
                      <span className="meta-label">Time Slot</span>
                      <strong className="meta-value">{appt.timeSlot}</strong>
                    </div>
                    <div>
                      <span className="meta-label">Visit Type</span>
                      <strong className="meta-value text-capitalize">
                        {appt.visitType}
                      </strong>
                    </div>
                    <div>
                      <span className="meta-label">Fee</span>
                      <strong className="meta-value">₹{appt.fee}</strong>
                    </div>
                  </div>

                  {transition && (
                    <button
                      type="button"
                      className="btn btn-primary btn-full"
                      disabled={isUpdating}
                      onClick={() =>
                        handleAdvanceStatus(appt._id, transition.next)
                      }
                    >
                      {isUpdating ? 'Updating...' : transition.label}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </article>
    </section>
  );
}

export default DoctorPanel;
