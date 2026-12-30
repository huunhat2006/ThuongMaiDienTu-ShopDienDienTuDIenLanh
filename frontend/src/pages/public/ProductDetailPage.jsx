import Pagination from '../../components/common/Pagination.jsx';
import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  ShoppingCart,
  ShieldCheck,
  Truck,
  Wrench,
  ChevronRight,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { storefrontApi } from '../../api/storefrontApi.js';
import { addToCartThunk, setSelectedCartIds } from '../../store/cartSlice.js';
import { formatVnd } from '../../utils/formatCurrency.js';
import { sanitizeProductHtml } from '../../utils/sanitizeHtml.js';
import { useToast } from '../../components/common/ToastProvider.jsx';
import RatingStars from '../../components/common/RatingStars.jsx';
import ProductGallery from '../../components/product/ProductGallery.jsx';
import VariantSelector from '../../components/product/VariantSelector.jsx';
import TechSpecsTable from '../../components/product/TechSpecsTable.jsx';
import AiReviewSummaryCard from '../../components/ai/AiReviewSummaryCard.jsx';

export default function ProductDetailPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const variantId = Number(new URLSearchParams(location.search).get('variantId'));
  const dispatch = useDispatch();
  const { showToast } = useToast();

  const { isAuthenticated } = useSelector((state) => state.auth);

  const [error, setError] = useState('');
  const [detail, setDetail] = useState(null);
  const [selectedVariant, setSelectedVariant] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [reviewPage, setReviewPage] = useState(1);
  const [starFilter, setStarFilter] = useState('ALL');
  const [descExpanded, setDescExpanded] = useState(false);

  useEffect(() => {
    let active = true;
    setError('');
    setDetail(null);
    setReviewPage(1);
    setStarFilter('ALL');
    storefrontApi.getProductDetail(slug).then((data) => {
      if (!active) return;
      setDetail(data);
      const { variants } = data.product;
      setSelectedVariant(variants.find(v => v.id === variantId) || variants.find(v => v.stockQuantity > 0) || variants[0]);
      setQuantity(1);
    }).catch(err => { if (active) setError(err.message); });
    return () => {
      active = false;
    };
  }, [slug, variantId]);

  if (error) return <p role="alert" className="p-8 text-center text-red-700">{error} <Link to="/products">Xem sản phẩm khác</Link></p>;
  if (!detail) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="bg-white rounded-xl h-96 animate-pulse" />
      </div>
    );
  }

  const { product, aiReviewSummary, reviews = [] } = detail;
  const outOfStock = !selectedVariant || selectedVariant.stockQuantity <= 0;
  const orig = selectedVariant?.originalPrice || 0;
  const sale = selectedVariant?.salePrice || 0;
  const discountPct = orig > sale ? Math.round(((orig - sale) / orig) * 100) : 0;

  const handleVariantChange = (variant) => {
    setSelectedVariant(variant);
    setQuantity(1);
  };

  const requireAuthOrRun = async (buyNow = false) => {
    if (!isAuthenticated) {
      navigate('/login', {
        state: {
          from: location,
          infoMessage: 'Vui lòng đăng nhập để thêm sản phẩm vào giỏ hàng hoặc đặt mua.',
        },
      });
      return;
    }

    if (outOfStock) return;

    const action = await dispatch(
      addToCartThunk({ variantId: selectedVariant.id, quantity })
    );
    if (addToCartThunk.rejected.match(action)) {
      showToast(action.payload || 'Không thể thêm sản phẩm.', 'error');
      return;
    }

    if (buyNow) {
      const addedItem = (action.payload?.items || []).find(
        (i) => i.variantId === selectedVariant.id
      );
      if (addedItem) {
        dispatch(setSelectedCartIds([addedItem.id]));
      }
      navigate('/checkout');
    } else {
      showToast(`Đã thêm ${quantity} × ${selectedVariant.variantName} vào giỏ hàng!`);
    }
  };

  const filteredReviews =
    starFilter === 'ALL'
      ? reviews
      : reviews.filter((r) => Number(r.rating) === Number(starFilter));

  return (
    <div className="max-w-7xl mx-auto px-4 py-4 space-y-5">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-1.5 text-xs text-slate-500 flex-wrap">
        <Link to="/" className="hover:text-[#0D9488]">Trang chủ</Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <Link to={`/products?categoryId=${product.categoryId}`} className="hover:text-[#0D9488]">
          {product.categoryName}
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-slate-800 font-medium truncate">{product.name}</span>
      </nav>

      {/* Top Buy Box */}
      <section className="bg-white rounded-xl p-5 shadow-sm border border-slate-100 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-5">
          <ProductGallery images={product.images} productName={product.name} />
        </div>

        <div className="lg:col-span-7 space-y-5">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span className="bg-[#0D9488] text-white text-[11px] font-bold px-2 py-0.5 rounded">
                Chính hãng {product.brandName}
              </span>
              {product.specs?.inverter && (
                <span className="bg-[#F0FDFA] text-[#0D9488] border border-teal-200 text-[11px] font-semibold px-2 py-0.5 rounded">
                  Inverter Tiết kiệm điện
                </span>
              )}
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 leading-snug">
              {product.name}
            </h1>

            <div className="flex flex-wrap items-center gap-4 mt-2.5 text-xs sm:text-sm text-slate-500">
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-amber-500 underline">{product.rating?.toFixed(1)}</span>
                <RatingStars rating={product.rating} />
              </div>
              <span className="text-slate-300">|</span>
              <span>
                <strong className="text-slate-800">{reviews.length}</strong> Đánh giá
              </span>
              <span className="text-slate-300">|</span>
              <span>
                <strong className="text-slate-800">{product.soldCount}</strong> Đã bán
              </span>
            </div>
          </div>

          {/* Price Box */}
          <div className="bg-[#FAFAFA] border border-slate-100 rounded-lg p-4 flex flex-wrap items-center gap-3">
            {orig > sale && (
              <span className="text-sm text-slate-400 line-through">{formatVnd(orig)}</span>
            )}
            <span className="text-2xl sm:text-3xl font-extrabold text-[#EE4D2D]">
              {formatVnd(sale)}
            </span>
            {discountPct > 0 && (
              <span className="bg-[#0D9488] text-white text-xs font-bold px-2 py-0.5 rounded">
                GIẢM {discountPct}%
              </span>
            )}
          </div>

          {/* Guarantees */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs bg-[#F0FDFA] border border-teal-100 rounded-lg p-3 text-teal-900">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#0D9488] shrink-0" />
              <span>Bảo hành {product.warrantyMonths} tháng</span>
            </div>
            <div className="flex items-center gap-2">
              <Wrench className="w-4 h-4 text-[#0D9488] shrink-0" />
              <span>Miễn phí công lắp đặt</span>
            </div>
            <div className="flex items-center gap-2">
              <Truck className="w-4 h-4 text-[#0D9488] shrink-0" />
              <span>Giao nhanh 2H nội thành</span>
            </div>
          </div>

          {/* Variant Selector */}
          <VariantSelector
            variants={product.variants}
            selectedVariant={selectedVariant}
            onSelect={handleVariantChange}
          />

          {/* Quantity & Stock */}
          <div className="flex flex-wrap items-center gap-4">
            <span className="text-sm font-medium text-slate-700">Số lượng:</span>
            <div className="flex items-center border border-slate-300 rounded-md bg-white">
              <button
                type="button"
                disabled={outOfStock || quantity <= 1}
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="w-9 h-9 font-bold text-slate-600 hover:bg-slate-100 disabled:opacity-40"
              >
                -
              </button>
              <input
                type="number"
                min={1}
                max={selectedVariant?.stockQuantity || 1}
                value={quantity}
                disabled={outOfStock}
                onChange={(e) => {
                  const v = Math.max(1, Number(e.target.value) || 1);
                  setQuantity(Math.min(v, selectedVariant?.stockQuantity || 1));
                }}
                className="w-12 text-center text-sm font-semibold focus:outline-none"
              />
              <button
                type="button"
                disabled={outOfStock || quantity >= selectedVariant.stockQuantity}
                onClick={() =>
                  setQuantity((q) => Math.min(selectedVariant.stockQuantity, q + 1))
                }
                className="w-9 h-9 font-bold text-slate-600 hover:bg-slate-100 disabled:opacity-40"
              >
                +
              </button>
            </div>

            {outOfStock ? (
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-red-600">
                <AlertCircle className="w-4 h-4" /> Phiên bản này tạm hết hàng
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-xs font-medium text-[#0D9488]">
                <CheckCircle2 className="w-4 h-4" /> {selectedVariant.stockQuantity} sản phẩm có sẵn
              </span>
            )}
          </div>

          {/* CTA Buttons */}
          <div className="flex flex-wrap gap-3 pt-2">
            <button
              type="button"
              disabled={outOfStock}
              onClick={() => requireAuthOrRun(false)}
              className="flex-1 sm:flex-initial min-w-[200px] inline-flex items-center justify-center gap-2 px-6 py-3 rounded-md border-2 border-[#0D9488] bg-[#F0FDFA] text-[#0D9488] hover:bg-teal-100 font-bold text-sm transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ShoppingCart className="w-4 h-4" />
              {outOfStock ? 'Hết hàng' : 'Thêm vào giỏ hàng'}
            </button>

            <button
              type="button"
              disabled={outOfStock}
              onClick={() => requireAuthOrRun(true)}
              className="flex-1 sm:flex-initial min-w-[180px] px-8 py-3 rounded-md bg-[#0D9488] hover:bg-[#0F766E] text-white font-bold text-sm shadow-sm transition disabled:bg-slate-300 disabled:cursor-not-allowed"
            >
              {outOfStock ? 'Tạm hết hàng' : 'Mua ngay'}
            </button>
          </div>
        </div>
      </section>

      {/* Tech Specs & Safe HTML Description */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 bg-white rounded-xl p-5 shadow-sm border border-slate-100 space-y-3 h-fit">
          <h2 className="font-bold text-slate-900 text-base border-l-4 border-[#0D9488] pl-3">
            Thông số kỹ thuật chi tiết
          </h2>
          <TechSpecsTable product={product} selectedVariant={selectedVariant} />
        </div>

        <div className="lg:col-span-7 bg-white rounded-xl p-5 shadow-sm border border-slate-100 space-y-3">
          <h2 className="font-bold text-slate-900 text-base border-l-4 border-[#0D9488] pl-3">
            Mô tả sản phẩm
          </h2>
          <p className="text-sm text-slate-600 font-medium bg-slate-50 p-3 rounded-lg">
            {product.shortDescription}
          </p>
          <div
            className={`product-html-content text-sm overflow-hidden transition-all ${
              descExpanded ? '' : 'max-h-72'
            }`}
            dangerouslySetInnerHTML={{
              __html: sanitizeProductHtml(product.detailedDescription),
            }}
          />
          <button
            type="button"
            onClick={() => setDescExpanded((prev) => !prev)}
            className="text-xs font-bold text-[#0D9488] hover:underline"
          >
            {descExpanded ? 'Thu gọn nội dung' : 'Xem thêm bài viết chi tiết'}
          </button>
        </div>
      </section>

      {/* AI Review Summary + Customer Reviews */}
      <section className="bg-white rounded-xl p-5 shadow-sm border border-slate-100 space-y-5">
        <h2 className="font-bold text-slate-900 text-base border-l-4 border-[#0D9488] pl-3">
          Đánh giá sản phẩm & Phân tích từ AI
        </h2>

        <AiReviewSummaryCard summary={aiReviewSummary} />

        {/* Star Filter Pills */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100">
          {[
            { key: 'ALL', label: `Tất cả (${reviews.length})` },
            { key: 5, label: '5 Sao' },
            { key: 4, label: '4 Sao' },
            { key: 3, label: '3 Sao' },
            { key: 2, label: '2 Sao' },
            { key: 1, label: '1 Sao' },
          ].map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => { setStarFilter(tab.key); setReviewPage(1); }}
              className={`px-3.5 py-1.5 rounded-md text-xs font-semibold border transition ${
                starFilter === tab.key
                  ? 'border-[#0D9488] bg-[#F0FDFA] text-[#0D9488]'
                  : 'border-slate-200 bg-white text-slate-600 hover:border-[#0D9488]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Review Items */}
        <div className="divide-y divide-slate-100">
          {filteredReviews.length === 0 ? (
            <p className="text-sm text-slate-500 py-4">Chưa có đánh giá nào ở mức sao này.</p>
          ) : (
            filteredReviews.slice((reviewPage - 1) * 5, reviewPage * 5).map((rev) => (
              <div key={rev.id} className="py-4 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="font-semibold text-sm text-slate-800">{rev.userName}</div>
                  <span className="text-xs text-slate-400">
                    {new Date(rev.createdAt).toLocaleDateString('vi-VN')}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <RatingStars rating={rev.rating} />
                  {rev.variantName && (
                    <span className="text-xs text-slate-400">| Phân loại: {rev.variantName}</span>
                  )}
                </div>
                <p className="text-sm text-slate-700 leading-relaxed pt-1">{rev.comment}</p>
              </div>
            ))
          )}
        </div>
        <Pagination page={reviewPage} totalPages={Math.ceil(filteredReviews.length / 5)} onPageChange={setReviewPage} />
      </section>
    </div>
  );
}
