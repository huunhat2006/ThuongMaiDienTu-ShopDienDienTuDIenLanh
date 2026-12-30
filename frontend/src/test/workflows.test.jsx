import AppRouter from '../routes/AppRouter.jsx';
import PaymentResultPage from '../pages/customer/PaymentResultPage.jsx';
import { afterEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { MemoryRouter, Outlet, Route, Routes } from 'react-router-dom';
import { adminApi } from '../api/adminApi.js';
import { storefrontApi } from '../api/storefrontApi.js';
import { ToastProvider } from '../components/common/ToastProvider.jsx';
import AiDescriptionGenerator from '../components/admin/AiDescriptionGenerator.jsx';
import TechSpecFilterSidebar from '../components/product/TechSpecFilterSidebar.jsx';
import CartPage from '../pages/customer/CartPage.jsx';
import ProtectedRoute from '../routes/ProtectedRoute.jsx';
import cart, { fetchCart } from '../store/cartSlice.js';

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

const future = { v7_startTransition: true, v7_relativeSplatPath: true };

function assistant(onApplyDraft) {
  render(<ToastProvider>
    <AiDescriptionGenerator productName="Máy lạnh" specsJson={{ inverter: true }} onApplyDraft={onApplyDraft} />
  </ToastProvider>);
  fireEvent.change(screen.getByRole('combobox'), { target: { value: 'THAN_THIEN' } });
  fireEvent.click(screen.getByRole('button', { name: 'Tạo mô tả bằng AI' }));
}

it('sanitizes HTML and applies only the regenerated field to a draft', async () => {
  const generate = vi.spyOn(adminApi, 'generateAiDescription').mockResolvedValue({
    title_seo: 'Tên cũ', short_description: 'Mô tả ban đầu',
    detailed_description_html: '<p onclick="bad()">An toàn</p><script>bad()</script>',
  });
  const retry = vi.spyOn(adminApi, 'regenerateAiField').mockResolvedValue({ text_value: 'Tên mới' });
  const apply = vi.fn();
  assistant(apply);
  expect(await screen.findByText('An toàn')).toBeTruthy();
  expect(generate).toHaveBeenCalledWith(expect.objectContaining({ toneOfVoice: 'THAN_THIEN', specsJson: { inverter: true } }));
  fireEvent.change(screen.getByDisplayValue('Mô tả ban đầu'), { target: { value: 'Giữ phần này' } });
  fireEvent.click(screen.getAllByTitle('Tạo lại phần này')[0]);
  fireEvent.click(screen.getByRole('button', { name: 'Chạy lại' }));
  expect(await screen.findByDisplayValue('Tên mới')).toBeTruthy();
  expect(retry).toHaveBeenCalledWith(expect.objectContaining({ targetField: 'title_seo' }));
  fireEvent.click(screen.getByRole('button', { name: /Áp dụng vào sản phẩm/ }));
  expect(apply).toHaveBeenCalledWith(expect.objectContaining({
    title_seo: 'Tên mới', short_description: 'Giữ phần này', detailed_description_html: '<p>An toàn</p>',
  }));
});

it('offers manual editing without applying content on Gemini failure', async () => {
  vi.spyOn(adminApi, 'generateAiDescription').mockRejectedValue({ message: 'Quá hạn' });
  const apply = vi.fn();
  assistant(apply);
  expect(await screen.findByText(/nhập thủ công/)).toBeTruthy();
  expect(apply).not.toHaveBeenCalled();
});

it('distinguishes failed cart sync from an empty cart and retries', async () => {
  vi.spyOn(storefrontApi, 'getCart').mockRejectedValueOnce(new Error('Mất mạng')).mockResolvedValue({ items: [] });
  const store = configureStore({ reducer: { cart } });
  await store.dispatch(fetchCart());
  render(<Provider store={store}><MemoryRouter future={future}><ToastProvider><CartPage /></ToastProvider></MemoryRouter></Provider>);
  expect(screen.queryByText('Giỏ hàng của bạn còn trống')).toBeNull();
  fireEvent.click(screen.getByRole('button', { name: 'Thử lại' }));
  expect(await screen.findByText('Giỏ hàng của bạn còn trống')).toBeTruthy();
});

it('uses server category filter keys', () => {
  const categories = [{ id: 4, name: 'Máy lạnh', filterKeys: ['power_hp', 'gas_type'] }];
  render(<MemoryRouter future={future}><Routes>
    <Route element={<Outlet context={{ categories, brands: [] }} />}>
      <Route index element={<TechSpecFilterSidebar filters={{ categoryId: 4 }} />} />
    </Route>
  </Routes></MemoryRouter>);
  expect(screen.getAllByText(/R32/).length).toBeGreaterThan(0);
  expect(screen.queryByText(/Inverter/i)).toBeNull();
});

it('redirects an expired session before rendering a protected page', () => {
  const store = configureStore({ reducer: () => ({ auth: { isAuthenticated: true, accessToken: 'a.eyJleHAiOjF9.b' } }) });
  render(<Provider store={store}><MemoryRouter future={future}><Routes>
    <Route element={<ProtectedRoute />}><Route index element={<span>Giỏ hàng</span>} /></Route>
    <Route path="/login" element={<span>Đăng nhập</span>} />
  </Routes></MemoryRouter></Provider>);
  expect(screen.getByText('Đăng nhập')).toBeTruthy();
});

it('waits for the order API even when the return URL reports success', async () => {
  const get = vi.spyOn(storefrontApi, 'getOrder').mockResolvedValue({
    orderCode: 'OD10', orderStatus: 'PENDING_PAYMENT', paymentStatus: 'UNPAID', paymentMethod: 'VNPAY',
  });
  render(<MemoryRouter future={future} initialEntries={['/payment/vnpay-return?vnp_ResponseCode=00&vnp_TxnRef=OD10']}>
    <PaymentResultPage />
  </MemoryRouter>);
  expect(await screen.findByText('Đang chờ xác nhận thanh toán')).toBeTruthy();
  expect(get).toHaveBeenCalledWith('OD10');
  expect(screen.queryByText('Thanh toán trực tuyến thành công!')).toBeNull();
});

it.each(['/', '/products?categoryId=1'])('passes live catalog context through public routes at %s', async path => {
  const categories = [{ id: 1, name: 'Máy lạnh thử nghiệm', slug: 'dieu-hoa', filterKeys: ['power_hp'] }];
  vi.spyOn(storefrontApi, 'getCategories').mockResolvedValue(categories);
  vi.spyOn(storefrontApi, 'getBrands').mockResolvedValue([]);
  vi.spyOn(storefrontApi, 'getProducts').mockResolvedValue({
    items: [{ id: 1, name: 'Điều hòa mẫu', slug: 'dieu-hoa-mau', variants: [
      { id: 3, stockQuantity: 2, salePrice: 10000000, originalPrice: 11000000 },
    ] }], totalElements: 1, totalPages: 1,
  });
  const store = configureStore({ reducer: { cart, auth: () => ({ isAuthenticated: false }) } });
  const { container } = render(<Provider store={store}><MemoryRouter future={future} initialEntries={[path]}>
    <ToastProvider><AppRouter /></ToastProvider>
  </MemoryRouter></Provider>);
  expect(await screen.findByText('Điều hòa mẫu')).toBeTruthy();
  expect(container.textContent).toContain('Máy lạnh thử nghiệm');
  expect(container.querySelector('a[href="/products/dieu-hoa-mau?variantId=3"]')).toBeTruthy();
});
