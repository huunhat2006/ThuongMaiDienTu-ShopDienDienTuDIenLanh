import { useSelector } from 'react-redux';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { hasAdminRole } from '../utils/jwt.js';

export default function PublicRoute({ restricted = false }) {
  const { isAuthenticated, accessToken, user } = useSelector((state) => state.auth);
  const location = useLocation();

  if (restricted && isAuthenticated) {
    const isAdmin = hasAdminRole(accessToken, user);
    const fromPath = location.state?.from?.pathname;
    const fromFull = fromPath ? `${fromPath}${location.state.from.search || ''}` : null;

    if (isAdmin) {
      return <Navigate to={fromFull && fromPath.startsWith('/admin') ? fromFull : '/admin'} replace />;
    }
    return <Navigate to={fromFull && !fromPath.startsWith('/admin') ? fromFull : '/'} replace />;
  }

  return <Outlet />;
}
