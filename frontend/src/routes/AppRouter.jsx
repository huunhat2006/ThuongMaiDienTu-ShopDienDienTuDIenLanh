import { Navigate, Route, Routes } from 'react-router-dom';
import MainLayout from '../components/layout/MainLayout.jsx';
import AdminLayout from '../components/admin/AdminLayout.jsx';
import PublicRoute from './PublicRoute.jsx';
import ProtectedRoute from './ProtectedRoute.jsx';
import AdminRouteGuard from './AdminRouteGuard.jsx';
import HomePage from '../pages/public/HomePage.jsx';
import CatalogPage from '../pages/public/CatalogPage.jsx';
import ProductDetailPage from '../pages/public/ProductDetailPage.jsx';
import LoginPage from '../pages/auth/LoginPage.jsx';
import RegisterPage from '../pages/auth/RegisterPage.jsx';
import ForbiddenPage from '../pages/auth/ForbiddenPage.jsx';
import CartPage from '../pages/customer/CartPage.jsx';
import CheckoutPage from '../pages/customer/CheckoutPage.jsx';
import PaymentResultPage from '../pages/customer/PaymentResultPage.jsx';
import AccountPage from '../pages/customer/AccountPage.jsx';
import { lazy, Suspense } from 'react';
import AdminCatalogPage from '../pages/admin/AdminCatalogPage.jsx';
import AdminProductsPage from '../pages/admin/AdminProductsPage.jsx';
import AdminProductFormPage from '../pages/admin/AdminProductFormPage.jsx';
import AdminOrdersPage from '../pages/admin/AdminOrdersPage.jsx';
import AdminVouchersPage from '../pages/admin/AdminVouchersPage.jsx';
import AdminReviewsPage from '../pages/admin/AdminReviewsPage.jsx';

const AdminDashboardPage = lazy(() => import('../pages/admin/AdminDashboardPage.jsx'));

export default function AppRouter() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route element={<PublicRoute />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/products" element={<CatalogPage />} />
          <Route path="/products/:slug" element={<ProductDetailPage />} />
          <Route path="/payment/:gatewayReturn" element={<PaymentResultPage />} />
          <Route path="/403" element={<ForbiddenPage />} />
        </Route>

        <Route element={<PublicRoute restricted />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
        </Route>

        <Route element={<ProtectedRoute />}>
          <Route path="/cart" element={<CartPage />} />
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/account" element={<AccountPage />} />
          <Route path="/orders" element={<Navigate to="/account?tab=orders" replace />} />
        </Route>
      </Route>

      <Route element={<AdminRouteGuard />}>
        <Route element={<AdminLayout />}>
          <Route path="/admin" element={<Suspense fallback={<div role="status">Đang tải thống kê…</div>}><AdminDashboardPage /></Suspense>} />
          <Route path="/admin/catalog" element={<AdminCatalogPage />} />
          <Route path="/admin/products" element={<AdminProductsPage />} />
          <Route path="/admin/products/new" element={<AdminProductFormPage />} />
          <Route path="/admin/products/:id/edit" element={<AdminProductFormPage />} />
          <Route path="/admin/orders" element={<AdminOrdersPage />} />
          <Route path="/admin/vouchers" element={<AdminVouchersPage />} />
          <Route path="/admin/reviews" element={<AdminReviewsPage />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
