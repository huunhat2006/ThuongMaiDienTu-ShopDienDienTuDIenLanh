import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { ShieldCheck, ShoppingBag } from 'lucide-react';
import {
  fetchCart,
  removeCartItemThunk,
  toggleSelectAllCartItems,
  toggleSelectCartItem,
  updateCartQtyThunk,
} from '../../store/cartSlice.js';
import { useToast } from '../../components/common/ToastProvider.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import CartItemRow from '../../components/cart/CartItemRow.jsx';
import StickyCheckoutBar from '../../components/cart/StickyCheckoutBar.jsx';

export default function CartPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { items, selectedIds, loading, error } = useSelector((state) => state.cart);

  const selectableItems = items.filter((i) => !i.productHidden && i.stockQuantity > 0);
  const selectedItems = selectableItems.filter((i) => selectedIds.includes(i.id));
  const allSelected =
    selectableItems.length > 0 && selectedItems.length === selectableItems.length;

  const totalAmount = selectedItems.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0);
  const totalSaved = selectedItems.reduce(
    (sum, i) => sum + Math.max(0, (i.originalPrice - i.unitPrice) * i.quantity),
    0
  );

  const handleUpdateQty = async (itemId, nextQty) => {
    const action = await dispatch(updateCartQtyThunk({ itemId, quantity: nextQty }));
    if (updateCartQtyThunk.rejected.match(action)) {
      showToast(action.payload || 'Không thể cập nhật số lượng.', 'error');
    }
  };

  const handleRemove = async (itemId) => {
    const action = await dispatch(removeCartItemThunk(itemId));
    if (removeCartItemThunk.rejected.match(action)) return showToast(action.error.message, 'error');
    showToast('Đã xóa sản phẩm khỏi giỏ hàng.', 'info');
  };

  const handleCheckout = () => {
    if (!selectedItems.length) return;
    const invalid = selectedItems.some((i) => i.quantity > i.stockQuantity);
    if (invalid) {
      showToast('Vui lòng điều chỉnh số lượng bằng hoặc nhỏ hơn tồn kho khả dụng.', 'error');
      return;
    }
    navigate('/checkout');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-5 space-y-4">
      <div className="bg-white rounded-lg border border-slate-200 px-5 py-3.5 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <ShoppingBag className="w-5 h-5 text-[#0D9488]" />
          <h1 className="text-lg font-bold text-slate-900">Giỏ hàng của bạn</h1>
          <span className="text-xs bg-[#F0FDFA] text-[#0D9488] font-semibold px-2 py-0.5 rounded-full">
            {items.length} SKU
          </span>
        </div>
        <span className="text-xs text-slate-500 hidden sm:inline-flex items-center gap-1">
          <ShieldCheck className="w-4 h-4 text-[#0D9488]" /> Đồng bộ máy chủ theo tài khoản
        </span>
      </div>

      {loading ? (
        <div className="bg-white rounded-lg h-64 animate-pulse" />
      ) : error ? (
        <EmptyState
          title="Không thể đồng bộ giỏ hàng"
          description={error}
          action={
            <button className="rounded-lg px-5 py-2 text-white bg-[#0D9488] hover:bg-[#0F766E]"
              onClick={() => dispatch(fetchCart())}>Thử lại</button>
          }
        />
      ) : items.length === 0 ? (
        <EmptyState
          title="Giỏ hàng của bạn còn trống"
          description="Hãy khám phá hàng trăm thiết bị điện máy chính hãng với giá ưu đãi."
          action={
            <Link
              to="/products"
              className="inline-block bg-[#0D9488] hover:bg-[#0F766E] text-white px-6 py-2.5 rounded-lg text-sm font-semibold"
            >
              Khám phá sản phẩm ngay
            </Link>
          }
        />
      ) : (
        <>
          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
            {/* Table Header */}
            <div className="px-4 py-3 bg-[#F0FDFA] border-b border-teal-100 flex items-center justify-between text-xs font-bold text-[#0D9488]">
              <label className="flex items-center gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={allSelected}
                  onChange={(e) => dispatch(toggleSelectAllCartItems(e.target.checked))}
                  className="w-4 h-4 rounded border-teal-300 text-[#0D9488] focus:ring-[#0D9488]"
                />
                <span>ShopMini Điện Máy Chính Hãng</span>
              </label>
              <div className="hidden sm:flex items-center gap-14 pr-8 text-slate-500 font-medium">
                <span>Đơn giá</span>
                <span>Số lượng</span>
                <span>Thành tiền</span>
              </div>
            </div>

            {items.map((item) => (
              <CartItemRow
                key={item.id}
                item={item}
                checked={selectedIds.includes(item.id)}
                onToggleSelect={(id) => dispatch(toggleSelectCartItem(id))}
                onUpdateQty={handleUpdateQty}
                onRemove={handleRemove}
              />
            ))}
          </div>

          <StickyCheckoutBar
            allSelected={allSelected}
            totalSelectable={selectableItems.length}
            selectedCount={selectedItems.length}
            totalAmount={totalAmount}
            totalSaved={totalSaved}
            onToggleAll={(checked) => dispatch(toggleSelectAllCartItems(checked))}
            onCheckout={handleCheckout}
          />
        </>
      )}
    </div>
  );
}
