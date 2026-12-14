import { useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  LayoutDashboard,
  FolderTree,
  Package,
  ClipboardList,
  Ticket,
  MessageSquareQuote,
  LogOut,
  Menu,
  X,
  Zap,
  ChevronRight,
} from 'lucide-react';
import { logout } from '../../store/authSlice.js';
import { clearCartLocal } from '../../store/cartSlice.js';

const NAV_ITEMS = [
  { to: '/admin', label: 'Tổng quan', icon: LayoutDashboard, end: true },
  { to: '/admin/catalog', label: 'Danh mục & Thương hiệu', icon: FolderTree },
  { to: '/admin/products', label: 'Quản lý Sản phẩm & SKU', icon: Package },
  { to: '/admin/orders', label: 'Quản lý Đơn hàng', icon: ClipboardList },
  { to: '/admin/vouchers', label: 'Mã giảm giá (Voucher)', icon: Ticket },
  { to: '/admin/reviews', label: 'Đánh giá & AI Summary', icon: MessageSquareQuote },
];

function resolveBreadcrumb(pathname) {
  if (pathname === '/admin') return ['Tổng quan'];
  if (pathname.startsWith('/admin/catalog')) return ['Danh mục & Thương hiệu'];
  if (pathname === '/admin/products/new') return ['Quản lý Sản phẩm & SKU', 'Thêm sản phẩm mới'];
  if (pathname.includes('/admin/products/') && pathname.endsWith('/edit')) {
    return ['Quản lý Sản phẩm & SKU', 'Chỉnh sửa sản phẩm'];
  }
  if (pathname.startsWith('/admin/products')) return ['Quản lý Sản phẩm & SKU'];
  if (pathname.startsWith('/admin/orders')) return ['Quản lý Đơn hàng'];
  if (pathname.startsWith('/admin/vouchers')) return ['Mã giảm giá (Voucher)'];
  if (pathname.startsWith('/admin/reviews')) return ['Đánh giá & AI Summary'];
  return ['Quản trị'];
}

export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const breadcrumbs = resolveBreadcrumb(location.pathname);

  const handleLogout = () => {
    dispatch(logout());
    dispatch(clearCartLocal());
    navigate('/login');
  };

  const renderSidebarLinks = () => (
    <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
      {NAV_ITEMS.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.end}
          onClick={() => setSidebarOpen(false)}
          className={({ isActive }) =>
            `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition ${
              isActive
                ? 'bg-[#0D9488] text-white shadow-sm'
                : 'text-slate-600 hover:bg-[#F0FDFA] hover:text-[#0D9488]'
            }`
          }
        >
          <item.icon className="w-4 h-4 shrink-0" />
          <span className="truncate">{item.label}</span>
        </NavLink>
      ))}
    </nav>
  );

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex text-slate-800">
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 bg-white border-r border-[#E2E8F0] z-30">
        <div className="h-16 px-4 border-b border-[#E2E8F0] flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-lg bg-[#0D9488] text-white flex items-center justify-center shadow-sm">
            <Zap className="w-5 h-5 fill-white" />
          </div>
          <div className="leading-tight">
            <div className="font-extrabold text-slate-900 text-sm">ShopMini Seller</div>
            <div className="text-[11px] font-semibold text-[#0D9488]">Điện • Điện tử • Điện lạnh</div>
          </div>
        </div>
        {renderSidebarLinks()}
      </aside>

      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative w-64 max-w-full bg-white h-full flex flex-col shadow-xl z-10">
            <div className="h-16 px-4 border-b border-[#E2E8F0] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-[#0D9488] text-white flex items-center justify-center">
                  <Zap className="w-4 h-4 fill-white" />
                </div>
                <span className="font-bold text-sm text-slate-900">ShopMini Seller</span>
              </div>
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {renderSidebarLinks()}
          </aside>
        </div>
      )}

      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        <header className="sticky top-0 z-20 h-16 bg-white border-b border-[#E2E8F0] px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg border border-[#E2E8F0] text-slate-600 hover:bg-slate-50"
            >
              <Menu className="w-5 h-5" />
            </button>

            <nav className="flex items-center gap-1.5 text-xs sm:text-sm text-slate-500 truncate">
              <Link to="/admin" className="hover:text-[#0D9488] font-medium">
                Admin
              </Link>
              {breadcrumbs.map((crumb) => (
                <span key={crumb} className="inline-flex items-center gap-1.5 truncate">
                  <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span className="font-semibold text-slate-900 truncate">{crumb}</span>
                </span>
              ))}
            </nav>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="hidden md:flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-[#F0FDFA] border border-teal-200 text-[#0D9488] font-bold text-xs flex items-center justify-center">
                {(user?.fullName || 'A').charAt(0).toUpperCase()}
              </div>
              <div className="leading-tight">
                <div className="text-xs font-bold text-slate-800 max-w-[140px] truncate">
                  {user?.fullName || 'Admin'}
                </div>
                <div className="text-[10px] font-semibold text-[#0D9488]">ADMIN</div>
              </div>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-red-600 hover:bg-red-50 border border-transparent hover:border-red-200 transition"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Đăng xuất</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 max-w-[1440px] w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
