import { Link } from 'react-router-dom';
import { Trash2, AlertTriangle } from 'lucide-react';
import { formatVnd } from '../../utils/formatCurrency.js';

export default function CartItemRow({
  item,
  checked,
  onToggleSelect,
  onUpdateQty,
  onRemove,
}) {
  const outOfStock = item.productHidden || item.stockQuantity <= 0;
  const exceedsStock = item.quantity > item.stockQuantity;

  return (
    <div className="p-4 flex flex-col sm:flex-row sm:items-center gap-4 border-b border-slate-100 last:border-b-0">
      <div className="flex items-center gap-3 flex-1 min-w-0">
        <input
          type="checkbox"
          disabled={outOfStock}
          checked={checked}
          onChange={() => onToggleSelect(item.id)}
          className="w-4 h-4 rounded border-slate-300 text-[#0D9488] focus:ring-[#0D9488]"
        />
        <Link to={`/products/${item.productSlug}`} className="shrink-0">
          <img
            src={item.image}
            alt={item.productName}
            className="w-20 h-20 rounded-md border border-slate-200 object-cover"
          />
        </Link>
        <div className="min-w-0 flex-1">
          <Link
            to={`/products/${item.productSlug}`}
            className="text-sm font-semibold text-slate-800 hover:text-[#0D9488] line-clamp-2"
          >
            {item.productName}
          </Link>
          <div className="mt-1 inline-block px-2 py-0.5 rounded bg-slate-100 text-xs text-slate-600">
            Phân loại: {item.variantName}
          </div>
          {(outOfStock || exceedsStock || item.priceChanged) && (
            <div className="mt-1.5 flex items-center gap-1.5 text-xs text-red-600 font-medium">
              <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
              {outOfStock
                ? 'Sản phẩm đã hết hàng — không thể thanh toán.'
                : exceedsStock
                ? `Vượt tồn kho khả dụng (chỉ còn ${item.stockQuantity}).`
                : 'Giá sản phẩm vừa được cập nhật.'}
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between sm:justify-end gap-6 pl-7 sm:pl-0">
        <div className="text-right">
          <div className="text-sm font-semibold text-slate-800">{formatVnd(item.unitPrice)}</div>
          {item.originalPrice > item.unitPrice && (
            <div className="text-xs text-slate-400 line-through">
              {formatVnd(item.originalPrice)}
            </div>
          )}
        </div>

        <div className="flex items-center border border-slate-300 rounded">
          <button
            type="button"
            disabled={outOfStock || item.quantity <= 1}
            onClick={() => onUpdateQty(item.id, item.quantity - 1)}
            className="w-7 h-7 text-sm font-bold text-slate-600 hover:bg-slate-100 disabled:opacity-40"
          >
            -
          </button>
          <span className="w-10 text-center text-sm font-medium">{item.quantity}</span>
          <button
            type="button"
            disabled={outOfStock || item.quantity >= item.stockQuantity}
            onClick={() => onUpdateQty(item.id, item.quantity + 1)}
            className="w-7 h-7 text-sm font-bold text-slate-600 hover:bg-slate-100 disabled:opacity-40"
          >
            +
          </button>
        </div>

        <div className="w-28 text-right text-sm font-bold text-[#EE4D2D]">
          {formatVnd(item.unitPrice * item.quantity)}
        </div>

        <button
          type="button"
          onClick={() => onRemove(item.id)}
          className="text-slate-400 hover:text-red-500 p-1"
          aria-label="Xóa sản phẩm"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
