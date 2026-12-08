import { useNavigate } from 'react-router-dom';

function DoctorCard({ doctor }) {
  const navigate = useNavigate();

  return (
    <article className="card doctor-card">
      <div className="card-header">
        <div>
          <h3 className="card-title">{doctor.name}</h3>
          <p className="card-subtitle">{doctor.specialization}</p>
        </div>
        <span
          className={`badge ${
            doctor.isAvailable ? 'badge-success' : 'badge-muted'
          }`}
        >
          {doctor.isAvailable ? 'Available' : 'Unavailable'}
        </span>
      </div>

      <div className="doctor-meta">
        <div>
          <span className="meta-label">Consultation Fee</span>
          <strong className="meta-value">₹{doctor.consultationFee}</strong>
        </div>
        <div>
          <span className="meta-label">Video Visit (20% off)</span>
          <strong className="meta-value">
            ₹{Math.round(doctor.consultationFee * 0.8)}
          </strong>
        </div>
      </div>

      <button
        type="button"
        className="btn btn-primary btn-full"
        disabled={!doctor.isAvailable}
        onClick={() => navigate(`/book/${doctor._id}`)}
      >
        {doctor.isAvailable ? 'Book Appointment' : 'Currently Unavailable'}
      </button>
    </article>
  );
}

export default DoctorCard;
