import { useSelector } from 'react-redux';
import { Navigate, Outlet } from 'react-router-dom';

const ProtectedRoute = ({ allowedRoles }) => {
  const { isAuthenticated, user } = useSelector((state) => state.auth);

  console.log('ProtectedRoute - isAuthenticated:', isAuthenticated);
  console.log('ProtectedRoute - user:', user);
  console.log('ProtectedRoute - allowedRoles:', allowedRoles);

  if (!isAuthenticated) {
    console.log('Redirecting to login - not authenticated');
    return <Navigate to="/login" replace />;
  }

  if (!allowedRoles.includes(user?.role)) {
    console.log('Redirecting - role not allowed:', user?.role);
    // Redirect to appropriate dashboard based on user role
    switch (user?.role) {
      case 'ADMIN':
        return <Navigate to="/admin/dashboard" replace />;
      case 'INSTRUCTOR':
        return <Navigate to="/instructor/dashboard" replace />;
      case 'STUDENT':
        return <Navigate to="/student/dashboard" replace />;
      default:
        return <Navigate to="/login" replace />;
    }
  }

  console.log('Access granted for role:', user?.role);
  return <Outlet />;
};

export default ProtectedRoute; 