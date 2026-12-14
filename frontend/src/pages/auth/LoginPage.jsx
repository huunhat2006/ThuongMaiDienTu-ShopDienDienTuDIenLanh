import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { Eye, EyeOff, Zap, ShieldCheck, Info } from 'lucide-react';
import { storefrontApi } from '../../api/storefrontApi.js';
import { setCredentials } from '../../store/authSlice.js';
import { fetchCart } from '../../store/cartSlice.js';
import { hasAdminRole } from '../../utils/jwt.js';
import { useToast } from '../../components/common/ToastProvider.jsx';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { showToast } = useToast();

  const infoMessage = location.state?.infoMessage;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const data = await storefrontApi.login({ email: email.trim(), password });
      const isAdmin = hasAdminRole(data.accessToken, data.user);
      const fromPath = location.state?.from?.pathname;
      const fromFull = fromPath ? `${fromPath}${location.state.from.search || ''}` : null;

      let target;
      if (isAdmin) {
        target = fromFull && fromPath.startsWith('/admin') ? fromFull : '/admin';
      } else {
        target = fromFull && !fromPath.startsWith('/admin') ? fromFull : '/';
      }

      dispatch(setCredentials(data));
      dispatch(fetchCart());
      showToast('Đăng nhập thành công!');
      navigate(target, { replace: true });
    } catch (err) {
      setError(err?.message || 'Đăng nhập thất bại, vui lòng kiểm tra lại.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-120px)] bg-gradient-to-br from-[#0D9488] via-[#0F766E] to-[#115E59] py-10 px-4 flex items-center">
      <div className="max-w-5xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Left Promo Column */}
        <div className="lg:col-span-6 text-white space-y-5 hidden lg:block pr-6">
          <div className="inline-flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-white text-[#0D9488] flex items-center justify-center shadow">
              <Zap className="w-7 h-7 fill-[#0D9488]" />
            </div>
            <div>
              <div className="text-2xl font-extrabold">ShopMini Điện Máy</div>
              <div className="text-teal-100 text-xs">Điện • Điện tử • Điện lạnh Chính hãng</div>
            </div>
          </div>

          <h1 className="text-3xl font-extrabold leading-snug">
            Mua sắm thiết bị điện máy thông minh với trợ lý AI đánh giá
          </h1>
          <ul className="space-y-2.5 text-sm text-teal-50">
            <li className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-teal-200" /> Đồng bộ giỏ hàng & sổ địa chỉ đa thiết bị
            </li>
            <li className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-teal-200" /> Săn Voucher giảm giá & thanh toán VNPay / MoMo
            </li>
            <li className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-teal-200" /> Theo dõi đơn hàng & đánh giá sản phẩm đã mua
            </li>
          </ul>
        </div>

        {/* Right Form Card */}
        <div className="lg:col-span-6">
          <div className="bg-white rounded-xl shadow-2xl p-6 sm:p-8 max-w-md mx-auto">
            <h2 className="text-xl font-bold text-slate-900">Đăng nhập</h2>
            <p className="text-xs text-slate-500 mt-1">
              Chào mừng bạn quay lại ShopMini Điện Máy
            </p>

            {infoMessage && (
              <div className="mt-4 p-3 rounded-lg bg-[#F0FDFA] border border-teal-200 text-xs text-teal-800 flex items-start gap-2">
                <Info className="w-4 h-4 text-[#0D9488] shrink-0 mt-0.5" />
                <span>{infoMessage}</span>
              </div>
            )}

            {error && (
              <div className="mt-4 p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Email đăng nhập
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="khach1@shopmini.vn"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:border-[#0D9488] focus:ring-2 focus:ring-teal-100 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Mật khẩu
                </label>
                <div className="relative">
                  <input
                    type={showPwd ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Nhập mật khẩu"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm pr-10 focus:border-[#0D9488] focus:ring-2 focus:ring-teal-100 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPwd((p) => !p)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-[#0D9488] hover:bg-[#0F766E] text-white font-bold py-2.5 rounded-lg text-sm transition shadow-sm disabled:opacity-60"
              >
                {submitting ? 'Đang xử lý...' : 'ĐĂNG NHẬP'}
              </button>
            </form>

            {/* Quick Demo Account Helper */}
            <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between text-xs">
              <span className="text-slate-500">Chưa có tài khoản?</span>
              <Link
                to="/register"
                state={location.state}
                className="font-bold text-[#EE4D2D] hover:underline"
              >
                Đăng ký ngay
              </Link>
            </div>

            <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  setEmail('khach1@shopmini.vn');
                  setPassword('secret');
                }}
                className="py-2 px-2 rounded-lg border border-dashed border-teal-300 bg-[#F0FDFA] text-[#0D9488] text-xs font-semibold hover:bg-teal-100 transition"
              >
                Demo Khách hàng (→ Trang bán hàng)
              </button>
              <button
                type="button"
                onClick={() => {
                  setEmail('admin@shopmini.vn');
                  setPassword('secret');
                }}
                className="py-2 px-2 rounded-lg border border-dashed border-orange-300 bg-orange-50 text-[#EE4D2D] text-xs font-semibold hover:bg-orange-100 transition"
              >
                Demo Admin (→ Trang Quản trị)
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
