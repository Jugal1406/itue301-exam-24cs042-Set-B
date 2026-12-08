import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Loading from '../components/Loading';
import { bookAppointment, getDoctors } from '../services/api';

const TIME_SLOTS = [
  '09:00',
  '09:30',
  '10:00',
  '10:30',
  '11:00',
  '11:30',
  '12:00',
  '12:30',
];

function BookAppointmentPage() {
  const { doctorId: routeDoctorId } = useParams();
  const navigate = useNavigate();

  const todayStr = new Date().toISOString().slice(0, 10);

  const [doctors, setDoctors] = useState([]);
  const [selectedDoctorId, setSelectedDoctorId] = useState(routeDoctorId || '');
  const [date, setDate] = useState(todayStr);
  const [timeSlot, setTimeSlot] = useState('09:00');
  const [visitType, setVisitType] = useState('in-person');

  const [loadingDoctors, setLoadingDoctors] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmation, setConfirmation] = useState(null);

  useEffect(() => {
    let ignore = false;
    const loadDoctors = async () => {
      try {
        const data = await getDoctors();
        if (!ignore) {
          const list = data.doctors || [];
          setDoctors(list);
          if (!routeDoctorId && list.length > 0) {
            const firstAvailable = list.find((d) => d.isAvailable) || list[0];
            setSelectedDoctorId(firstAvailable._id);
          }
        }
      } catch (err) {
        if (!ignore) {
          setError(err.message || 'Failed to load doctor details.');
        }
      } finally {
        if (!ignore) {
          setLoadingDoctors(false);
        }
      }
    };
    loadDoctors();
    return () => {
      ignore = true;
    };
  }, [routeDoctorId]);

  const selectedDoctor = doctors.find((d) => d._id === selectedDoctorId);
  const estimatedFee = selectedDoctor
    ? visitType === 'video'
      ? Math.round(selectedDoctor.consultationFee * 0.8)
      : selectedDoctor.consultationFee
    : 0;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    setError('');
    setIsSubmitting(true);

    try {
      const result = await bookAppointment({
        doctorId: selectedDoctorId,
        date,
        timeSlot,
        visitType,
      });

      setConfirmation({
        appointmentNo: result.appointmentNo,
        fee: result.appointment?.fee,
      });

      setTimeout(() => {
        navigate('/my-appointments');
      }, 1500);
    } catch (err) {
      setError(
        err.message || 'Could not complete booking. Please try another slot.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loadingDoctors) {
    return <Loading message="Loading booking details..." />;
  }

  return (
    <section className="auth-wrapper">
      <div className="card auth-card">
        <h1>Book Appointment</h1>
        <p className="card-subtitle">
          Select your preferred date, time slot, and consultation mode.
        </p>

        {error && (
          <div className="alert alert-error" role="alert">
            {error}
          </div>
        )}

        {confirmation && (
          <div className="alert alert-success" role="status">
            <strong>Appointment Confirmed!</strong> Number:{' '}
            <code>{confirmation.appointmentNo}</code> (Fee: ₹{confirmation.fee}
            ). Redirecting to My Appointments...
          </div>
        )}

        <form className="form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="book-doctor">Doctor</label>
            <select
              id="book-doctor"
              value={selectedDoctorId}
              onChange={(e) => setSelectedDoctorId(e.target.value)}
              required
            >
              {doctors.map((doc) => (
                <option
                  key={doc._id}
                  value={doc._id}
                  disabled={!doc.isAvailable}
                >
                  {doc.name} — {doc.specialization} (₹{doc.consultationFee})
                  {!doc.isAvailable ? ' [Unavailable]' : ''}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="book-date">Appointment Date</label>
            <input
              id="book-date"
              type="date"
              min={todayStr}
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="book-slot">Time Slot</label>
            <select
              id="book-slot"
              value={timeSlot}
              onChange={(e) => setTimeSlot(e.target.value)}
              required
            >
              {TIME_SLOTS.map((slot) => (
                <option key={slot} value={slot}>
                  {slot}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="book-visit-type">Visit Type</label>
            <select
              id="book-visit-type"
              value={visitType}
              onChange={(e) => setVisitType(e.target.value)}
              required
            >
              <option value="in-person">In-person</option>
              <option value="video">Video (20% discount)</option>
            </select>
          </div>

          {selectedDoctor && (
            <div className="fee-summary">
              <span>Estimated Consultation Fee</span>
              <strong>₹{estimatedFee}</strong>
            </div>
          )}

          <button
            type="submit"
            className="btn btn-primary btn-full"
            disabled={
              isSubmitting ||
              !selectedDoctor ||
              !selectedDoctor.isAvailable ||
              Boolean(confirmation)
            }
          >
            {isSubmitting ? 'Booking Appointment...' : 'Confirm Booking'}
          </button>
        </form>
      </div>
    </section>
  );
}

export default BookAppointmentPage;
