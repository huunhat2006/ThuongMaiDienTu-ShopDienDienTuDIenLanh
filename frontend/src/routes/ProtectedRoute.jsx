import { useSelector } from 'react-redux';
import { Navigate, Outlet, useLocation } from 'react-router-dom';

export default function ProtectedRoute() {
  const { isAuthenticated } = useSelector((state) => state.auth);
  const location = useLocation();

  if (!isAuthenticated) {
    return (
      <Navigate
        to="/login"
        state={{
          from: location,
          infoMessage: 'Vui lòng đăng nhập để tiếp tục sử dụng tính năng này.',
        }}
        replace
      />
    );
  }
  return <Outlet />;
}
