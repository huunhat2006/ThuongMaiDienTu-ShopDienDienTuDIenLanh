import { formatVnd } from '../../utils/formatCurrency.js';

export default function StickyCheckoutBar({
  allSelected,
  totalSelectable,
  selectedCount,
  totalAmount,
  totalSaved,
  onToggleAll,
  onCheckout,
}) {
  return (
    <div className="sticky bottom-0 z-30 bg-white border-t border-slate-200 shadow-[0_-4px_16px_rgba(0,0,0,0.08)] mt-4 rounded-t-xl px-4 py-3.5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <label className="flex items-center gap-2.5 text-sm font-medium text-slate-700 cursor-pointer">
          <input
            type="checkbox"
            checked={allSelected && totalSelectable > 0}
            onChange={(e) => onToggleAll(e.target.checked)}
            className="w-4 h-4 rounded border-slate-300 text-[#0D9488] focus:ring-[#0D9488]"
          />
          <span>Chọn tất cả ({totalSelectable} sản phẩm khả dụng)</span>
        </label>

        <div className="flex items-center justify-between sm:justify-end gap-5">
          <div className="text-right">
            <div className="text-sm text-slate-700">
              Tổng thanh toán ({selectedCount} SKU):{' '}
              <span className="text-xl font-extrabold text-[#EE4D2D] ml-1">
                {formatVnd(totalAmount)}
              </span>
            </div>
            {totalSaved > 0 && (
              <div className="text-xs text-[#0D9488] font-medium">
                Tiết kiệm được {formatVnd(totalSaved)}
              </div>
            )}
          </div>

          <button
            type="button"
            disabled={selectedCount === 0}
            onClick={onCheckout}
            className="bg-[#EE4D2D] hover:bg-[#D73211] disabled:bg-slate-300 text-white px-7 py-2.5 rounded-md font-bold text-sm transition shadow-sm"
          >
            Mua Hàng ({selectedCount})
          </button>
        </div>
      </div>
    </div>
  );
}
