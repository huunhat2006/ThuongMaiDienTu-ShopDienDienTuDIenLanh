import { useSelector } from 'react-redux';
import { Navigate, Outlet, useLocation, useOutletContext } from 'react-router-dom';
import { hasAdminRole, isTokenExpired } from '../utils/jwt.js';

export default function PublicRoute({ restricted = false }) {
  const { isAuthenticated, accessToken, user } = useSelector((state) => state.auth);
  const location = useLocation();
  const catalog = useOutletContext();

  if (restricted && isAuthenticated && !isTokenExpired(accessToken)) {
    const isAdmin = hasAdminRole(accessToken, user);
    const fromPath = location.state?.from?.pathname;
    const fromFull = fromPath ? `${fromPath}${location.state.from.search || ''}` : null;

    if (isAdmin) {
      return <Navigate to={fromFull && fromPath.startsWith('/admin') ? fromFull : '/admin'} replace />;
    }
    return <Navigate to={fromFull && !fromPath.startsWith('/admin') ? fromFull : '/'} replace />;
  }

  return <Outlet context={catalog} />;
}
