import { useSelector } from 'react-redux';
import { Navigate, Outlet } from 'react-router-dom';

export default function PublicRoute({ restricted = false }) {
  const { isAuthenticated } = useSelector((state) => state.auth);

  if (restricted && isAuthenticated) {
    return <Navigate to="/" replace />;
  }
  return <Outlet />;
}
