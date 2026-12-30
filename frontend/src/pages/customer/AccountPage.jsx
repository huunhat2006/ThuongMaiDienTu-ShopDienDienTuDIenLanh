import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  User,
  MapPin,
  Package,
  Plus,
  Trash2,
  Star,
  XCircle,
  Eye,
} from 'lucide-react';
import { storefrontApi } from '../../api/storefrontApi.js';
import { updateUserProfile } from '../../store/authSlice.js';
import { formatVnd } from '../../utils/formatCurrency.js';
import { buildProductIllustration } from '../../utils/productIllustrations.js';
import { useToast } from '../../components/common/ToastProvider.jsx';
import Modal from '../../components/common/Modal.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import ReviewModal from './ReviewModal.jsx';

const ORDER_TABS = [
  { key: 'ALL', label: 'Tất cả' },
  { key: 'PENDING_PAYMENT', label: 'Chờ thanh toán' },
  { key: 'PENDING_CONFIRMATION', label: 'Chờ xác nhận' },
  { key: 'SHIPPING_GROUP', label: 'Đang giao' },
  { key: 'COMPLETED', label: 'Hoàn thành' },
  { key: 'CANCELLED', label: 'Đã hủy' },
];

const STATUS_BADGES = {
  PENDING_PAYMENT: { text: 'Chờ thanh toán', cls: 'bg-amber-50 text-amber-700 border-amber-200' },
  PENDING_CONFIRMATION: { text: 'Chờ xác nhận', cls: 'bg-blue-50 text-blue-700 border-blue-200' },
  CONFIRMED: { text: 'Đã xác nhận', cls: 'bg-teal-50 text-[#0D9488] border-teal-200' },
  SHIPPING: { text: 'Đang giao hàng', cls: 'bg-indigo-50 text-indigo-700 border-indigo-200' },
  COMPLETED: { text: 'Hoàn thành', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  CANCELLED: { text: 'Đã hủy', cls: 'bg-slate-100 text-slate-600 border-slate-200' },
  RETURNED: { text: 'Trả hàng', cls: 'bg-rose-50 text-rose-700 border-rose-200' },
};

export default function AccountPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get('tab') || 'orders';

  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { showToast } = useToast();

  // Profile state
  const [profileForm, setProfileForm] = useState({
    fullName: user?.fullName || '',
    phone: user?.phone || '',
  });

  // Address Book state
  const [addresses, setAddresses] = useState([]);
  const [addrModal, setAddrModal] = useState(false);
  const [editingAddr, setEditingAddr] = useState({
    id: null,
    recipientName: '',
    phone: '',
    addressDetail: '',
    isDefault: false,
  });

  // Orders state
  const [orders, setOrders] = useState([]);
  const [orderTab, setOrderTab] = useState('ALL');
  const [detailOrder, setDetailOrder] = useState(null);
  const [reviewTarget, setReviewTarget] = useState(null);

  useEffect(() => {
    storefrontApi.getProfile().then((p) => {
      setProfileForm({ fullName: p.fullName || '', phone: p.phone || '' });
    }).catch(err => showToast(err.message, 'error'));
    storefrontApi.getAddresses().then(setAddresses).catch(err => showToast(err.message, 'error'));
    storefrontApi.getOrders().then(setOrders).catch(err => showToast(err.message, 'error'));
  }, []);

  const handleSaveProfile = async (e) => {
    try {
      e.preventDefault();
      const updated = await storefrontApi.updateProfile(profileForm);
      dispatch(updateUserProfile(updated));
      showToast('Cập nhật hồ sơ cá nhân thành công!');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleSaveAddress = async (e) => {
    e.preventDefault();
    try {
      const updated = await storefrontApi.saveAddress(editingAddr);
      setAddresses(updated);
      setAddrModal(false);
      showToast('Đã lưu địa chỉ nhận hàng.');
    } catch (err) {
      showToast(err?.message || 'Không thể lưu địa chỉ.', 'error');
    }
  };

  const handleDeleteAddress = async (id) => {
    try {
      const updated = await storefrontApi.deleteAddress(id);
      setAddresses(updated);
      showToast('Đã xóa địa chỉ.', 'info');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleSetDefaultAddr = async (id) => {
    try {
      const updated = await storefrontApi.setDefaultAddress(id);
      setAddresses(updated);
      showToast('Đã đặt làm địa chỉ mặc định.');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleCancelOrder = async (orderCode) => {
    try {
      if (!window.confirm(`Xác nhận hủy đơn hàng ${orderCode}?`)) return;
      await storefrontApi.cancelOrder(orderCode);
      const refreshed = await storefrontApi.getOrders();
      setOrders(refreshed);
      showToast(`Đã hủy đơn hàng ${orderCode}.`, 'info');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleSubmitReview = async (payload) => {
    await storefrontApi.submitReview(payload);
    const refreshed = await storefrontApi.getOrders();
    setOrders(refreshed);
    showToast('Cảm ơn bạn đã gửi đánh giá! Dữ liệu sẽ được AI tổng hợp.');
  };

  const filteredOrders = orders.filter((o) => {
    if (orderTab === 'ALL') return true;
    if (orderTab === 'SHIPPING_GROUP') {
      return o.orderStatus === 'CONFIRMED' || o.orderStatus === 'SHIPPING';
    }
    return o.orderStatus === orderTab;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 py-5">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left Sidebar */}
        <aside className="lg:col-span-3">
          <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-4 shadow-sm">
            <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
              <div className="w-11 h-11 rounded-full bg-[#0D9488] text-white font-bold flex items-center justify-center text-base">
                {(user?.fullName || 'U').charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0">
                <div className="font-bold text-slate-900 text-sm truncate">
                  {user?.fullName || 'Khách hàng'}
                </div>
                <div className="text-xs text-slate-500 truncate">{user?.email}</div>
              </div>
            </div>

            <nav className="space-y-1 text-sm">
              {[
                { key: 'profile', label: 'Hồ sơ của tôi', icon: User },
                { key: 'addresses', label: 'Sổ địa chỉ', icon: MapPin },
                { key: 'orders', label: 'Đơn mua', icon: Package },
              ].map((nav) => (
                <button
                  key={nav.key}
                  type="button"
                  onClick={() => setSearchParams({ tab: nav.key })}
                  className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg font-medium transition ${
                    activeTab === nav.key
                      ? 'bg-[#F0FDFA] text-[#0D9488] font-bold'
                      : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <nav.icon className="w-4 h-4" />
                  <span>{nav.label}</span>
                </button>
              ))}
            </nav>
          </div>
        </aside>

        {/* Right Panel */}
        <div className="lg:col-span-9">
          {/* TAB: PROFILE */}
          {activeTab === 'profile' && (
            <section className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-5">
              <div className="border-b border-slate-100 pb-3">
                <h1 className="text-lg font-bold text-slate-900">Hồ sơ cá nhân</h1>
                <p className="text-xs text-slate-500">Quản lý thông tin bảo mật tài khoản</p>
              </div>

              <form onSubmit={handleSaveProfile} className="max-w-lg space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Email</label>
                  <input
                    type="email"
                    disabled
                    value={user?.email || ''}
                    className="w-full px-3.5 py-2 rounded-lg border border-slate-200 bg-slate-50 text-sm text-slate-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Họ và tên
                  </label>
                  <input
                    type="text"
                    required
                    value={profileForm.fullName}
                    onChange={(e) =>
                      setProfileForm({ ...profileForm, fullName: e.target.value })
                    }
                    className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm focus:border-[#0D9488] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Số điện thoại
                  </label>
                  <input
                    type="tel" pattern="[+]?[0-9 ]{9,16}" title="Nhập số điện thoại hợp lệ"
                    value={profileForm.phone}
                    onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm focus:border-[#0D9488] focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="bg-[#0D9488] hover:bg-[#0F766E] text-white px-6 py-2.5 rounded-lg text-sm font-bold"
                >
                  Lưu thay đổi
                </button>
              </form>
            </section>
          )}

          {/* TAB: ADDRESSES */}
          {activeTab === 'addresses' && (
            <section className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div>
                  <h1 className="text-lg font-bold text-slate-900">Địa chỉ của tôi</h1>
                  <p className="text-xs text-slate-500">Lưu tối đa 5 địa chỉ nhận hàng</p>
                </div>
                <button
                  type="button"
                  disabled={addresses.length >= 5}
                  onClick={() => {
                    setEditingAddr({
                      id: null,
                      recipientName: '',
                      phone: '',
                      addressDetail: '',
                      isDefault: false,
                    });
                    setAddrModal(true);
                  }}
                  className="inline-flex items-center gap-1.5 bg-[#0D9488] hover:bg-[#0F766E] text-white px-4 py-2 rounded-lg text-xs font-bold disabled:opacity-50"
                >
                  <Plus className="w-4 h-4" /> Thêm địa chỉ mới
                </button>
              </div>

              <div className="divide-y divide-slate-100">
                {addresses.map((addr) => (
                  <div
                    key={addr.id}
                    className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 text-sm">
                        <strong className="text-slate-900">{addr.recipientName}</strong>
                        <span className="text-slate-400">|</span>
                        <span className="text-slate-600">{addr.phone}</span>
                        {addr.isDefault && (
                          <span className="px-2 py-0.5 text-[11px] font-semibold border border-[#0D9488] text-[#0D9488] rounded">
                            Mặc định
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-600">{addr.addressDetail}</p>
                    </div>

                    <div className="flex items-center gap-2 text-xs shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingAddr(addr);
                          setAddrModal(true);
                        }}
                        className="text-[#0D9488] font-semibold hover:underline"
                      >
                        Cập nhật
                      </button>
                      {!addr.isDefault && (
                        <>
                          <button
                            type="button"
                            onClick={() => handleSetDefaultAddr(addr.id)}
                            className="px-2.5 py-1 rounded border border-slate-300 hover:border-[#0D9488] hover:text-[#0D9488]"
                          >
                            Thiết lập mặc định
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteAddress(addr.id)}
                            className="text-red-500 p-1 hover:bg-red-50 rounded"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* TAB: ORDERS */}
          {activeTab === 'orders' && (
            <div className="space-y-4">
              {/* Shopee Horizontal Status Tabs */}
              <div className="bg-white rounded-xl border border-slate-200 shadow-sm flex overflow-x-auto no-scrollbar">
                {ORDER_TABS.map((t) => (
                  <button
                    key={t.key}
                    type="button"
                    onClick={() => setOrderTab(t.key)}
                    className={`flex-1 min-w-[115px] py-3.5 px-3 text-xs sm:text-sm font-semibold border-b-2 transition whitespace-nowrap ${
                      orderTab === t.key
                        ? 'border-[#0D9488] text-[#0D9488] bg-[#F0FDFA]/40'
                        : 'border-transparent text-slate-600 hover:text-[#0D9488]'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              {filteredOrders.length === 0 ? (
                <EmptyState title="Chưa có đơn hàng nào ở trạng thái này" />
              ) : (
                <div className="space-y-3">
                  {filteredOrders.map((order) => {
                    const badge =
                      STATUS_BADGES[order.orderStatus] || STATUS_BADGES.PENDING_CONFIRMATION;
                    const canCancel = ['PENDING_PAYMENT', 'PENDING_CONFIRMATION'].includes(
                      order.orderStatus
                    );

                    return (
                      <div
                        key={order.orderCode}
                        className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden"
                      >
                        <div className="px-5 py-3 bg-slate-50/70 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs">
                          <div className="flex items-center gap-3">
                            <span className="font-bold text-slate-800">{order.orderCode}</span>
                            <span className="text-slate-400">
                              {new Date(order.createdAt).toLocaleString('vi-VN')}
                            </span>
                            <span className="px-2 py-0.5 rounded bg-white border border-slate-200 font-semibold text-slate-600">
                              {order.paymentMethod} • {order.paymentStatus}
                            </span>
                          </div>
                          <span
                            className={`px-2.5 py-1 rounded-full border font-bold ${badge.cls}`}
                          >
                            {badge.text}
                          </span>
                        </div>

                        <div className="divide-y divide-slate-100 px-5">
                          {order.items.map((item) => (
                            <div
                              key={`${order.orderCode}-${item.variantId}`}
                              className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                            >
                              <div className="flex items-center gap-3">
                                <img
                                  src={buildProductIllustration({
                                    categoryId: item.categoryId || 1,
                                    brandName: item.brandName || 'ShopMini',
                                  })}
                                  alt={item.productNameSnapshot}
                                  className="w-16 h-16 rounded border border-slate-200 object-cover shrink-0"
                                />
                                <div>
                                  <div className="text-sm font-semibold text-slate-800">
                                    {item.productNameSnapshot}
                                  </div>
                                  <div className="text-xs text-slate-500 mt-0.5">
                                    Phân loại: {item.variantNameSnapshot} × {item.quantity}
                                  </div>
                                </div>
                              </div>

                              <div className="flex items-center justify-between sm:justify-end gap-4">
                                <span className="text-sm font-bold text-[#EE4D2D]">
                                  {formatVnd(item.unitPrice)}
                                </span>
                                {order.orderStatus === 'COMPLETED' && (
                                  item.reviewed ? (
                                    <span className="text-xs font-semibold text-[#0D9488] bg-[#F0FDFA] px-2.5 py-1 rounded">
                                      Đã đánh giá ✓
                                    </span>
                                  ) : (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setReviewTarget({ orderCode: order.orderCode, item })
                                      }
                                      className="inline-flex items-center gap-1 bg-[#0D9488] hover:bg-[#0F766E] text-white px-3 py-1.5 rounded text-xs font-bold"
                                    >
                                      <Star className="w-3.5 h-3.5 fill-white" /> Đánh giá
                                    </button>
                                  )
                                )}
                              </div>
                            </div>
                          ))}
                        </div>

                        <div className="px-5 py-3.5 bg-[#F0FDFA]/40 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => setDetailOrder(order)}
                              className="inline-flex items-center gap-1 text-xs font-semibold text-[#0D9488] border border-[#0D9488] px-3 py-1.5 rounded hover:bg-[#F0FDFA]"
                            >
                              <Eye className="w-3.5 h-3.5" /> Chi tiết đơn
                            </button>
                            {canCancel && (
                              <button
                                type="button"
                                onClick={() => handleCancelOrder(order.orderCode)}
                                className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 border border-red-200 px-3 py-1.5 rounded hover:bg-red-50"
                              >
                                <XCircle className="w-3.5 h-3.5" /> Hủy đơn
                              </button>
                            )}
                          </div>

                          <div className="text-sm text-slate-700">
                            Thành tiền:{' '}
                            <strong className="text-lg font-extrabold text-[#EE4D2D] ml-1">
                              {formatVnd(order.totalAmount)}
                            </strong>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Add/Edit Address Modal */}
      <Modal
        isOpen={addrModal}
        onClose={() => setAddrModal(false)}
        title={editingAddr.id ? 'Cập nhật địa chỉ' : 'Thêm địa chỉ mới'}
      >
        <form onSubmit={handleSaveAddress} className="space-y-3">
          <div>
            <label className="block text-xs font-semibold mb-1">Họ tên người nhận</label>
            <input
              type="text"
              required
              value={editingAddr.recipientName}
              onChange={(e) =>
                setEditingAddr({ ...editingAddr, recipientName: e.target.value })
              }
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Số điện thoại</label>
            <input
              type="tel" pattern="[+]?[0-9 ]{9,16}" title="Nhập số điện thoại hợp lệ"
              required
              value={editingAddr.phone}
              onChange={(e) => setEditingAddr({ ...editingAddr, phone: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Địa chỉ chi tiết</label>
            <input
              type="text"
              required
              value={editingAddr.addressDetail}
              onChange={(e) =>
                setEditingAddr({ ...editingAddr, addressDetail: e.target.value })
              }
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
            />
          </div>
          <label className="flex items-center gap-2 text-xs text-slate-700">
            <input
              type="checkbox"
              checked={editingAddr.isDefault}
              onChange={(e) => setEditingAddr({ ...editingAddr, isDefault: e.target.checked })}
              className="rounded text-[#0D9488]"
            />
            Đặt làm địa chỉ mặc định
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setAddrModal(false)}
              className="px-4 py-2 border border-slate-300 rounded-lg text-sm"
            >
              Hủy
            </button>
            <button
              type="submit"
              className="bg-[#0D9488] hover:bg-[#0F766E] text-white px-5 py-2 rounded-lg text-sm font-bold"
            >
              Lưu địa chỉ
            </button>
          </div>
        </form>
      </Modal>

      {/* Order Detail Modal */}
      <Modal
        isOpen={Boolean(detailOrder)}
        onClose={() => setDetailOrder(null)}
        title={`Chi tiết đơn hàng ${detailOrder?.orderCode || ''}`}
      >
        {detailOrder && (
          <div className="space-y-4 text-sm">
            <div className="bg-[#F0FDFA] border border-teal-100 rounded-lg p-3 text-xs space-y-1">
              <div className="font-bold text-[#0D9488]">Địa chỉ nhận hàng (Snapshot)</div>
              <div className="text-slate-700">{detailOrder.shippingAddressSnapshot}</div>
            </div>
            <div className="space-y-2 border-t border-slate-100 pt-3 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500">Tạm tính</span>
                <span>{formatVnd(detailOrder.subtotalAmount)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Giảm giá Voucher</span>
                <span className="text-[#0D9488]">-{formatVnd(detailOrder.discountAmount)}</span>
              </div>
              <div className="flex justify-between font-bold text-sm pt-2 border-t border-slate-100">
                <span>Tổng thanh toán</span>
                <span className="text-[#EE4D2D]">{formatVnd(detailOrder.totalAmount)}</span>
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* Review Modal */}
      <ReviewModal
        isOpen={Boolean(reviewTarget)}
        item={reviewTarget?.item}
        orderCode={reviewTarget?.orderCode}
        onClose={() => setReviewTarget(null)}
        onSubmit={handleSubmitReview}
      />
    </div>
  );
}
