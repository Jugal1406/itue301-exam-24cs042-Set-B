function AppointmentCard({ appointment, onCancel, cancellingId }) {
  const formattedDate = appointment.date
    ? new Date(appointment.date).toISOString().slice(0, 10)
    : 'N/A';

  const doctorName = appointment.doctorId?.name || 'Doctor';
  const specialization = appointment.doctorId?.specialization || '';
  const isBooked = appointment.status === 'booked';
  const isVideo = appointment.visitType === 'video';
  const isCancelling = cancellingId === appointment._id;

  return (
    <article className="card appointment-card">
      <div className="card-header">
        <div>
          <div className="appt-header-tags">
            <span className="appt-number">{appointment.appointmentNo}</span>
            {isVideo && <span className="badge badge-video">VIDEO</span>}
          </div>
          <h3 className="card-title">{doctorName}</h3>
          {specialization && <p className="card-subtitle">{specialization}</p>}
        </div>
        <span className={`badge status-${appointment.status}`}>
          {appointment.status}
        </span>
      </div>

      <div className="appt-details-grid">
        <div>
          <span className="meta-label">Date</span>
          <strong className="meta-value">{formattedDate}</strong>
        </div>
        <div>
          <span className="meta-label">Time Slot</span>
          <strong className="meta-value">{appointment.timeSlot}</strong>
        </div>
        <div>
          <span className="meta-label">Visit Type</span>
          <strong className="meta-value text-capitalize">
            {appointment.visitType}
          </strong>
        </div>
        <div>
          <span className="meta-label">Fee</span>
          <strong className="meta-value">₹{appointment.fee}</strong>
        </div>
      </div>

      {isBooked && (
        <button
          type="button"
          className="btn btn-danger btn-full"
          disabled={isCancelling}
          onClick={() => onCancel(appointment._id)}
        >
          {isCancelling ? 'Cancelling...' : 'Cancel Appointment'}
        </button>
      )}
    </article>
  );
}

export default AppointmentCard;
