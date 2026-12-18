import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Loader from './Loader';

const ROLE_HOME = {
  customer: '/customer/dashboard',
  worker: '/worker/dashboard',
  admin: '/admin/dashboard'
};

const ROLE_LOGIN = {
  customer: '/customer/login',
  worker: '/worker/login',
  admin: '/admin/login'
};

const ProtectedRoute = ({ children, allowedRoles = [] }) => {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-50">
        <Loader text="Verifying session..." />
      </div>
    );
  }

  if (!user) {
    const preferredRole = allowedRoles[0];
    return <Navigate to={ROLE_LOGIN[preferredRole] || '/login'} state={{ from: location }} replace />;
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
    return <Navigate to={ROLE_HOME[user.role] || '/'} replace />;
  }

  return children;
};

export default ProtectedRoute;
