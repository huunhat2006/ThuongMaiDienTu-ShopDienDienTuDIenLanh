import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, X } from 'lucide-react';
import { storefrontApi } from '../../api/storefrontApi.js';
import TechSpecFilterSidebar from '../../components/product/TechSpecFilterSidebar.jsx';
import ProductCard from '../../components/product/ProductCard.jsx';
import Pagination from '../../components/common/Pagination.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';

const SORT_OPTIONS = [
  { key: 'relevant', label: 'Liên quan' },
  { key: 'newest', label: 'Mới nhất' },
  { key: 'bestseller', label: 'Bán chạy' },
  { key: 'price_asc', label: 'Giá: Thấp đến Cao' },
  { key: 'price_desc', label: 'Giá: Cao đến Thấp' },
];

export default function CatalogPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  const [filters, setFilters] = useState({
    keyword: searchParams.get('keyword') || '',
    categoryId: searchParams.get('categoryId') ? Number(searchParams.get('categoryId')) : null,
    brandIds: [],
    minPrice: '',
    maxPrice: '',
    inverter: searchParams.get('inverter') === 'true' ? true : null,
    powerHp: '',
    powerWattsRange: '',
    capacityRange: '',
    screenInch: '',
    gasType: '',
    sort: searchParams.get('sort') || 'relevant',
    page: 1,
  });

  const [result, setResult] = useState({ items: [], totalElements: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setFilters((prev) => ({
      ...prev,
      keyword: searchParams.get('keyword') || '',
      categoryId: searchParams.get('categoryId') ? Number(searchParams.get('categoryId')) : null,
      inverter: searchParams.get('inverter') === 'true' ? true : prev.inverter,
      sort: searchParams.get('sort') || prev.sort,
      page: 1,
    }));
  }, [searchParams]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    storefrontApi.getProducts({ ...filters, size: 12 }).then((res) => {
      if (active) {
        setResult(res);
        setLoading(false);
      }
    });
    return () => {
      active = false;
    };
  }, [filters]);

  const updateFilters = (patch) => {
    setFilters((prev) => ({ ...prev, ...patch }));
  };

  const resetAll = () => {
    setSearchParams({});
    setFilters({
      keyword: '',
      categoryId: null,
      brandIds: [],
      minPrice: '',
      maxPrice: '',
      inverter: null,
      powerHp: '',
      powerWattsRange: '',
      capacityRange: '',
      screenInch: '',
      gasType: '',
      sort: 'relevant',
      page: 1,
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-5">
      <div className="flex flex-col lg:flex-row gap-5">
        {/* Desktop Sidebar */}
        <div className="hidden lg:block w-64 shrink-0">
          <TechSpecFilterSidebar
            filters={filters}
            onChange={updateFilters}
            onReset={resetAll}
          />
        </div>

        {/* Mobile Filter Drawer */}
        {mobileFilterOpen && (
          <div className="fixed inset-0 z-50 bg-black/50 lg:hidden flex">
            <div className="w-80 max-w-full bg-white h-full overflow-y-auto p-3">
              <div className="flex items-center justify-between mb-2">
                <span className="font-bold text-slate-900">Bộ lọc sản phẩm</span>
                <button
                  type="button"
                  onClick={() => setMobileFilterOpen(false)}
                  className="p-1.5 rounded hover:bg-slate-100"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <TechSpecFilterSidebar
                filters={filters}
                onChange={(patch) => {
                  updateFilters(patch);
                  setMobileFilterOpen(false);
                }}
                onReset={() => {
                  resetAll();
                  setMobileFilterOpen(false);
                }}
              />
            </div>
          </div>
        )}

        {/* Main Content */}
        <div className="flex-1 min-w-0 space-y-4">
          {/* Sort Bar */}
          <div className="bg-white rounded-lg border border-slate-200 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setMobileFilterOpen(true)}
                className="lg:hidden inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-[#0D9488] text-[#0D9488] text-xs font-semibold"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" /> Bộ lọc
              </button>

              <span className="text-xs text-slate-500 hidden sm:inline">Sắp xếp theo:</span>
              {SORT_OPTIONS.map((opt) => (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => updateFilters({ sort: opt.key, page: 1 })}
                  className={`px-3 py-1.5 rounded text-xs font-medium transition ${
                    filters.sort === opt.key
                      ? 'bg-[#0D9488] text-white shadow-sm'
                      : 'bg-slate-100 text-slate-700 hover:bg-[#F0FDFA] hover:text-[#0D9488]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <div className="text-xs text-slate-500">
              Tìm thấy <strong className="text-[#0D9488]">{result.totalElements}</strong> sản phẩm
              {filters.keyword && (
                <span>
                  {' '}
                  cho từ khóa <strong>&ldquo;{filters.keyword}&rdquo;</strong>
                </span>
              )}
            </div>
          </div>

          {/* Product Grid */}
          {loading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                <div key={n} className="bg-white rounded-md h-72 animate-pulse border border-slate-100" />
              ))}
            </div>
          ) : result.items.length === 0 ? (
            <EmptyState
              title="Không có sản phẩm phù hợp bộ lọc"
              description="Hãy thử bỏ bớt điều kiện thông số kỹ thuật hoặc mở rộng khoảng giá."
              action={
                <button
                  type="button"
                  onClick={resetAll}
                  className="bg-[#0D9488] hover:bg-[#0F766E] text-white px-4 py-2 rounded-lg text-sm font-semibold"
                >
                  Đặt lại bộ lọc
                </button>
              }
            />
          ) : (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                {result.items.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
              <Pagination
                page={filters.page}
                totalPages={result.totalPages}
                onPageChange={(nextPage) => updateFilters({ page: nextPage })}
              />
            </>
          )}
        </div>
      </div>
    </div>
  );
}
