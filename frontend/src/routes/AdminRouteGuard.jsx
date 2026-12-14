import { useSelector } from 'react-redux';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { hasAdminRole, isTokenExpired } from '../utils/jwt.js';

export default function AdminRouteGuard() {
  const { isAuthenticated, accessToken, user } = useSelector((state) => state.auth);
  const location = useLocation();
  const token = accessToken || localStorage.getItem('access_token');

  if (!isAuthenticated || !token || isTokenExpired(token)) {
    return (
      <Navigate
        to="/login"
        state={{
          from: location,
          infoMessage: 'Vui lòng đăng nhập bằng tài khoản Quản trị viên để truy cập.',
        }}
        replace
      />
    );
  }

  if (!hasAdminRole(token, user)) {
    return <Navigate to="/403" replace />;
  }

  return <Outlet />;
}
