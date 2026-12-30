import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  DollarSign,
  Clock,
  AlertTriangle,
  MessageSquare,
  ArrowRight,
} from 'lucide-react';
import { adminApi } from '../../api/adminApi.js';
import { formatVnd } from '../../utils/formatCurrency.js';
import DashboardCharts from '../../components/admin/DashboardCharts.jsx';
import KpiCard from '../../components/admin/KpiCard.jsx';
import StatusBadge from '../../components/admin/StatusBadge.jsx';

export default function AdminDashboardPage() {
  const [data, setData] = useState(null);
  const [range, setRange] = useState('30d');
  const [attempt, setAttempt] = useState(0);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setError('');
    setData(null);
    adminApi.getDashboardStats(range)
      .then(result => { if (active) setData(result); })
      .catch(err => { if (active) setError(err.message || 'Không tải được dữ liệu.'); });
    return () => { active = false; };
  }, [range, attempt]);

  const { kpis, recentPendingOrders = [], lowStockVariants = [] } = data || {};

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900">Tổng quan hoạt động</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Theo dõi doanh thu, đơn hàng chờ xử lý và cảnh báo tồn kho SKU theo thời gian thực
          </p>
        </div>
        <Link
          to="/admin/products/new"
          className="bg-[#0D9488] hover:bg-[#0F766E] text-white text-xs font-bold px-4 py-2 rounded-lg shadow-sm transition"
        >
          + Thêm sản phẩm & AI Mô tả
        </Link>
      </div>

      <div className="flex flex-wrap justify-between gap-2 items-center">
        <h2 className="font-semibold text-slate-700">Thống kê bán hàng</h2>
        <div className="flex rounded-xl bg-white border border-slate-200 p-1">
          {[['7d', '7 ngày qua'], ['30d', '30 ngày qua'], ['12m', '12 tháng']].map(([key, label]) => (
            <button key={key} aria-pressed={range === key} onClick={() => setRange(key)}
              className="rounded-lg px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-[#F0FDFA] aria-pressed:bg-[#0D9488] aria-pressed:text-white aria-pressed:hover:bg-[#0F766E]">
              {label}
            </button>
          ))}
        </div>
      </div>
      {error ? (
        <div role="alert" className="bg-white text-center p-10 rounded-xl text-slate-700">
          <p>{error}</p>
          <button onClick={() => setAttempt(n => n + 1)} className="mt-4 rounded-lg px-4 py-2 bg-[#0D9488] hover:bg-[#0F766E] text-white">Thử lại</button>
        </div>
      ) : !data ? (
        <div role="status" aria-label="Đang tải thống kê" className="grid grid-cols-2 sm:grid-cols-4 gap-4 animate-pulse">
          {[1, 2, 3, 4].map(n => <div key={n} className="h-28 bg-white rounded-xl" />)}
          <div className="h-80 bg-white rounded-xl col-span-full" />
          <div className="h-72 bg-white rounded-xl col-span-2" />
          <div className="h-72 bg-white rounded-xl col-span-2" />
        </div>
      ) : <>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <KpiCard
            title="Doanh thu trong kỳ"
            value={formatVnd(kpis.totalRevenue)}
            subtitle="Đơn hoàn thành sau giảm giá"
            icon={DollarSign}
            tone="teal"
          />
          <KpiCard
            title="Đơn hàng chờ xử lý"
            value={kpis.pendingOrdersCount}
            subtitle="Hiện tại, gồm cả đơn đã xác nhận"
            icon={Clock}
            tone="amber"
          />
          <KpiCard
            title="SKU sắp hết hàng"
            value={kpis.lowStockCount}
            subtitle="Tồn kho ≤ 5 sản phẩm"
            icon={AlertTriangle}
            tone="rose"
          />
          <KpiCard
            title="Tổng số đánh giá"
            value={kpis.totalReviewsCount}
            subtitle="Tất cả thời gian"
            icon={MessageSquare}
            tone="indigo"
          />
        </div>

        <DashboardCharts data={data} />
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
          <section className="xl:col-span-7 bg-white rounded-xl border border-[#E2E8F0] shadow-sm overflow-hidden">
            <div className="px-5 py-3.5 border-b border-[#E2E8F0] flex items-center justify-between">
              <h2 className="font-bold text-slate-900 text-sm">Đơn hàng mới nhất cần xử lý</h2>
              <Link
                to="/admin/orders"
                className="text-xs font-semibold text-[#0D9488] hover:underline inline-flex items-center gap-1"
              >
                Xem tất cả <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 text-xs text-slate-500 border-b border-[#E2E8F0]">
                  <tr>
                    <th className="px-4 py-2.5 text-left font-semibold">Mã đơn</th>
                    <th className="px-4 py-2.5 text-left font-semibold">Thanh toán</th>
                    <th className="px-4 py-2.5 text-right font-semibold">Tổng tiền</th>
                    <th className="px-4 py-2.5 text-left font-semibold">Trạng thái</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {recentPendingOrders.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="px-4 py-8 text-center text-xs text-slate-500">
                        Không có đơn hàng đang chờ xử lý.
                      </td>
                    </tr>
                  ) : (
                    recentPendingOrders.map((ord) => (
                      <tr key={ord.orderCode} className="hover:bg-slate-50/80">
                        <td className="px-4 py-3 font-bold text-[#0D9488] text-xs">{ord.orderCode}</td>
                        <td className="px-4 py-3 text-xs text-slate-600">
                          {ord.paymentMethod} • {ord.paymentStatus}
                        </td>
                        <td className="px-4 py-3 text-right font-bold text-slate-900 text-xs">
                          {formatVnd(ord.totalAmount)}
                        </td>
                        <td className="px-4 py-3">
                          <StatusBadge status={ord.orderStatus} />
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>

          <section className="xl:col-span-5 bg-white rounded-xl border border-[#E2E8F0] shadow-sm overflow-hidden">
            <div className="px-5 py-3.5 border-b border-[#E2E8F0] flex items-center justify-between">
              <h2 className="font-bold text-slate-900 text-sm">Cảnh báo biến thể SKU sắp hết</h2>
              <Link
                to="/admin/products"
                className="text-xs font-semibold text-[#0D9488] hover:underline inline-flex items-center gap-1"
              >
                Quản lý SKU <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 text-xs text-slate-500 border-b border-[#E2E8F0]">
                  <tr>
                    <th className="px-4 py-2.5 text-left font-semibold">SKU / Sản phẩm</th>
                    <th className="px-4 py-2.5 text-right font-semibold">Tồn kho</th>
                    <th className="px-4 py-2.5 text-right font-semibold">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {lowStockVariants.length === 0 ? (
                    <tr>
                      <td colSpan={3} className="px-4 py-8 text-center text-xs text-slate-500">
                        Tất cả SKU đều đang có tồn kho an toàn.
                      </td>
                    </tr>
                  ) : (
                    lowStockVariants.map((item) => (
                      <tr key={item.skuCode} className="hover:bg-slate-50/80">
                        <td className="px-4 py-2.5">
                          <div className="text-xs font-mono font-bold text-slate-800">{item.skuCode}</div>
                          <div className="text-[11px] text-slate-500 line-clamp-1">
                            {item.productName} ({item.variantName})
                          </div>
                        </td>
                        <td className="px-4 py-2.5 text-right">
                          <span
                            className={`inline-block px-2 py-0.5 rounded-full text-xs font-bold ${
                              item.stockQuantity === 0
                                ? 'bg-red-50 text-red-600'
                                : 'bg-amber-50 text-amber-700'
                            }`}
                          >
                            {item.stockQuantity}
                          </span>
                        </td>
                        <td className="px-4 py-2.5 text-right">
                          <Link
                            to={`/admin/products/${item.productId}/edit`}
                            className="text-xs font-semibold text-[#0D9488] hover:underline"
                          >
                            Nhập kho
                          </Link>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      </>}
    </div>
  );
}
