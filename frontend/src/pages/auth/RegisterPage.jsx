import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { Zap } from 'lucide-react';
import { storefrontApi } from '../../api/storefrontApi.js';
import { setCredentials } from '../../store/authSlice.js';
import { useToast } from '../../components/common/ToastProvider.jsx';

export default function RegisterPage() {
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { showToast } = useToast();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.password.length < 6) {
      setError('Mật khẩu cần tối thiểu 6 ký tự.');
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError('Mật khẩu xác nhận không khớp.');
      return;
    }

    setSubmitting(true);
    try {
      const data = await storefrontApi.register({
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        password: form.password,
      });
      dispatch(setCredentials(data));
      showToast('Đăng ký tài khoản thành công!');
      const fromPath = location.state?.from?.pathname;
      const target = fromPath && !fromPath.startsWith('/admin')
        ? `${fromPath}${location.state.from.search || ''}`
        : '/';
      navigate(target, { replace: true });
    } catch (err) {
      setError(err?.message || 'Không thể đăng ký tài khoản.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-120px)] bg-gradient-to-br from-[#0D9488] via-[#0F766E] to-[#115E59] py-10 px-4 flex items-center justify-center">
      <div className="bg-white rounded-xl shadow-2xl p-6 sm:p-8 w-full max-w-md">
        <div className="flex items-center gap-2 text-[#0D9488] font-bold text-sm mb-2">
          <Zap className="w-5 h-5 fill-[#0D9488]" /> ShopMini Điện Máy
        </div>
        <h2 className="text-xl font-bold text-slate-900">Đăng ký tài khoản mới</h2>
        <p className="text-xs text-slate-500 mt-1">
          Tạo tài khoản khách hàng để mua sắm và nhận ưu đãi Voucher
        </p>

        {error && (
          <div className="mt-4 p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Họ và tên</label>
            <input
              type="text"
              required
              value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              placeholder="Nguyễn Văn An"
              className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm focus:border-[#0D9488] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Email</label>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="email@example.com"
              className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm focus:border-[#0D9488] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Số điện thoại</label>
            <input
              type="tel" pattern="[+]?[0-9 ]{9,16}" title="Nhập số điện thoại hợp lệ"
              required
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="0901234567"
              className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm focus:border-[#0D9488] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Mật khẩu</label>
            <input
              type="password"
              required
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="Tối thiểu 6 ký tự"
              className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm focus:border-[#0D9488] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Xác nhận mật khẩu
            </label>
            <input
              type="password"
              required
              value={form.confirmPassword}
              onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
              placeholder="Nhập lại mật khẩu"
              className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm focus:border-[#0D9488] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-[#0D9488] hover:bg-[#0F766E] text-white font-bold py-2.5 rounded-lg text-sm transition shadow-sm disabled:opacity-60 mt-2"
          >
            {submitting ? 'Đang tạo tài khoản...' : 'ĐĂNG KÝ'}
          </button>
        </form>

        <div className="mt-4 pt-4 border-t border-slate-100 text-center text-xs text-slate-500">
          Đã có tài khoản?{' '}
          <Link to="/login" state={location.state} className="font-bold text-[#0D9488] hover:underline">
            Đăng nhập
          </Link>
        </div>
      </div>
    </div>
  );
}
