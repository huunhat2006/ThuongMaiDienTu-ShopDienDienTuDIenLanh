import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Wrench,
  ShieldCheck,
  Percent,
  Truck,
  Wind,
  Refrigerator,
  Waves,
  Tv,
  Utensils,
  Fan,
  Zap,
  ChevronLeft,
  ChevronRight,
  ArrowRight,
} from 'lucide-react';
import { CATEGORIES } from '../../data/mockData.js';
import { storefrontApi } from '../../api/storefrontApi.js';
import ProductCard from '../../components/product/ProductCard.jsx';
import FlashSaleCard from '../../components/product/FlashSaleCard.jsx';

const HERO_SLIDES = [
  {
    badge: 'SIÊU DEAL ĐIỆN LẠNH 2026',
    title: 'Điều Hòa Inverter Chính Hãng',
    subtitle: 'Tiết kiệm điện đến 73% • Lọc bụi mịn PM2.5 • Miễn phí công lắp đặt',
    cta: 'Khám phá ngay',
    link: '/products?categoryId=1&inverter=true',
    gradient: 'from-[#0D9488] via-[#0F766E] to-[#115E59]',
  },
  {
    badge: 'NÂNG TẦM KHÔNG GIAN SỐNG',
    title: 'Smart TV 4K OLED & QLED',
    subtitle: 'Trải nghiệm hình ảnh chuẩn rạp chiếu phim • Trả góp 0% lãi suất',
    cta: 'Xem Tivi 4K',
    link: '/products?categoryId=4',
    gradient: 'from-[#0F766E] via-[#0D9488] to-[#0284C7]',
  },
  {
    badge: 'GIA ĐÌNH HIỆN ĐẠI',
    title: 'Tủ Lạnh & Máy Giặt AI Inverter',
    subtitle: 'Ngăn đông mềm -3°C • Giặt hơi nước diệt khuẩn 99.9%',
    cta: 'Săn ưu đãi',
    link: '/products?categoryId=2',
    gradient: 'from-[#115E59] via-[#0D9488] to-[#14B8A6]',
  },
];

const CATEGORY_ICONS = {
  ac: Wind,
  fridge: Refrigerator,
  washer: Waves,
  tv: Tv,
  appliance: Utensils,
  air: Fan,
};

function formatCountdown(seconds) {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  return [h, m, s].map((v) => String(v).padStart(2, '0'));
}

export default function HomePage() {
  const [slideIdx, setSlideIdx] = useState(0);
  const [countdown, setCountdown] = useState(5 * 3600 + 24 * 60 + 48);
  const [products, setProducts] = useState([]);

  useEffect(() => {
    storefrontApi.getProducts({ page: 1, size: 18 }).then((res) => {
      setProducts(res.items || []);
    });
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown((prev) => (prev > 0 ? prev - 1 : 3600 * 6));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const slider = setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 5500);
    return () => clearInterval(slider);
  }, []);

  const [hh, mm, ss] = formatCountdown(countdown);
  const slide = HERO_SLIDES[slideIdx];
  const flashSaleProducts = products.filter((p) => p.isFlashSale).slice(0, 6);
  const suggestedProducts = products.slice(0, 18);

  return (
    <div className="max-w-7xl mx-auto px-4 py-4 space-y-5">
      {/* Hero Banner + 2 Mini Banners + Service Strip */}
      <section className="bg-white rounded-xl p-3 shadow-sm border border-slate-100 space-y-3">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
          {/* Main Banner */}
          <div
            className={`lg:col-span-8 relative rounded-lg overflow-hidden bg-gradient-to-r ${slide.gradient} text-white p-6 sm:p-10 min-h-[240px] sm:min-h-[280px] flex flex-col justify-center`}
          >
            <span className="inline-block w-fit bg-[#EE4D2D] text-white text-[11px] font-bold px-2.5 py-1 rounded-full mb-3">
              {slide.badge}
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold max-w-lg leading-tight">
              {slide.title}
            </h1>
            <p className="text-teal-50 text-xs sm:text-sm mt-2 max-w-md">{slide.subtitle}</p>
            <Link
              to={slide.link}
              className="mt-5 inline-flex items-center gap-1.5 w-fit bg-white text-[#0D9488] hover:bg-[#F0FDFA] font-bold px-5 py-2.5 rounded-lg text-sm shadow transition"
            >
              {slide.cta} <ArrowRight className="w-4 h-4" />
            </Link>

            <button
              type="button"
              onClick={() =>
                setSlideIdx((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)
              }
              aria-label="Slide trước"
              className="absolute left-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/25 hover:bg-black/40 flex items-center justify-center"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => setSlideIdx((prev) => (prev + 1) % HERO_SLIDES.length)}
              aria-label="Slide tiếp"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/25 hover:bg-black/40 flex items-center justify-center"
            >
              <ChevronRight className="w-5 h-5" />
            </button>

            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5">
              {HERO_SLIDES.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setSlideIdx(i)}
                  className={`h-2 rounded-full transition-all ${
                    i === slideIdx ? 'w-6 bg-white' : 'w-2 bg-white/50'
                  }`}
                />
              ))}
            </div>
          </div>

          {/* 2 Right Promo Mini Banners */}
          <div className="lg:col-span-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3">
            <Link
              to="/products?categoryId=1"
              className="rounded-lg p-5 bg-gradient-to-br from-[#F0FDFA] to-teal-100 border border-teal-200 flex flex-col justify-between hover:shadow transition"
            >
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#0D9488] bg-white px-2 py-0.5 rounded">
                  Deal Hè Rực Rỡ
                </span>
                <h3 className="font-bold text-slate-900 mt-2 text-base">
                  Giảm đến 30% Điều Hòa Daikin & Panasonic
                </h3>
              </div>
              <span className="text-xs font-bold text-[#EE4D2D] mt-3 inline-flex items-center gap-1">
                Săn ngay <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </Link>

            <Link
              to="/products?categoryId=2"
              className="rounded-lg p-5 bg-gradient-to-br from-orange-50 to-amber-100 border border-orange-200 flex flex-col justify-between hover:shadow transition"
            >
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#EE4D2D] bg-white px-2 py-0.5 rounded">
                  Trả góp 0%
                </span>
                <h3 className="font-bold text-slate-900 mt-2 text-base">
                  Tủ Lạnh Side by Side & Máy Giặt AI Inverter
                </h3>
              </div>
              <span className="text-xs font-bold text-[#0D9488] mt-3 inline-flex items-center gap-1">
                Xem bộ sưu tập <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </Link>
          </div>
        </div>

        {/* Service Commitments */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 pt-2 border-t border-slate-100">
          {[
            { icon: Wrench, title: 'Miễn phí lắp đặt', desc: 'Áp dụng Điều hòa, Tivi, Máy giặt' },
            { icon: ShieldCheck, title: 'Bảo hành chính hãng', desc: 'Chính hãng tận nhà 12-36 tháng' },
            { icon: Percent, title: 'Trả góp 0%', desc: 'Duyệt nhanh, nhiều ưu đãi Voucher' },
            { icon: Truck, title: 'Giao nhanh 2H', desc: 'Nội thành Hà Nội & TP.HCM' },
          ].map((item) => (
            <div key={item.title} className="flex items-center gap-3 p-2.5 rounded-lg bg-[#F0FDFA]/60">
              <div className="w-9 h-9 rounded-full bg-[#0D9488] text-white flex items-center justify-center shrink-0">
                <item.icon className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-bold text-slate-800">{item.title}</div>
                <div className="text-[11px] text-slate-500 truncate">{item.desc}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Horizontal Category Grid */}
      <section className="bg-white rounded-xl p-4 shadow-sm border border-slate-100">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-bold text-slate-800 text-sm uppercase tracking-wide">
            Danh mục ngành Điện máy
          </h2>
          <Link to="/products" className="text-xs font-semibold text-[#0D9488] hover:underline">
            Xem tất cả &gt;
          </Link>
        </div>

        <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
          {CATEGORIES.map((cat) => {
            const Icon = CATEGORY_ICONS[cat.iconKey] || Zap;
            return (
              <Link
                key={cat.id}
                to={`/products?categoryId=${cat.id}`}
                className="group flex flex-col items-center text-center p-3 rounded-xl border border-slate-100 hover:border-[#0D9488] hover:bg-[#F0FDFA] transition"
              >
                <div className="w-12 h-12 rounded-2xl bg-[#F0FDFA] text-[#0D9488] group-hover:bg-[#0D9488] group-hover:text-white flex items-center justify-center transition mb-2">
                  <Icon className="w-6 h-6" />
                </div>
                <span className="text-xs font-semibold text-slate-800 line-clamp-2">
                  {cat.name}
                </span>
                <span className="text-[10px] text-slate-400 mt-0.5">{cat.count} sản phẩm</span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Flash Sale Section */}
      {flashSaleProducts.length > 0 && (
        <section className="bg-white rounded-xl p-4 shadow-sm border border-slate-100">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1.5 text-[#EE4D2D] font-extrabold text-lg italic tracking-tight">
                <Zap className="w-5 h-5 fill-[#EE4D2D]" />
                FLASH SALE ĐIỆN MÁY
              </div>
              <div className="flex items-center gap-1 text-xs font-bold">
                <span className="bg-slate-900 text-white px-1.5 py-0.5 rounded">{hh}</span>
                <span>:</span>
                <span className="bg-slate-900 text-white px-1.5 py-0.5 rounded">{mm}</span>
                <span>:</span>
                <span className="bg-slate-900 text-white px-1.5 py-0.5 rounded">{ss}</span>
              </div>
            </div>
            <Link
              to="/products?sort=bestseller"
              className="text-xs font-semibold text-[#0D9488] hover:underline"
            >
              Xem tất cả &gt;
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
            {flashSaleProducts.map((product) => (
              <FlashSaleCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      )}

      {/* Gợi ý hôm nay */}
      <section className="space-y-3">
        <div className="bg-white rounded-t-xl border-b-4 border-[#0D9488] px-4 py-3 text-center shadow-sm">
          <h2 className="text-sm sm:text-base font-extrabold text-[#0D9488] uppercase tracking-wider">
            Gợi ý hôm nay
          </h2>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-2.5">
          {suggestedProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>

        <div className="pt-2 text-center">
          <Link
            to="/products"
            className="inline-block bg-white hover:bg-[#F0FDFA] text-[#0D9488] border border-[#0D9488] font-semibold px-10 py-2.5 rounded-md text-sm shadow-sm transition"
          >
            Xem thêm sản phẩm & Bộ lọc kỹ thuật
          </Link>
        </div>
      </section>
    </div>
  );
}
