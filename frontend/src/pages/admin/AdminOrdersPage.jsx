import { useEffect, useState } from 'react';
import { Search, Eye, CheckCircle2, Truck, PackageCheck, XCircle, Lock } from 'lucide-react';
import { adminApi } from '../../api/adminApi.js';
import { formatVnd } from '../../utils/formatCurrency.js';
import { useToast } from '../../components/common/ToastProvider.jsx';
import StatusBadge from '../../components/admin/StatusBadge.jsx';
import Modal from '../../components/common/Modal.jsx';

const ORDER_TABS = [
  { key: 'ALL', label: 'Tất cả' },
  { key: 'PENDING_PAYMENT', label: 'Chờ thanh toán' },
  { key: 'PENDING', label: 'Chờ xác nhận' },
  { key: 'CONFIRMED', label: 'Đã xác nhận' },
  { key: 'SHIPPING', label: 'Đang giao' },
  { key: 'COMPLETED', label: 'Hoàn thành' },
  { key: 'CANCELLED', label: 'Đã hủy' },
];

const NEXT_TRANSITIONS = {
  PENDING_PAYMENT: [
    { next: 'CONFIRMED', label: 'Xác nhận đơn', icon: CheckCircle2, cls: 'bg-[#0D9488] hover:bg-[#0F766E] text-white' },
    { next: 'CANCELLED', label: 'Hủy đơn', icon: XCircle, cls: 'border border-red-300 text-red-600 hover:bg-red-50' },
  ],
  PENDING: [
    { next: 'CONFIRMED', label: 'Xác nhận đơn', icon: CheckCircle2, cls: 'bg-[#0D9488] hover:bg-[#0F766E] text-white' },
    { next: 'CANCELLED', label: 'Hủy đơn', icon: XCircle, cls: 'border border-red-300 text-red-600 hover:bg-red-50' },
  ],
  PENDING_CONFIRMATION: [
    { next: 'CONFIRMED', label: 'Xác nhận đơn', icon: CheckCircle2, cls: 'bg-[#0D9488] hover:bg-[#0F766E] text-white' },
    { next: 'CANCELLED', label: 'Hủy đơn', icon: XCircle, cls: 'border border-red-300 text-red-600 hover:bg-red-50' },
  ],
  CONFIRMED: [
    { next: 'SHIPPING', label: 'Chuyển sang Đang giao', icon: Truck, cls: 'bg-[#0D9488] hover:bg-[#0F766E] text-white' },
  ],
  SHIPPING: [
    { next: 'COMPLETED', label: 'Hoàn thành đơn hàng', icon: PackageCheck, cls: 'bg-emerald-600 hover:bg-emerald-700 text-white' },
  ],
  COMPLETED: [],
  CANCELLED: [],
  RETURNED: [],
};

export default function AdminOrdersPage() {
  const { showToast } = useToast();
  const [orders, setOrders] = useState([]);
  const [statusTab, setStatusTab] = useState('ALL');
  const [keyword, setKeyword] = useState('');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [updating, setUpdating] = useState(false);

  const loadOrders = async () => {
    const list = await adminApi.getOrders({ status: statusTab, keyword });
    setOrders(list);
  };

  useEffect(() => {
    loadOrders();
  }, [statusTab, keyword]);

  const handleTransition = async (orderCode, nextStatus) => {
    setUpdating(true);
    try {
      const updated = await adminApi.updateOrderStatus(orderCode, nextStatus);
      setSelectedOrder(updated);
      await loadOrders();
      showToast(`Đơn ${orderCode} đã chuyển sang ${nextStatus}`);
    } catch (err) {
      showToast(err?.message || 'Không thể chuyển trạng thái đơn hàng.', 'error');
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-extrabold text-slate-900">Quản lý Vòng đời Đơn hàng</h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Theo dõi đơn hàng Snapshot và chuyển đổi trạng thái theo State Machine (không thể đảo ngược trạng thái kết thúc)
        </p>
      </div>

      <div className="bg-white rounded-xl border border-[#E2E8F0] shadow-sm overflow-hidden">
        <div className="flex overflow-x-auto no-scrollbar border-b border-[#E2E8F0]">
          {ORDER_TABS.map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => setStatusTab(t.key)}
              className={`px-4 py-3 text-xs sm:text-sm font-bold border-b-2 transition whitespace-nowrap ${
                statusTab === t.key
                  ? 'border-[#0D9488] text-[#0D9488] bg-[#F0FDFA]/50'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="p-4 border-b border-[#E2E8F0]">
          <div className="relative max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Tìm theo mã đơn hàng, tên hoặc SĐT khách hàng..."
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              className="w-full pl-9 pr-3 py-2 rounded-lg border border-[#E2E8F0] text-sm focus:border-[#0D9488] focus:outline-none"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-xs text-slate-500 border-b border-[#E2E8F0]">
              <tr>
                <th className="px-4 py-3 text-left font-semibold">Mã đơn</th>
                <th className="px-4 py-3 text-left font-semibold">Khách hàng & Địa chỉ</th>
                <th className="px-4 py-3 text-left font-semibold">Thanh toán</th>
                <th className="px-4 py-3 text-right font-semibold">Tổng tiền</th>
                <th className="px-4 py-3 text-left font-semibold">Trạng thái đơn</th>
                <th className="px-4 py-3 text-right font-semibold">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {orders.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-xs text-slate-500">
                    Không có đơn hàng nào phù hợp.
                  </td>
                </tr>
              ) : (
                orders.map((ord) => (
                  <tr key={ord.orderCode} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3">
                      <div className="font-bold text-[#0D9488] text-xs">{ord.orderCode}</div>
                      <div className="text-[11px] text-slate-400">
                        {new Date(ord.createdAt).toLocaleString('vi-VN')}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-700 max-w-xs truncate">
                      {ord.shippingAddressSnapshot}
                    </td>
                    <td className="px-4 py-3 text-xs space-y-1">
                      <div className="font-semibold text-slate-700">{ord.paymentMethod}</div>
                      <StatusBadge status={ord.paymentStatus} />
                    </td>
                    <td className="px-4 py-3 text-right font-bold text-slate-900 text-xs">
                      {formatVnd(ord.totalAmount)}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={ord.orderStatus} />
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedOrder(ord)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#E2E8F0] text-xs font-semibold text-[#0D9488] hover:bg-[#F0FDFA]"
                      >
                        <Eye className="w-3.5 h-3.5" /> Chi tiết
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Modal
        isOpen={Boolean(selectedOrder)}
        onClose={() => setSelectedOrder(null)}
        title={`Chi tiết đơn hàng ${selectedOrder?.orderCode || ''}`}
        maxWidth="max-w-2xl"
      >
        {selectedOrder && (
          <div className="space-y-4 text-sm">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="bg-[#F0FDFA] border border-teal-100 rounded-lg p-3 text-xs space-y-1">
                <div className="font-bold text-[#0D9488]">Thông tin nhận hàng (Snapshot)</div>
                <p className="text-slate-700">{selectedOrder.shippingAddressSnapshot}</p>
              </div>
              <div className="bg-slate-50 border border-[#E2E8F0] rounded-lg p-3 text-xs space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-slate-500">Phương thức:</span>
                  <strong>{selectedOrder.paymentMethod}</strong>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500">Thanh toán:</span>
                  <StatusBadge status={selectedOrder.paymentStatus} />
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500">Trạng thái đơn:</span>
                  <StatusBadge status={selectedOrder.orderStatus} />
                </div>
              </div>
            </div>

            <div className="border border-[#E2E8F0] rounded-lg overflow-hidden">
              <table className="w-full text-xs">
                <thead className="bg-slate-50 border-b border-[#E2E8F0] text-slate-600">
                  <tr>
                    <th className="px-3 py-2 text-left">Sản phẩm (Snapshot lúc mua)</th>
                    <th className="px-3 py-2 text-right">Đơn giá</th>
                    <th className="px-3 py-2 text-center">SL</th>
                    <th className="px-3 py-2 text-right">Thành tiền</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {(selectedOrder.items || []).map((item, i) => (
                    <tr key={i}>
                      <td className="px-3 py-2.5">
                        <div className="font-semibold text-slate-800">{item.productNameSnapshot}</div>
                        <div className="text-slate-500">{item.variantNameSnapshot}</div>
                      </td>
                      <td className="px-3 py-2.5 text-right">{formatVnd(item.unitPrice)}</td>
                      <td className="px-3 py-2.5 text-center">{item.quantity}</td>
                      <td className="px-3 py-2.5 text-right font-bold">
                        {formatVnd(item.unitPrice * item.quantity)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="bg-slate-50 rounded-lg p-3 text-xs space-y-1.5">
              <div className="flex justify-between">
                <span className="text-slate-500">Tạm tính</span>
                <span>{formatVnd(selectedOrder.subtotalAmount)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">
                  Chiết khấu Voucher {selectedOrder.voucherCode ? `(${selectedOrder.voucherCode})` : ''}
                </span>
                <span className="text-[#0D9488]">-{formatVnd(selectedOrder.discountAmount)}</span>
              </div>
              <div className="flex justify-between font-bold text-sm pt-1.5 border-t border-slate-200">
                <span>Tổng thanh toán</span>
                <span className="text-[#EE4D2D]">{formatVnd(selectedOrder.totalAmount)}</span>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
              {(NEXT_TRANSITIONS[selectedOrder.orderStatus] || []).length === 0 ? (
                <div className="inline-flex items-center gap-1.5 text-xs text-slate-500">
                  <Lock className="w-4 h-4" /> Đơn hàng đã ở trạng thái kết thúc — không thể chuyển tiếp.
                </div>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {(NEXT_TRANSITIONS[selectedOrder.orderStatus] || []).map((action) => (
                    <button
                      key={action.next}
                      type="button"
                      disabled={updating}
                      onClick={() => handleTransition(selectedOrder.orderCode, action.next)}
                      className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold transition disabled:opacity-50 ${action.cls}`}
                    >
                      <action.icon className="w-4 h-4" /> {action.label}
                    </button>
                  ))}
                </div>
              )}

              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="px-4 py-2 rounded-lg border border-[#E2E8F0] text-xs font-semibold text-slate-600"
              >
                Đóng
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
