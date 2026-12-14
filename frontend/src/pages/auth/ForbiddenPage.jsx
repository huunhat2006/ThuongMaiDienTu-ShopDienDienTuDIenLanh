import { Link } from 'react-router-dom';
import { ShieldAlert, Home, LogIn } from 'lucide-react';

export default function ForbiddenPage() {
  return (
    <div className="min-h-[calc(100vh-140px)] flex items-center justify-center bg-[#F8FAFC] px-4 py-12">
      <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-8 max-w-md w-full text-center space-y-4">
        <div className="w-16 h-16 rounded-full bg-red-50 text-[#EE4D2D] flex items-center justify-center mx-auto">
          <ShieldAlert className="w-9 h-9" />
        </div>
        <div className="text-3xl font-extrabold text-slate-900">403</div>
        <h1 className="text-lg font-bold text-slate-900">Không có quyền truy cập</h1>
        <p className="text-sm text-slate-600">
          Khu vực này chỉ dành cho tài khoản Quản trị viên (ADMIN). Vui lòng quay lại trang mua sắm hoặc đăng nhập bằng tài khoản quản trị.
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#0D9488] hover:bg-[#0F766E] text-white text-sm font-semibold"
          >
            <Home className="w-4 h-4" /> Về trang chủ
          </Link>
          <Link
            to="/login"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-slate-300 text-slate-700 hover:border-[#0D9488] text-sm font-semibold"
          >
            <LogIn className="w-4 h-4" /> Đổi tài khoản
          </Link>
        </div>
      </div>
    </div>
  );
}
