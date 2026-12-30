import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import ReviewModal from '../pages/customer/ReviewModal.jsx';
import AdminDashboardPage from '../pages/admin/AdminDashboardPage.jsx';
import axiosClient from '../api/axiosClient.js';
import { storefrontApi } from '../api/storefrontApi.js';

const stats = {
  kpis: { totalRevenue: 300000, pendingOrdersCount: 1, lowStockCount: 0, totalReviewsCount: 0 },
  trend: [{ period: '2026-12-30', revenue: 300000, orders: 1 }],
  categories: [{ name: 'Tủ lạnh', revenue: 300000, quantity: 1 }],
  statuses: [{ status: 'COMPLETED', count: 1 }],
  sentiments: [],
};

beforeEach(() => {
  vi.stubGlobal('ResizeObserver', class {
    constructor(callback) { this.callback = callback; }
    observe() { this.callback([{ contentRect: { width: 640, height: 260 } }]); }
    disconnect() {}
    unobserve() {}
  });
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({ width: 640, height: 260 });
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

function dashboard() {
  return render(<MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
    <AdminDashboardPage />
  </MemoryRouter>);
}

it('renders the three charts and sends the selected range', async () => {
  const get = vi.spyOn(axiosClient, 'get').mockResolvedValue(stats);
  const { container } = dashboard();
  await waitFor(() => expect(container.querySelectorAll('.recharts-wrapper')).toHaveLength(3));
  for (const [label, range] of [['7 ngày qua', '7d'], ['12 tháng', '12m'], ['30 ngày qua', '30d']]) {
    fireEvent.click(screen.getByRole('button', { name: label }));
    await waitFor(() => expect(get).toHaveBeenLastCalledWith('/admin/dashboard/stats', { params: { range } }));
  }
});

it('can retry a failed request and displays empty charts without fake transactions', async () => {
  vi.spyOn(axiosClient, 'get').mockRejectedValueOnce({ status: 500, message: 'Lỗi máy chủ' })
    .mockResolvedValue({ ...stats, trend: [], categories: [], statuses: [] });
  dashboard();
  fireEvent.click(await screen.findByRole('button', { name: 'Thử lại' }));
  expect(await screen.findAllByText(/Chưa có dữ liệu/)).toHaveLength(3);
});

it('does not create an offline order after a server failure', async () => {
  vi.spyOn(axiosClient, 'post').mockRejectedValue({ status: 503 });
  await expect(storefrontApi.createOrder({ items: [], paymentMethod: 'COD' })).rejects.toMatchObject({ status: 503 });
  expect(localStorage.getItem('shopmini_mock_orders')).toBeNull();
});

it('rejects a short review and submits a rating for the correct order', async () => {
  const submit = vi.fn();
  render(<ReviewModal isOpen item={{ productId: 9 }} orderCode="O1" onSubmit={submit} onClose={vi.fn()} />);
  const comment = screen.getByRole('textbox');
  const send = screen.getByRole('button', { name: 'Hoàn thành' });
  fireEvent.change(comment, { target: { value: 'ok' } });
  fireEvent.click(send);
  expect(submit).not.toHaveBeenCalled();
  fireEvent.change(comment, { target: { value: 'Máy chạy rất êm' } });
  fireEvent.click(send);
  await waitFor(() => expect(submit).toHaveBeenCalledWith(expect.objectContaining({ orderCode: 'O1', productId: 9, rating: 5 })));
});
