import { Check } from 'lucide-react';
import { formatVnd } from '../../utils/formatCurrency.js';

export default function VariantSelector({ variants = [], selectedVariant, onSelect }) {
  return (
    <div className="space-y-2">
      <div className="text-sm font-medium text-slate-700">
        Phân loại / Biến thể SKU:
        {selectedVariant && (
          <span className="ml-2 text-xs text-slate-500 font-normal">
            (Mã SKU: <code className="text-[#0D9488] font-semibold">{selectedVariant.skuCode}</code>)
          </span>
        )}
      </div>

      <div className="flex flex-wrap gap-2.5">
        {variants.map((variant) => {
          const isSelected = variant.id === selectedVariant?.id;
          const isOutOfStock = variant.stockQuantity <= 0;

          return (
            <button
              key={variant.id}
              type="button"
              onClick={() => onSelect(variant)}
              className={`relative px-3.5 py-2 rounded-md border text-left transition ${
                isSelected
                  ? 'border-[#0D9488] bg-[#F0FDFA] text-[#0D9488] shadow-sm'
                  : 'border-slate-300 bg-white text-slate-700 hover:border-[#0D9488]'
              } ${isOutOfStock ? 'opacity-65' : ''}`}
            >
              <div className="text-xs sm:text-sm font-semibold">{variant.variantName}</div>
              <div className="text-[11px] mt-0.5 flex items-center gap-2">
                <span className="text-[#EE4D2D] font-bold">{formatVnd(variant.salePrice)}</span>
                <span className={isOutOfStock ? 'text-red-500 font-semibold' : 'text-slate-500'}>
                  {isOutOfStock ? '• Hết hàng' : `• Còn ${variant.stockQuantity}`}
                </span>
              </div>
              {isSelected && (
                <span className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-[#0D9488] text-white flex items-center justify-center">
                  <Check className="w-2.5 h-2.5" />
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
