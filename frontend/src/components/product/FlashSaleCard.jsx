import { Link } from 'react-router-dom';
import { Flame } from 'lucide-react';
import { formatVnd } from '../../utils/formatCurrency.js';

export default function FlashSaleCard({ product }) {
  const variant = product.variants.find(item => item.salePrice <= item.originalPrice * 0.9) || product.variants[0];
  const orig = variant?.originalPrice || 0;
  const sale = variant?.salePrice || 0;
  const discountPct = orig > sale ? Math.round(((orig - sale) / orig) * 100) : 0;
  const sold = product.flashSold ?? 0;
  const total = Math.max(sold, product.flashTotal ?? 0, 1);
  const pct = Math.min(100, Math.round((sold / total) * 100));

  return (
    <Link
      to={`/products/${product.slug}${variant ? `?variantId=${variant.id}` : ''}`}
      className="bg-white rounded-md border border-slate-100 hover:border-[#EE4D2D]/50 hover:shadow-md transition p-2.5 flex flex-col gap-2"
    >
      <div className="relative aspect-square rounded overflow-hidden bg-slate-50">
        <img
          src={product.images?.[0]}
          alt={product.name}
          className="w-full h-full object-cover"
        />
        {discountPct > 0 && (
          <span className="absolute top-0 right-0 bg-[#0D9488] text-white text-[11px] font-bold px-1.5 py-0.5 rounded-bl">
            -{discountPct}%
          </span>
        )}
      </div>

      <div className="text-center space-y-1.5">
        <div className="text-xs font-medium text-slate-800 line-clamp-1">{product.name}</div>
        <div className="text-base font-extrabold text-[#EE4D2D]">{formatVnd(sale)}</div>

        <div className="relative h-4 rounded-full bg-orange-100 overflow-hidden flex items-center justify-center">
          <div
            className="absolute left-0 top-0 bottom-0 bg-gradient-to-r from-[#EE4D2D] to-[#F97316]"
            style={{ width: `${pct}%` }}
          />
          <span className="relative z-10 text-[10px] font-bold text-white drop-shadow flex items-center gap-0.5">
            <Flame className="w-3 h-3 fill-yellow-300 text-yellow-200" />
            {pct >= 75 ? 'Sắp cháy hàng' : `Đã bán ${sold}/${total}`}
          </span>
        </div>
      </div>
    </Link>
  );
}
