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
import KpiCard from '../../components/admin/KpiCard.jsx';
import StatusBadge from '../../components/admin/StatusBadge.jsx';

export default function AdminDashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminApi.getDashboardStats().then((res) => {
      setData(res);
      setLoading(false);
    });
  }, []);

  if (loading || !data) {
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="bg-white rounded-xl h-28 border border-[#E2E8F0] animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  const { kpis, recentPendingOrders = [], lowStockVariants = [] } = data;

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

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <KpiCard
          title="Tổng doanh thu (Hoàn thành)"
          value={formatVnd(kpis.totalRevenue)}
          subtitle="Từ các đơn COMPLETED"
          icon={DollarSign}
          tone="teal"
        />
        <KpiCard
          title="Đơn hàng chờ xử lý"
          value={kpis.pendingOrdersCount}
          subtitle="PENDING / CONFIRMED"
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
          subtitle="Đánh giá từ khách đã mua"
          icon={MessageSquare}
          tone="indigo"
        />
      </div>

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
    </div>
  );
}
