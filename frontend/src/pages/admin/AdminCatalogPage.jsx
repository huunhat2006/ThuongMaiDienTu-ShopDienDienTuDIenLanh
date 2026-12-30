import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, Eye, EyeOff, AlertCircle } from 'lucide-react';
import { adminApi } from '../../api/adminApi.js';
import { toSlug } from '../../utils/slugify.js';
import { useToast } from '../../components/common/ToastProvider.jsx';
import Modal from '../../components/common/Modal.jsx';

export default function AdminCatalogPage() {
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState('categories');
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [errorBanner, setErrorBanner] = useState('');

  const [modalState, setModalState] = useState({
    open: false,
    type: 'category',
    id: null,
    name: '',
    slug: '',
    isActive: true,
    slugManual: false,
  });

  const loadData = async () => {
    const [catList, brandList] = await Promise.all([
      adminApi.getCategories(),
      adminApi.getBrands(),
    ]);
    setCategories(catList);
    setBrands(brandList);
  };

  useEffect(() => {
    loadData().catch(err => showToast(err.message, 'error'));
  }, []);

  const openModal = (type, item = null) => {
    setErrorBanner('');
    setModalState({
      open: true,
      type,
      id: item?.id || null,
      name: item?.name || '',
      slug: item?.slug || '',
      isActive: item ? Boolean(item.isActive) : true,
      slugManual: Boolean(item),
    });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const payload = {
      name: modalState.name.trim(),
      slug: modalState.slug.trim() || toSlug(modalState.name),
      isActive: modalState.isActive,
    };
    try {
      if (modalState.type === 'category') {
        if (modalState.id) {
          await adminApi.updateCategory(modalState.id, payload);
        } else {
          await adminApi.createCategory(payload);
        }
      } else if (modalState.id) {
        await adminApi.updateBrand(modalState.id, payload);
      } else {
        await adminApi.createBrand(payload);
      }
      await loadData();
      setModalState((prev) => ({ ...prev, open: false }));
      showToast('Lưu dữ liệu thành công!');
    } catch (err) {
      showToast(err?.message || 'Không thể lưu dữ liệu.', 'error');
    }
  };

  const handleToggleActive = async (type, item) => {
    try {
      setErrorBanner('');
      if (type === 'category') {
        await adminApi.updateCategory(item.id, { isActive: !item.isActive });
      } else {
        await adminApi.updateBrand(item.id, { isActive: !item.isActive });
      }
      await loadData();
      showToast(`Đã ${item.isActive ? 'ẩn' : 'kích hoạt'} ${item.name}`);
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDelete = async (type, item) => {
    setErrorBanner('');
    if (!window.confirm(`Xác nhận xóa "${item.name}"?`)) return;
    try {
      if (type === 'category') {
        await adminApi.deleteCategory(item.id);
      } else {
        await adminApi.deleteBrand(item.id);
      }
      await loadData();
      showToast(`Đã xóa ${item.name}`);
    } catch (err) {
      const msg = err?.message || 'Không thể xóa mục đang có sản phẩm liên kết.';
      setErrorBanner(msg);
      showToast(msg, 'error');
    }
  };

  const currentList = activeTab === 'categories' ? categories : brands;
  const currentType = activeTab === 'categories' ? 'category' : 'brand';

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900">Danh mục & Thương hiệu</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Tự động tạo Slug không dấu và bảo vệ toàn vẹn dữ liệu khi xóa danh mục đang liên kết sản phẩm
          </p>
        </div>
        <button
          type="button"
          onClick={() => openModal(currentType)}
          className="inline-flex items-center gap-1.5 bg-[#0D9488] hover:bg-[#0F766E] text-white text-xs font-bold px-4 py-2.5 rounded-lg shadow-sm"
        >
          <Plus className="w-4 h-4" />
          {activeTab === 'categories' ? 'Thêm Danh mục' : 'Thêm Thương hiệu'}
        </button>
      </div>

      {errorBanner && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-3.5 flex items-start gap-2.5 text-xs text-red-700">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <div>
            <div className="font-bold">Ràng buộc nghiệp vụ (400 Bad Request)</div>
            <p className="mt-0.5">{errorBanner}</p>
          </div>
        </div>
      )}

      <div className="bg-white rounded-xl border border-[#E2E8F0] shadow-sm overflow-hidden">
        <div className="flex border-b border-[#E2E8F0] px-4">
          {[
            { key: 'categories', label: `Danh mục (${categories.length})` },
            { key: 'brands', label: `Thương hiệu (${brands.length})` },
          ].map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => {
                setErrorBanner('');
                setActiveTab(tab.key);
              }}
              className={`px-5 py-3.5 text-sm font-bold border-b-2 transition ${
                activeTab === tab.key
                  ? 'border-[#0D9488] text-[#0D9488]'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-xs text-slate-500 border-b border-[#E2E8F0]">
              <tr>
                <th className="px-5 py-3 text-left font-semibold">Tên</th>
                <th className="px-5 py-3 text-left font-semibold">Slug URL</th>
                <th className="px-5 py-3 text-left font-semibold">Trạng thái</th>
                <th className="px-5 py-3 text-right font-semibold">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {currentList.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-3 font-semibold text-slate-800">{item.name}</td>
                  <td className="px-5 py-3 font-mono text-xs text-slate-500">{item.slug}</td>
                  <td className="px-5 py-3">
                    <span
                      className={`inline-flex px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                        item.isActive
                          ? 'bg-[#F0FDFA] text-[#0D9488] border-teal-200'
                          : 'bg-slate-100 text-slate-500 border-slate-200'
                      }`}
                    >
                      {item.isActive ? 'Hiển thị' : 'Đang ẩn'}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openModal(currentType, item)}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-[#0D9488] hover:bg-[#F0FDFA]"
                        title="Sửa"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleToggleActive(currentType, item)}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-amber-600 hover:bg-amber-50"
                        title={item.isActive ? 'Ẩn' : 'Hiện'}
                      >
                        {item.isActive ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(currentType, item)}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-red-600 hover:bg-red-50"
                        title="Xóa"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal
        isOpen={modalState.open}
        onClose={() => setModalState((prev) => ({ ...prev, open: false }))}
        title={
          modalState.id
            ? `Cập nhật ${modalState.type === 'category' ? 'Danh mục' : 'Thương hiệu'}`
            : `Thêm ${modalState.type === 'category' ? 'Danh mục' : 'Thương hiệu'}`
        }
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Tên hiển thị *</label>
            <input
              type="text"
              required
              value={modalState.name}
              onChange={(e) => {
                const name = e.target.value;
                setModalState((prev) => ({
                  ...prev,
                  name,
                  slug: prev.slugManual ? prev.slug : toSlug(name),
                }));
              }}
              className="w-full px-3 py-2 rounded-lg border border-[#E2E8F0] text-sm focus:border-[#0D9488] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Đường dẫn Slug *
            </label>
            <input
              type="text"
              required
              value={modalState.slug}
              onChange={(e) =>
                setModalState((prev) => ({ ...prev, slug: e.target.value, slugManual: true }))
              }
              className="w-full px-3 py-2 rounded-lg border border-[#E2E8F0] text-sm font-mono focus:border-[#0D9488] focus:outline-none"
            />
          </div>

          <label className="flex items-center gap-2 text-xs text-slate-700">
            <input
              type="checkbox"
              checked={modalState.isActive}
              onChange={(e) =>
                setModalState((prev) => ({ ...prev, isActive: e.target.checked }))
              }
              className="rounded text-[#0D9488]"
            />
            Hiển thị trên Storefront
          </label>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setModalState((prev) => ({ ...prev, open: false }))}
              className="px-4 py-2 rounded-lg border border-[#E2E8F0] text-sm font-medium text-slate-600"
            >
              Hủy
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-lg bg-[#0D9488] hover:bg-[#0F766E] text-white text-sm font-bold"
            >
              Lưu thay đổi
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
