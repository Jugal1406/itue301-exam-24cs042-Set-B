import { useEffect, useState } from 'react';
import DoctorCard from '../components/DoctorCard';
import Loading from '../components/Loading';
import { getDoctors } from '../services/api';

function DoctorsPage() {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchDoctors = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getDoctors();
      setDoctors(data.doctors || []);
    } catch (err) {
      setError(err.message || 'Unable to load doctors.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDoctors();
  }, []);

  return (
    <section className="page-section">
      <div className="page-header">
        <div>
          <h1>Our Clinic Doctors</h1>
          <p className="page-subtitle">
            Choose an available specialist to book your in-person or video
            consultation.
          </p>
        </div>
        <button
          type="button"
          className="btn btn-outline btn-sm"
          onClick={fetchDoctors}
          disabled={loading}
        >
          Refresh
        </button>
      </div>

      {loading && <Loading message="Loading doctors..." />}

      {!loading && error && (
        <div className="alert alert-error" role="alert">
          <span>{error}</span>
        </div>
      )}

      {!loading && !error && doctors.length === 0 && (
        <div className="card empty-state">
          <p>No doctors are currently listed.</p>
        </div>
      )}

      {!loading && !error && doctors.length > 0 && (
        <div className="card-grid">
          {doctors.map((doctor) => (
            <DoctorCard key={doctor._id} doctor={doctor} />
          ))}
        </div>
      )}
    </section>
  );
}

export default DoctorsPage;
