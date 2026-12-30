import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  PhoneCall,
  ShieldCheck,
  Search,
  ShoppingCart,
  ChevronDown,
  User,
  Package,
  MapPin,
  LogOut,
  Zap,
  LayoutDashboard,
} from 'lucide-react';
import { logout } from '../../store/authSlice.js';
import { clearCartLocal } from '../../store/cartSlice.js';
import { hasAdminRole } from '../../utils/jwt.js';
const POPULAR_KEYWORDS = [
  'Điều hòa Inverter 1.5HP',
  'Tủ lạnh Side by Side',
  'Smart TV 4K',
  'Máy giặt cửa ngang',
  'Máy lọc không khí HEPA',
];
import { formatVnd } from '../../utils/formatCurrency.js';

export default function Header() {
  const [keyword, setKeyword] = useState('');
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [miniCartOpen, setMiniCartOpen] = useState(false);

  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { isAuthenticated, accessToken, user } = useSelector((state) => state.auth);
  const { items: cartItems } = useSelector((state) => state.cart);
  const isAdmin = isAuthenticated && hasAdminRole(accessToken, user);

  const totalSkuCount = cartItems.length;

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const trimmed = keyword.trim();
    navigate(trimmed ? `/products?keyword=${encodeURIComponent(trimmed)}` : '/products');
  };

  const handleCartClick = (e) => {
    if (!isAuthenticated) {
      e.preventDefault();
      navigate('/login', {
        state: {
          from: { pathname: '/cart' },
          infoMessage: 'Vui lòng đăng nhập để xem và đồng bộ giỏ hàng của bạn.',
        },
      });
    }
  };

  const handleLogout = () => {
    dispatch(logout());
    dispatch(clearCartLocal());
    setUserMenuOpen(false);
    navigate('/');
  };

  const initials = (user?.fullName || user?.email || 'U')
    .split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <header className="sticky top-0 z-40 bg-gradient-to-b from-[#0D9488] to-[#14B8A6] text-white shadow-md">
      {/* Top Bar */}
      <div className="border-b border-white/15 bg-black/5">
        <div className="max-w-7xl mx-auto px-4 py-1.5 flex flex-wrap items-center justify-between text-xs gap-2">
          <div className="flex items-center gap-4 text-teal-50">
            <span className="inline-flex items-center gap-1 font-medium">
              <PhoneCall className="w-3.5 h-3.5" /> Hotline: 1900 6868 (8:00 - 21:00)
            </span>
            <span className="hidden sm:inline-flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5" /> Bảo hành chính hãng 100% • Lắp đặt miễn phí
            </span>
          </div>

          <div className="flex items-center gap-3">
            {!isAuthenticated ? (
              <>
                <Link to="/register" className="hover:text-teal-100 font-medium">
                  Đăng ký
                </Link>
                <span className="text-white/40">|</span>
                <Link to="/login" className="hover:text-teal-100 font-medium">
                  Đăng nhập
                </Link>
              </>
            ) : (
              <div
                className="relative"
                onMouseEnter={() => setUserMenuOpen(true)}
                onMouseLeave={() => setUserMenuOpen(false)}
              >
                <button
                  type="button"
                  onClick={() => setUserMenuOpen((prev) => !prev)}
                  className="inline-flex items-center gap-2 py-0.5 px-2 rounded-full hover:bg-white/15 transition"
                >
                  <span className="w-5 h-5 rounded-full bg-white text-[#0D9488] font-bold text-[11px] flex items-center justify-center">
                    {initials}
                  </span>
                  <span className="font-medium max-w-[140px] truncate">
                    {user?.fullName || user?.email}
                  </span>
                  <ChevronDown className="w-3.5 h-3.5" />
                </button>

                {userMenuOpen && (
                  <div className="absolute right-0 top-full pt-1 w-48 z-50">
                    <div className="bg-white text-slate-800 rounded-lg shadow-xl border border-slate-100 py-1.5 text-sm">
                      <Link
                        to="/account?tab=profile"
                        onClick={() => setUserMenuOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2 hover:bg-[#F0FDFA] hover:text-[#0D9488]"
                      >
                        <User className="w-4 h-4" /> Hồ sơ cá nhân
                      </Link>
                      <Link
                        to="/account?tab=orders"
                        onClick={() => setUserMenuOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2 hover:bg-[#F0FDFA] hover:text-[#0D9488]"
                      >
                        <Package className="w-4 h-4" /> Đơn mua
                      </Link>
                      <Link
                        to="/account?tab=addresses"
                        onClick={() => setUserMenuOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2 hover:bg-[#F0FDFA] hover:text-[#0D9488]"
                      >
                        <MapPin className="w-4 h-4" /> Sổ địa chỉ
                      </Link>
                      {isAdmin && (
                        <Link
                          to="/admin"
                          onClick={() => setUserMenuOpen(false)}
                          className="flex items-center gap-2.5 px-4 py-2 font-semibold text-[#0D9488] bg-[#F0FDFA]/70 hover:bg-[#F0FDFA]"
                        >
                          <LayoutDashboard className="w-4 h-4" /> Kênh Quản trị Admin
                        </Link>
                      )}
                      <hr className="my-1 border-slate-100" />
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2.5 px-4 py-2 text-left text-red-600 hover:bg-red-50"
                      >
                        <LogOut className="w-4 h-4" /> Đăng xuất
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Main Search & Cart Bar */}
      <div className="max-w-7xl mx-auto px-4 py-3 flex items-center gap-4 md:gap-8">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2.5 shrink-0 group">
          <div className="w-10 h-10 rounded-xl bg-white text-[#0D9488] flex items-center justify-center shadow-sm group-hover:scale-105 transition">
            <Zap className="w-6 h-6 fill-[#0D9488]" />
          </div>
          <div className="leading-tight">
            <div className="text-xl font-extrabold tracking-tight">ShopMini</div>
            <div className="text-[11px] text-teal-100 hidden sm:block">
              Điện • Điện tử • Điện lạnh
            </div>
          </div>
        </Link>

        {/* Center Search */}
        <div className="flex-1 max-w-3xl">
          <form
            onSubmit={handleSearchSubmit}
            className="flex items-center bg-white rounded-md p-1 shadow-sm"
          >
            <input
              type="text"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="Tìm điều hòa Inverter 1.5HP, tủ lạnh Side by Side, Smart TV 4K..."
              className="flex-1 px-3 py-1.5 text-sm text-slate-800 placeholder-slate-400 focus:outline-none"
            />
            <button
              type="submit"
              aria-label="Tìm kiếm"
              className="bg-[#0D9488] hover:bg-[#0F766E] text-white px-5 py-1.5 rounded flex items-center gap-1.5 text-sm font-medium transition"
            >
              <Search className="w-4 h-4" />
              <span className="hidden sm:inline">Tìm</span>
            </button>
          </form>

          {/* Popular Keywords */}
          <div className="hidden md:flex items-center gap-3 mt-1.5 text-[11px] text-teal-50/95 overflow-x-auto no-scrollbar">
            {POPULAR_KEYWORDS.map((kw) => (
              <Link
                key={kw}
                to={`/products?keyword=${encodeURIComponent(kw)}`}
                className="hover:text-white hover:underline whitespace-nowrap"
              >
                {kw}
              </Link>
            ))}
          </div>
        </div>

        {/* Cart Icon + Mini-cart */}
        <div
          className="relative shrink-0"
          onMouseEnter={() => setMiniCartOpen(true)}
          onMouseLeave={() => setMiniCartOpen(false)}
        >
          <Link
            to="/cart"
            onClick={handleCartClick}
            className="relative inline-flex items-center justify-center p-2.5 rounded-lg hover:bg-white/15 transition"
            aria-label="Giỏ hàng"
          >
            <ShoppingCart className="w-7 h-7" />
            {isAuthenticated && totalSkuCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-[20px] h-5 px-1 rounded-full bg-[#0D9488] text-white text-[11px] font-bold flex items-center justify-center border-2 border-[#14B8A6]">
                {totalSkuCount}
              </span>
            )}
          </Link>

          {/* Mini-cart Hover Popover */}
          {miniCartOpen && (
            <div className="hidden md:block absolute right-0 top-full pt-2 w-96 z-50">
              <div className="bg-white text-slate-800 rounded-xl shadow-2xl border border-slate-100 overflow-hidden">
                {!isAuthenticated ? (
                  <div className="p-6 text-center">
                    <ShoppingCart className="w-10 h-10 text-[#0D9488] mx-auto mb-2 opacity-80" />
                    <p className="text-sm text-slate-600 mb-3">
                      Đăng nhập để xem giỏ hàng đồng bộ và áp dụng mã giảm giá.
                    </p>
                    <Link
                      to="/login"
                      state={{ from: { pathname: '/cart' } }}
                      className="inline-block bg-[#0D9488] hover:bg-[#0F766E] text-white px-4 py-2 rounded-lg text-sm font-semibold"
                    >
                      Đăng nhập ngay
                    </Link>
                  </div>
                ) : cartItems.length === 0 ? (
                  <div className="p-6 text-center text-sm text-slate-500">
                    Chưa có sản phẩm nào trong giỏ hàng.
                  </div>
                ) : (
                  <div>
                    <div className="px-4 py-2.5 bg-[#F0FDFA] border-b border-teal-100 text-xs font-semibold text-[#0D9488]">
                      Sản phẩm mới thêm ({cartItems.length} SKU)
                    </div>
                    <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
                      {cartItems.slice(0, 5).map((item) => (
                        <Link
                          key={item.id}
                          to={`/products/${item.productSlug}`}
                          className="flex items-center gap-3 px-4 py-2.5 hover:bg-slate-50"
                        >
                          <img
                            src={item.image}
                            alt={item.productName}
                            className="w-12 h-12 rounded border border-slate-200 object-cover shrink-0"
                          />
                          <div className="flex-1 min-w-0">
                            <div className="text-xs font-medium text-slate-800 truncate">
                              {item.productName}
                            </div>
                            <div className="text-[11px] text-slate-500 truncate">
                              {item.variantName} × {item.quantity}
                            </div>
                          </div>
                          <div className="text-xs font-bold text-[#EE4D2D] shrink-0">
                            {formatVnd(item.unitPrice)}
                          </div>
                        </Link>
                      ))}
                    </div>
                    <div className="p-3 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
                      <span className="text-xs text-slate-500">
                        {cartItems.length > 5 ? `+${cartItems.length - 5} SKU khác` : 'Đồng bộ máy chủ'}
                      </span>
                      <Link
                        to="/cart"
                        className="bg-[#0D9488] hover:bg-[#0F766E] text-white px-4 py-1.5 rounded text-xs font-semibold"
                      >
                        Xem Giỏ Hàng
                      </Link>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
