import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function ProtectedRoute({ children, allowedRoles }) {
  const { isAuthenticated, user } = useAuth();

  if (!isAuthenticated) {
    if (allowedRoles?.includes('doctor') && !allowedRoles.includes('patient')) {
      return <Navigate to="/doctor/login" replace />;
    }
    if (allowedRoles?.includes('patient') && !allowedRoles.includes('doctor')) {
      return <Navigate to="/patient/login" replace />;
    }
    return <Navigate to="/" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user?.role)) {
    const fallbackPath =
      user?.role === 'doctor' ? '/doctor' : '/my-appointments';
    return <Navigate to={fallbackPath} replace />;
  }

  return children;
}

export default ProtectedRoute;
