import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Search, Pencil, Eye, EyeOff } from 'lucide-react';
import { adminApi } from '../../api/adminApi.js';
import { useToast } from '../../components/common/ToastProvider.jsx';
import StatusBadge from '../../components/admin/StatusBadge.jsx';

export default function AdminProductsPage() {
  const { showToast } = useToast();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [filters, setFilters] = useState({
    keyword: '',
    categoryId: '',
    brandId: '',
    status: '',
  });

  const loadProducts = async (params = filters) => {
    const list = await adminApi.getProducts(params);
    setProducts(list);
  };

  useEffect(() => {
    Promise.all([adminApi.getCategories(), adminApi.getBrands()]).then(([cats, brs]) => {
      setCategories(cats);
      setBrands(brs);
    }).catch(err => showToast(err.message, 'error'));
  }, []);

  useEffect(() => {
    loadProducts(filters).catch(err => showToast(err.message, 'error'));
  }, [filters]);

  const handleToggleVisibility = async (product) => {
    try {
      const nextStatus = product.status === 'ACTIVE' ? 'HIDDEN' : 'ACTIVE';
      await adminApi.updateProductStatus(product.id, nextStatus);
      await loadProducts(filters);
      showToast(`Đã chuyển sản phẩm sang trạng thái ${nextStatus}`);
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900">Quản lý Sản phẩm & Biến thể SKU</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Quản lý sản phẩm gốc, thông số kỹ thuật JSON, giá khuyến mãi theo từng SKU và trợ lý AI viết mô tả
          </p>
        </div>
        <Link
          to="/admin/products/new"
          className="inline-flex items-center gap-1.5 bg-[#0D9488] hover:bg-[#0F766E] text-white text-xs font-bold px-4 py-2.5 rounded-lg shadow-sm"
        >
          <Plus className="w-4 h-4" /> Thêm sản phẩm mới
        </Link>
      </div>

      <div className="bg-white rounded-xl border border-[#E2E8F0] p-4 shadow-sm grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Tìm theo tên hoặc mã SKU..."
            value={filters.keyword}
            onChange={(e) => setFilters({ ...filters, keyword: e.target.value })}
            className="w-full pl-9 pr-3 py-2 rounded-lg border border-[#E2E8F0] text-sm focus:border-[#0D9488] focus:outline-none"
          />
        </div>

        <select
          value={filters.categoryId}
          onChange={(e) => setFilters({ ...filters, categoryId: e.target.value })}
          className="px-3 py-2 rounded-lg border border-[#E2E8F0] text-sm focus:border-[#0D9488] focus:outline-none"
        >
          <option value="">Tất cả danh mục</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>

        <select
          value={filters.brandId}
          onChange={(e) => setFilters({ ...filters, brandId: e.target.value })}
          className="px-3 py-2 rounded-lg border border-[#E2E8F0] text-sm focus:border-[#0D9488] focus:outline-none"
        >
          <option value="">Tất cả thương hiệu</option>
          {brands.map((b) => (
            <option key={b.id} value={b.id}>
              {b.name}
            </option>
          ))}
        </select>

        <select
          value={filters.status}
          onChange={(e) => setFilters({ ...filters, status: e.target.value })}
          className="px-3 py-2 rounded-lg border border-[#E2E8F0] text-sm focus:border-[#0D9488] focus:outline-none"
        >
          <option value="">Tất cả trạng thái</option>
          <option value="ACTIVE">Đang bán (ACTIVE)</option>
          <option value="DRAFT">Bản nháp (DRAFT)</option>
          <option value="HIDDEN">Đang ẩn (HIDDEN)</option>
        </select>
      </div>

      <div className="bg-white rounded-xl border border-[#E2E8F0] shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-xs text-slate-500 border-b border-[#E2E8F0]">
              <tr>
                <th className="px-4 py-3 text-left font-semibold">Sản phẩm</th>
                <th className="px-4 py-3 text-left font-semibold">Danh mục</th>
                <th className="px-4 py-3 text-left font-semibold">Thương hiệu</th>
                <th className="px-4 py-3 text-center font-semibold">Số SKU</th>
                <th className="px-4 py-3 text-right font-semibold">Tổng tồn kho</th>
                <th className="px-4 py-3 text-left font-semibold">Trạng thái</th>
                <th className="px-4 py-3 text-right font-semibold">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {products.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-xs text-slate-500">
                    Không tìm thấy sản phẩm phù hợp điều kiện lọc.
                  </td>
                </tr>
              ) : (
                products.map((p) => {
                  const totalStock = (p.variants || []).reduce(
                    (sum, v) => sum + Number(v.stockQuantity || 0),
                    0
                  );
                  return (
                    <tr key={p.id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3 min-w-[260px]">
                          <img
                            src={p.images?.[0]}
                            alt={p.name}
                            className="w-12 h-12 rounded-lg border border-[#E2E8F0] object-cover shrink-0"
                          />
                          <div className="min-w-0">
                            <div className="font-semibold text-slate-800 line-clamp-1">{p.name}</div>
                            <div className="text-[11px] font-mono text-slate-400 truncate">
                              {p.slug}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-600">{p.categoryName}</td>
                      <td className="px-4 py-3 text-xs font-medium text-slate-700">{p.brandName}</td>
                      <td className="px-4 py-3 text-center">
                        <span className="px-2 py-0.5 rounded bg-slate-100 text-xs font-bold text-slate-700">
                          {(p.variants || []).length}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right font-bold text-xs">
                        <span className={totalStock <= 5 ? 'text-red-600' : 'text-slate-800'}>
                          {totalStock}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge status={p.status || 'ACTIVE'} />
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <Link
                            to={`/admin/products/${p.id}/edit`}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#E2E8F0] text-xs font-semibold text-[#0D9488] hover:bg-[#F0FDFA]"
                          >
                            <Pencil className="w-3.5 h-3.5" /> Sửa & SKU
                          </Link>
                          <button
                            type="button"
                            onClick={() => handleToggleVisibility(p)}
                            className="p-1.5 rounded-lg border border-[#E2E8F0] text-slate-500 hover:text-amber-600 hover:bg-amber-50"
                            title={p.status === 'ACTIVE' ? 'Ẩn sản phẩm' : 'Hiển thị sản phẩm'}
                          >
                            {p.status === 'ACTIVE' ? (
                              <EyeOff className="w-4 h-4" />
                            ) : (
                              <Eye className="w-4 h-4" />
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
