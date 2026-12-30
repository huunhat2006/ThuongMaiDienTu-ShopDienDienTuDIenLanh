import { Link } from 'react-router-dom';
import { Star } from 'lucide-react';
import { formatVnd } from '../../utils/formatCurrency.js';

export default function ProductCard({ product }) {
  const defaultVariant =
    product.variants.find((v) => v.stockQuantity > 0) || product.variants[0];
  const orig = defaultVariant?.originalPrice || 0;
  const sale = defaultVariant?.salePrice || 0;
  const discountPct = orig > sale ? Math.round(((orig - sale) / orig) * 100) : 0;

  return (
    <Link
      to={`/products/${product.slug}${defaultVariant ? `?variantId=${defaultVariant.id}` : ''}`}
      className="group bg-white rounded-md border border-slate-100 hover:border-[#0D9488]/60 hover:shadow-md hover:-translate-y-0.5 transition duration-200 flex flex-col overflow-hidden"
    >
      <div className="relative aspect-square bg-slate-50 overflow-hidden">
        <img
          src={product.images?.[0]}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
        />

        {/* Top-left Chính hãng badge */}
        <span className="absolute top-1.5 left-1.5 bg-[#0D9488] text-white text-[10px] font-bold px-1.5 py-0.5 rounded-sm shadow-sm">
          Chính hãng
        </span>

        {/* Top-right Discount badge */}
        {discountPct > 0 && (
          <span className="absolute top-0 right-0 bg-[#FFE97A] text-[#EE4D2D] text-[11px] font-extrabold px-1.5 py-1 rounded-bl-md shadow-sm">
            -{discountPct}%
          </span>
        )}

        {/* Bottom-left Tech tag */}
        <div className="absolute bottom-1.5 left-1.5 flex flex-wrap gap-1">
          {product.specs?.inverter && (
            <span className="bg-[#F0FDFA]/95 border border-teal-200 text-[#0D9488] text-[10px] font-semibold px-1.5 py-0.5 rounded-sm">
              Inverter
            </span>
          )}
          {product.specs?.gas_type && (
            <span className="bg-white/95 border border-slate-200 text-slate-700 text-[10px] font-medium px-1.5 py-0.5 rounded-sm">
              Gas {product.specs.gas_type}
            </span>
          )}
        </div>
      </div>

      <div className="p-2.5 flex-1 flex flex-col justify-between gap-2">
        <h3 className="text-xs sm:text-[13px] text-slate-800 font-medium line-clamp-2 min-h-[2.25rem] leading-snug">
          {product.name}
        </h3>

        <div>
          <div className="flex items-baseline gap-1.5 flex-wrap">
            <span className="text-sm sm:text-[15px] font-bold text-[#EE4D2D]">
              {formatVnd(sale)}
            </span>
            {orig > sale && (
              <span className="text-[11px] text-slate-400 line-through">
                {formatVnd(orig)}
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-1 mt-1.5 text-[11px] text-slate-500">
            <span className="inline-flex items-center gap-0.5 text-amber-500 font-medium">
              <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
              {product.reviewCount ? product.rating.toFixed(1) : 'Chưa có đánh giá'}
            </span>
            <span>Đã bán {product.soldCount || 0}</span>
          </div>
        </div>
      </div>
    </Link>
  );
}
