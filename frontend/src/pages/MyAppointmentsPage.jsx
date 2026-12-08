import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import AppointmentCard from '../components/AppointmentCard';
import Loading from '../components/Loading';
import { cancelAppointment, getMyAppointments } from '../services/api';

function MyAppointmentsPage() {
  const [appointments, setAppointments] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [visitTypeFilter, setVisitTypeFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cancellingId, setCancellingId] = useState('');

  const fetchAppointments = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getMyAppointments();
      setAppointments(data.appointments || []);
    } catch (err) {
      setError(err.message || 'Failed to load your appointments.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAppointments();
  }, []);

  const handleCancel = async (appointmentId) => {
    if (cancellingId) return;
    setError('');
    setCancellingId(appointmentId);
    try {
      const result = await cancelAppointment(appointmentId);
      const updated = result.appointment;
      setAppointments((prev) =>
        prev.map((appt) =>
          appt._id === appointmentId
            ? { ...appt, status: updated?.status || 'cancelled' }
            : appt
        )
      );
    } catch (err) {
      setError(err.message || 'Failed to cancel appointment.');
    } finally {
      setCancellingId('');
    }
  };

  const filteredAppointments = appointments.filter((appt) => {
    const matchesStatus =
      statusFilter === 'all' || appt.status === statusFilter;
    const matchesVisitType =
      visitTypeFilter === 'all' || appt.visitType === visitTypeFilter;
    return matchesStatus && matchesVisitType;
  });

  return (
    <section className="page-section">
      <div className="page-header">
        <div>
          <h1>My Appointments</h1>
          <p className="page-subtitle">
            View your scheduled visits or cancel upcoming booked slots.
          </p>
        </div>
        <Link to="/book" className="btn btn-primary btn-sm">
          Book New
        </Link>
      </div>

      {!loading && appointments.length > 0 && (
        <div className="filter-bar">
          <div className="filter-group">
            <label htmlFor="filter-status">Status</label>
            <select
              id="filter-status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="all">All Statuses</option>
              <option value="booked">Booked</option>
              <option value="checked-in">Checked-in</option>
              <option value="in-consultation">In-consultation</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>

          <div className="filter-group">
            <label htmlFor="filter-visit-type">Visit Type</label>
            <select
              id="filter-visit-type"
              value={visitTypeFilter}
              onChange={(e) => setVisitTypeFilter(e.target.value)}
            >
              <option value="all">All Types</option>
              <option value="in-person">In-person</option>
              <option value="video">Video</option>
            </select>
          </div>
        </div>
      )}

      {loading && <Loading message="Loading your appointments..." />}

      {error && (
        <div className="alert alert-error" role="alert">
          {error}
        </div>
      )}

      {!loading && !error && appointments.length === 0 && (
        <div className="card empty-state">
          <p>You have no appointments yet.</p>
          <Link to="/book" className="btn btn-primary btn-sm">
            Book an Appointment
          </Link>
        </div>
      )}

      {!loading &&
        !error &&
        appointments.length > 0 &&
        filteredAppointments.length === 0 && (
          <div className="card empty-state">
            <p>No appointments match the selected filters.</p>
          </div>
        )}

      {!loading && filteredAppointments.length > 0 && (
        <div className="card-grid">
          {filteredAppointments.map((appt) => (
            <AppointmentCard
              key={appt._id}
              appointment={appt}
              onCancel={handleCancel}
              cancellingId={cancellingId}
            />
          ))}
        </div>
      )}
    </section>
  );
}

export default MyAppointmentsPage;
