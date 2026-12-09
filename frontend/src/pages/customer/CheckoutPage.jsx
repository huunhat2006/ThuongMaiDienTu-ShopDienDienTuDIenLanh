import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  MapPin,
  Ticket,
  CreditCard,
  Truck,
  CheckCircle2,
  Plus,
  ShieldCheck,
} from 'lucide-react';
import { storefrontApi } from '../../api/storefrontApi.js';
import { fetchCart } from '../../store/cartSlice.js';
import { MOCK_VOUCHERS } from '../../data/mockData.js';
import { formatVnd } from '../../utils/formatCurrency.js';
import { useToast } from '../../components/common/ToastProvider.jsx';
import Modal from '../../components/common/Modal.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';

const PAYMENT_METHODS = [
  {
    id: 'COD',
    title: 'Thanh toán khi nhận hàng (COD)',
    desc: 'Kiểm tra thiết bị khi giao, trả tiền mặt trực tiếp cho nhân viên giao hàng.',
  },
  {
    id: 'VNPAY',
    title: 'Cổng thanh toán VNPay Sandbox',
    desc: 'Thẻ ATM nội địa / QR VNPay xác thực chữ ký bảo mật HMAC-SHA512.',
  },
  {
    id: 'MOMO',
    title: 'Ví điện tử MoMo Sandbox',
    desc: 'Thanh toán nhanh qua ví MoMo môi trường thử nghiệm Sandbox.',
  },
];

export default function CheckoutPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const { items, selectedIds } = useSelector((state) => state.cart);
  const checkoutItems = items.filter(
    (i) => i.stockQuantity > 0 && (selectedIds.length === 0 || selectedIds.includes(i.id))
  );

  const [addresses, setAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState(null);
  const [addrModalOpen, setAddrModalOpen] = useState(false);
  const [newAddr, setNewAddr] = useState({ recipientName: '', phone: '', addressDetail: '', isDefault: false });

  const [voucherInput, setVoucherInput] = useState('');
  const [appliedVoucher, setAppliedVoucher] = useState(null);
  const [voucherError, setVoucherError] = useState('');

  const [paymentMethod, setPaymentMethod] = useState('COD');
  const [submitting, setSubmitting] = useState(false);
  const [sandboxModal, setSandboxModal] = useState(null);

  useEffect(() => {
    storefrontApi.getAddresses().then((list) => {
      setAddresses(list);
      const def = list.find((a) => a.isDefault) || list[0];
      if (def) setSelectedAddressId(def.id);
    });
  }, []);

  if (checkoutItems.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <EmptyState
          title="Chưa có sản phẩm nào được chọn để thanh toán"
          description="Vui lòng chọn ít nhất một biến thể SKU còn hàng trong giỏ hàng."
          action={
            <Link
              to="/cart"
              className="bg-[#0D9488] hover:bg-[#0F766E] text-white px-6 py-2.5 rounded-lg text-sm font-semibold"
            >
              Quay lại giỏ hàng
            </Link>
          }
        />
      </div>
    );
  }

  const subtotalAmount = checkoutItems.reduce((sum, it) => sum + it.unitPrice * it.quantity, 0);
  const discountAmount = appliedVoucher?.discountAmount || 0;
  const totalAmount = Math.max(0, subtotalAmount - discountAmount);
  const activeAddress = addresses.find((a) => a.id === selectedAddressId) || addresses[0];

  const handleApplyVoucher = async (codeOverride) => {
    const code = (codeOverride ?? voucherInput).trim();
    if (!code) return;
    setVoucherError('');
    try {
      const res = await storefrontApi.validateVoucher({ code, subtotalAmount });
      setAppliedVoucher(res);
      setVoucherInput(res.code);
      showToast(`Đã áp dụng mã ${res.code} (-${formatVnd(res.discountAmount)})`);
    } catch (err) {
      setAppliedVoucher(null);
      setVoucherError(err?.message || 'Mã giảm giá không hợp lệ.');
    }
  };

  const handleAddAddress = async (e) => {
    e.preventDefault();
    try {
      const updatedList = await storefrontApi.saveAddress(newAddr);
      setAddresses(updatedList);
      setSelectedAddressId(updatedList[updatedList.length - 1]?.id);
      setNewAddr({ recipientName: '', phone: '', addressDetail: '', isDefault: false });
      setAddrModalOpen(false);
      showToast('Đã thêm địa chỉ nhận hàng mới.');
    } catch (err) {
      showToast(err?.message || 'Không thể lưu địa chỉ.', 'error');
    }
  };

  const handlePlaceOrder = async () => {
    if (!activeAddress) {
      showToast('Vui lòng thêm địa chỉ nhận hàng trước khi đặt đơn.', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const addressSnapshot = `${activeAddress.recipientName} | ${activeAddress.phone} | ${activeAddress.addressDetail}`;
      const res = await storefrontApi.createOrder({
        addressSnapshot,
        items: checkoutItems,
        voucherCode: appliedVoucher?.code || null,
        discountAmount,
        paymentMethod,
      });

      await dispatch(fetchCart());

      if (paymentMethod === 'COD') {
        navigate(
          `/payment/cod-return?orderCode=${encodeURIComponent(res.order.orderCode)}&status=success`
        );
      } else if (res.paymentUrl && res.paymentUrl.startsWith('http')) {
        window.location.href = res.paymentUrl;
      } else {
        setSandboxModal({
          orderCode: res.order.orderCode,
          gateway: paymentMethod,
          amount: totalAmount,
        });
      }
    } catch (err) {
      showToast(err?.message || 'Đặt hàng thất bại, vui lòng thử lại.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSandboxDecision = async (success) => {
    if (!sandboxModal) return;
    await storefrontApi.completeMockSandboxPayment(sandboxModal.orderCode, success);
    const gw = sandboxModal.gateway.toLowerCase();
    navigate(
      `/payment/${gw}-return?orderCode=${encodeURIComponent(sandboxModal.orderCode)}&status=${
        success ? 'success' : 'failed'
      }`
    );
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-5 space-y-4">
      {/* Shopee-style Address Banner */}
      <section className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
        <div className="h-1.5 bg-[repeating-linear-gradient(45deg,#0D9488,#0D9488_16px,#fff_16px,#fff_24px,#EE4D2D_24px,#EE4D2D_40px,#fff_40px,#fff_48px)]" />
        <div className="p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-bold text-[#0D9488] flex items-center gap-2 text-base">
              <MapPin className="w-5 h-5" /> Địa chỉ nhận hàng
            </h2>
            <button
              type="button"
              onClick={() => setAddrModalOpen(true)}
              className="text-xs font-bold text-[#0D9488] hover:underline"
            >
              Thay đổi / Thêm mới
            </button>
          </div>

          {activeAddress ? (
            <div className="flex flex-wrap items-center gap-3 text-sm">
              <span className="font-bold text-slate-900">
                {activeAddress.recipientName} ({activeAddress.phone})
              </span>
              <span className="text-slate-700">{activeAddress.addressDetail}</span>
              {activeAddress.isDefault && (
                <span className="px-2 py-0.5 text-[11px] font-semibold border border-[#0D9488] text-[#0D9488] rounded">
                  Mặc định
                </span>
              )}
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setAddrModalOpen(true)}
              className="text-sm text-[#EE4D2D] font-semibold hover:underline"
            >
              + Thêm địa chỉ giao hàng
            </button>
          )}
        </div>
      </section>

      {/* Product List */}
      <section className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-3">
        <h2 className="font-bold text-slate-900 text-sm uppercase">Sản phẩm đặt mua</h2>
        <div className="divide-y divide-slate-100">
          {checkoutItems.map((item) => (
            <div key={item.id} className="py-3 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3 min-w-0">
                <img
                  src={item.image}
                  alt={item.productName}
                  className="w-14 h-14 rounded border border-slate-200 object-cover shrink-0"
                />
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-slate-800 truncate">
                    {item.productName}
                  </div>
                  <div className="text-xs text-slate-500">
                    Phân loại: {item.variantName} • SL: {item.quantity}
                  </div>
                </div>
              </div>
              <div className="text-sm font-bold text-slate-900 shrink-0">
                {formatVnd(item.unitPrice * item.quantity)}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Voucher & Payment Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Voucher */}
        <section className="lg:col-span-5 bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-3">
          <h2 className="font-bold text-slate-900 flex items-center gap-2 text-sm">
            <Ticket className="w-4 h-4 text-[#EE4D2D]" /> ShopMini Voucher
          </h2>

          <div className="flex gap-2">
            <input
              type="text"
              value={voucherInput}
              onChange={(e) => setVoucherInput(e.target.value.toUpperCase())}
              placeholder="Nhập mã (VD: DIENLANH10)"
              className="flex-1 px-3 py-2 rounded-lg border border-slate-300 text-sm uppercase focus:border-[#0D9488] focus:outline-none"
            />
            <button
              type="button"
              onClick={() => handleApplyVoucher()}
              className="bg-[#0D9488] hover:bg-[#0F766E] text-white px-4 py-2 rounded-lg text-xs font-bold"
            >
              Áp dụng
            </button>
          </div>

          {voucherError && <p className="text-xs text-red-600">{voucherError}</p>}

          <div className="space-y-2 pt-1">
            <div className="text-xs font-medium text-slate-500">Mã ưu đãi gợi ý:</div>
            {MOCK_VOUCHERS.map((v) => (
              <div
                key={v.code}
                className="flex items-center justify-between p-2.5 rounded-lg border border-teal-200 bg-[#F0FDFA]"
              >
                <div>
                  <div className="text-xs font-bold text-[#0D9488]">
                    {v.code} — {v.title}
                  </div>
                  <div className="text-[11px] text-slate-600">{v.description}</div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setVoucherInput(v.code);
                    handleApplyVoucher(v.code);
                  }}
                  className="text-xs font-bold text-[#EE4D2D] hover:underline shrink-0 ml-2"
                >
                  Chọn
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* Payment Method & Summary */}
        <section className="lg:col-span-7 bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-4">
          <h2 className="font-bold text-slate-900 flex items-center gap-2 text-sm">
            <CreditCard className="w-4 h-4 text-[#0D9488]" /> Phương thức thanh toán
          </h2>

          <div className="space-y-2.5">
            {PAYMENT_METHODS.map((pm) => {
              const selected = paymentMethod === pm.id;
              return (
                <label
                  key={pm.id}
                  className={`flex items-start gap-3 p-3.5 rounded-lg border cursor-pointer transition ${
                    selected
                      ? 'border-[#0D9488] bg-[#F0FDFA]'
                      : 'border-slate-200 hover:border-teal-300'
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={selected}
                    onChange={() => setPaymentMethod(pm.id)}
                    className="mt-1 text-[#0D9488] focus:ring-[#0D9488]"
                  />
                  <div>
                    <div className="text-sm font-bold text-slate-800">{pm.title}</div>
                    <div className="text-xs text-slate-500 mt-0.5">{pm.desc}</div>
                  </div>
                </label>
              );
            })}
          </div>

          <div className="border-t border-slate-100 pt-4 space-y-2 text-sm">
            <div className="flex justify-between text-slate-600">
              <span>Tổng tiền hàng</span>
              <span>{formatVnd(subtotalAmount)}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span className="inline-flex items-center gap-1">
                <Truck className="w-4 h-4 text-[#0D9488]" /> Phí vận chuyển & Lắp đặt
              </span>
              <span className="text-[#0D9488] font-semibold">Miễn phí</span>
            </div>
            {discountAmount > 0 && (
              <div className="flex justify-between text-[#0D9488] font-semibold">
                <span>Giảm giá Voucher ({appliedVoucher.code})</span>
                <span>-{formatVnd(discountAmount)}</span>
              </div>
            )}
            <div className="flex justify-between items-baseline pt-2 border-t border-slate-100">
              <span className="font-bold text-slate-800">Tổng thanh toán</span>
              <span className="text-2xl font-extrabold text-[#EE4D2D]">
                {formatVnd(totalAmount)}
              </span>
            </div>
          </div>

          <div className="flex items-center justify-between gap-4 pt-2">
            <span className="text-xs text-slate-500 inline-flex items-center gap-1">
              <ShieldCheck className="w-4 h-4 text-[#0D9488]" /> Dữ liệu giá & địa chỉ được đóng băng an toàn
            </span>
            <button
              type="button"
              disabled={submitting}
              onClick={handlePlaceOrder}
              className="bg-[#EE4D2D] hover:bg-[#D73211] text-white px-8 py-3 rounded-lg font-bold text-sm shadow transition disabled:opacity-60"
            >
              {submitting ? 'Đang tạo đơn...' : 'Đặt hàng'}
            </button>
          </div>
        </section>
      </div>

      {/* Change/Add Address Modal */}
      <Modal
        isOpen={addrModalOpen}
        onClose={() => setAddrModalOpen(false)}
        title="Chọn hoặc thêm địa chỉ nhận hàng"
      >
        <div className="space-y-4">
          <div className="space-y-2">
            {addresses.map((addr) => (
              <label
                key={addr.id}
                className={`flex items-start gap-2.5 p-3 rounded-lg border cursor-pointer ${
                  selectedAddressId === addr.id
                    ? 'border-[#0D9488] bg-[#F0FDFA]'
                    : 'border-slate-200'
                }`}
              >
                <input
                  type="radio"
                  checked={selectedAddressId === addr.id}
                  onChange={() => {
                    setSelectedAddressId(addr.id);
                    setAddrModalOpen(false);
                  }}
                  className="mt-1 text-[#0D9488]"
                />
                <div className="text-xs">
                  <div className="font-bold text-slate-800">
                    {addr.recipientName} • {addr.phone}
                  </div>
                  <div className="text-slate-600 mt-0.5">{addr.addressDetail}</div>
                </div>
              </label>
            ))}
          </div>

          {addresses.length < 5 && (
            <form onSubmit={handleAddAddress} className="pt-3 border-t border-slate-100 space-y-2.5">
              <div className="text-xs font-bold text-slate-800 flex items-center gap-1">
                <Plus className="w-3.5 h-3.5 text-[#0D9488]" /> Thêm địa chỉ mới
              </div>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  required
                  placeholder="Tên người nhận"
                  value={newAddr.recipientName}
                  onChange={(e) => setNewAddr({ ...newAddr, recipientName: e.target.value })}
                  className="px-3 py-2 border border-slate-300 rounded text-xs"
                />
                <input
                  type="tel"
                  required
                  placeholder="Số điện thoại"
                  value={newAddr.phone}
                  onChange={(e) => setNewAddr({ ...newAddr, phone: e.target.value })}
                  className="px-3 py-2 border border-slate-300 rounded text-xs"
                />
              </div>
              <input
                type="text"
                required
                placeholder="Số nhà, đường, phường/xã, quận/huyện, tỉnh/TP"
                value={newAddr.addressDetail}
                onChange={(e) => setNewAddr({ ...newAddr, addressDetail: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded text-xs"
              />
              <button
                type="submit"
                className="bg-[#0D9488] hover:bg-[#0F766E] text-white px-4 py-2 rounded text-xs font-bold"
              >
                Lưu & Chọn địa chỉ này
              </button>
            </form>
          )}
        </div>
      </Modal>

      {/* Mock Sandbox Payment Modal (when Backend Gateway offline) */}
      <Modal
        isOpen={Boolean(sandboxModal)}
        onClose={() => handleSandboxDecision(false)}
        title={`Giả lập Cổng ${sandboxModal?.gateway || ''} Sandbox`}
      >
        {sandboxModal && (
          <div className="space-y-4 text-sm">
            <div className="bg-[#F0FDFA] border border-teal-200 rounded-lg p-4 space-y-1">
              <div>
                Mã đơn hàng: <strong>{sandboxModal.orderCode}</strong>
              </div>
              <div>
                Số tiền thanh toán:{' '}
                <strong className="text-[#EE4D2D] text-base">
                  {formatVnd(sandboxModal.amount)}
                </strong>
              </div>
              <p className="text-xs text-slate-500 pt-1">
                Chế độ mô phỏng Sandbox khi Backend chưa chạy: chọn kết quả IPN để kiểm thử luồng đơn hàng.
              </p>
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => handleSandboxDecision(true)}
                className="flex-1 bg-[#0D9488] hover:bg-[#0F766E] text-white font-bold py-2.5 rounded-lg inline-flex items-center justify-center gap-1.5"
              >
                <CheckCircle2 className="w-4 h-4" /> Xác nhận thanh toán thành công
              </button>
              <button
                type="button"
                onClick={() => handleSandboxDecision(false)}
                className="px-4 py-2.5 rounded-lg border border-red-300 text-red-600 font-semibold hover:bg-red-50"
              >
                Hủy giao dịch
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
