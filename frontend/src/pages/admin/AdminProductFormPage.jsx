import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Plus, Trash2, Save } from 'lucide-react';
import { adminApi } from '../../api/adminApi.js';
import { toSlug } from '../../utils/slugify.js';
import { sanitizeProductHtml } from '../../utils/sanitizeHtml.js';
import { useToast } from '../../components/common/ToastProvider.jsx';
import DynamicSpecsEditor from '../../components/admin/DynamicSpecsEditor.jsx';
import VariantTableEditor from '../../components/admin/VariantTableEditor.jsx';
import AiDescriptionGenerator from '../../components/admin/AiDescriptionGenerator.jsx';

export default function AdminProductFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [slugManual, setSlugManual] = useState(isEdit);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    name: '',
    slug: '',
    categoryId: 1,
    brandId: 1,
    status: 'DRAFT',
    warrantyMonths: 24,
    images: [''],
    titleSeo: '',
    shortDescription: '',
    detailedDescription: '',
    highlights: [],
    suggestedTags: [],
    targetAudience: '',
  });

  const [specEntries, setSpecEntries] = useState([
    { key: 'inverter', value: 'true' },
    { key: 'gas_type', value: 'R32' },
  ]);

  const [variants, setVariants] = useState([
    {
      id: null,
      skuCode: '',
      variantName: '',
      attributesText: '{"power_hp":"1.5HP","color":"Trắng"}',
      originalPrice: 12000000,
      salePrice: 10500000,
      stockQuantity: 10,
    },
  ]);

  useEffect(() => {
    Promise.all([adminApi.getCategories(), adminApi.getBrands()]).then(([cats, brs]) => {
      setCategories(cats);
      setBrands(brs);
    }).catch(err => showToast(err.message, 'error'));

    if (isEdit) {
      adminApi.getProductById(id).then((p) => {
        setForm({
          name: p.name || '',
          slug: p.slug || '',
          categoryId: p.categoryId || 1,
          brandId: p.brandId || 1,
          status: p.status || 'ACTIVE',
          warrantyMonths: p.warrantyMonths ?? 24,
          images: p.images?.length && !p.images[0].startsWith('data:') ? p.images : [''],
          titleSeo: p.titleSeo || '',
          shortDescription: p.shortDescription || '',
          detailedDescription: p.detailedDescription || '',
          highlights: p.highlights || [],
          suggestedTags: p.suggestedTags || [],
          targetAudience: p.targetAudience || '',
        });

        if (p.specs) {
          setSpecEntries(
            Object.entries(p.specs).map(([key, value]) => ({
              key,
              value: String(value),
            }))
          );
        }

        if (p.variants?.length) {
          setVariants(
            p.variants.map((v) => ({
              ...v,
              attributesText: JSON.stringify(v.attributes || {}),
            }))
          );
        }
      }).catch(err => { showToast(err.message, 'error'); navigate('/admin/products'); });
    }
  }, [id, isEdit]);

  const handleApplyAiDraft = (draft) => {
    setForm((prev) => ({
      ...prev,
      status: 'DRAFT',
      titleSeo: draft.title_seo || prev.titleSeo,
      shortDescription: draft.short_description || prev.shortDescription,
      detailedDescription: sanitizeProductHtml(
        draft.detailed_description_html || prev.detailedDescription
      ),
      highlights: draft.highlights || prev.highlights,
      suggestedTags: draft.suggested_tags || prev.suggestedTags,
      targetAudience: draft.target_audience || prev.targetAudience,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    for (const v of variants) {
      if (!v.skuCode?.trim() || !v.variantName?.trim()) {
        showToast('Mỗi biến thể SKU phải có Mã SKU và Tên phân loại.', 'error');
        return;
      }
      if (Number(v.salePrice) > Number(v.originalPrice)) {
        showToast(`SKU ${v.skuCode}: Giá khuyến mãi phải nhỏ hơn hoặc bằng Giá gốc.`, 'error');
        return;
      }
      if (Number(v.stockQuantity) < 0) {
        showToast(`SKU ${v.skuCode}: Tồn kho không được âm.`, 'error');
        return;
      }
    }

    const skuSet = new Set(variants.map((v) => v.skuCode.trim().toUpperCase()));
    if (skuSet.size !== variants.length) {
      showToast('Danh sách biến thể chứa mã SKU trùng lặp.', 'error');
      return;
    }

    const keys = specEntries.map(row => row.key.trim()).filter(Boolean);
    if (!variants.length || new Set(keys).size !== keys.length || !form.name.trim()) {
      showToast('Cần tên sản phẩm, ít nhất một SKU và thông số không trùng tên.', 'error');
      return;
    }
    const specs = Object.create(null);
    for (const { key, value } of specEntries) {
      const field = key.trim();
      if (!field) continue;
      const text = String(value).trim();
      if (field === 'inverter' && !['true', 'false', 'có', 'không'].includes(text.toLowerCase())) {
        showToast('Inverter chỉ nhận Có, Không, true hoặc false.', 'error');
        return;
      }
      specs[field] = field === 'inverter' ? ['true', 'có'].includes(text.toLowerCase()) : text;
    }

    const parsedVariants = [];
    for (const v of variants) {
      let attributes = {};
      try {
        attributes = v.attributesText ? JSON.parse(v.attributesText) : {};
        if (!attributes || typeof attributes !== 'object' || Array.isArray(attributes)) throw new Error();
      } catch {
        showToast('Thuộc tính của ' + v.skuCode + ' phải là một đối tượng JSON hợp lệ.', 'error');
        return;
      }
      parsedVariants.push({
        id: v.id,
        skuCode: v.skuCode.trim().toUpperCase(),
        variantName: v.variantName.trim(),
        attributes,
        originalPrice: Number(v.originalPrice),
        salePrice: Number(v.salePrice),
        stockQuantity: Number(v.stockQuantity),
      });
    }

    setSaving(true);
    try {
      await adminApi.saveProduct(isEdit ? id : null, {
        ...form,
        images: form.images.map((s) => s.trim()).filter(Boolean),
        specs,
        variants: parsedVariants,
      });
      showToast(isEdit ? 'Cập nhật sản phẩm thành công!' : 'Tạo sản phẩm mới thành công!');
      navigate('/admin/products');
    } catch (err) {
      showToast(err?.message || 'Không thể lưu sản phẩm.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const selectedCategoryName =
    categories.find((c) => Number(c.id) === Number(form.categoryId))?.name || 'Điện máy';

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link
            to="/admin/products"
            className="p-2 rounded-lg bg-white border border-[#E2E8F0] text-slate-600 hover:border-[#0D9488] hover:text-[#0D9488]"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <h1 className="text-xl font-extrabold text-slate-900">
              {isEdit ? 'Cập nhật Sản phẩm & Biến thể SKU' : 'Thêm Sản phẩm & Biến thể SKU'}
            </h1>
            <p className="text-xs text-slate-500">
              Quản lý thông tin cơ bản, thông số kỹ thuật, nhiều biến thể SKU và trợ lý AI sinh nội dung
            </p>
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-1.5 bg-[#0D9488] hover:bg-[#0F766E] text-white font-bold px-5 py-2.5 rounded-lg text-sm shadow-sm disabled:opacity-60"
        >
          <Save className="w-4 h-4" />
          {saving ? 'Đang lưu...' : 'Lưu sản phẩm'}
        </button>
      </div>

      <section className="bg-white rounded-xl border border-[#E2E8F0] p-5 shadow-sm space-y-4">
        <h2 className="font-bold text-slate-900 text-base border-l-4 border-[#0D9488] pl-3">
          1. Thông tin cơ bản
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Tên sản phẩm *
            </label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => {
                const name = e.target.value;
                setForm((prev) => ({
                  ...prev,
                  name,
                  slug: slugManual ? prev.slug : toSlug(name),
                }));
              }}
              placeholder="VD: Điều hòa Daikin Inverter 1.5 HP ATKF35YVMV"
              className="w-full px-3 py-2 rounded-lg border border-[#E2E8F0] text-sm focus:border-[#0D9488] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Slug URL *</label>
            <input
              type="text"
              required
              value={form.slug}
              onChange={(e) => {
                setSlugManual(true);
                setForm({ ...form, slug: e.target.value });
              }}
              className="w-full px-3 py-2 rounded-lg border border-[#E2E8F0] text-sm font-mono focus:border-[#0D9488] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Danh mục *</label>
            <select
              value={form.categoryId}
              onChange={(e) => setForm({ ...form, categoryId: Number(e.target.value) })}
              className="w-full px-3 py-2 rounded-lg border border-[#E2E8F0] text-sm focus:border-[#0D9488] focus:outline-none"
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Thương hiệu *</label>
            <select
              value={form.brandId}
              onChange={(e) => setForm({ ...form, brandId: Number(e.target.value) })}
              className="w-full px-3 py-2 rounded-lg border border-[#E2E8F0] text-sm focus:border-[#0D9488] focus:outline-none"
            >
              {brands.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Trạng thái xuất bản
            </label>
            <select
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-[#E2E8F0] text-sm focus:border-[#0D9488] focus:outline-none"
            >
              <option value="DRAFT">Bản nháp (DRAFT)</option>
              <option value="ACTIVE">Đang bán (ACTIVE)</option>
              <option value="HIDDEN">Đang ẩn (HIDDEN)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Bảo hành (tháng)
            </label>
            <input
              type="number"
              min="0"
              value={form.warrantyMonths}
              onChange={(e) => setForm({ ...form, warrantyMonths: Number(e.target.value) })}
              className="w-full px-3 py-2 rounded-lg border border-[#E2E8F0] text-sm focus:border-[#0D9488] focus:outline-none"
            />
          </div>
        </div>

        <div className="space-y-2">
          <label className="block text-xs font-semibold text-slate-700">Danh sách URL ảnh</label>
          {form.images.map((url, idx) => (
            <div key={idx} className="flex gap-2">
              <input
                type="text"
                placeholder="https://... hoặc để trống dùng ảnh minh họa ngành hàng"
                value={url}
                onChange={(e) =>
                  setForm({
                    ...form,
                    images: form.images.map((item, i) => (i === idx ? e.target.value : item)),
                  })
                }
                className="flex-1 px-3 py-2 rounded-lg border border-[#E2E8F0] text-sm focus:border-[#0D9488] focus:outline-none"
              />
              {form.images.length > 1 && (
                <button
                  type="button"
                  onClick={() =>
                    setForm({ ...form, images: form.images.filter((_, i) => i !== idx) })
                  }
                  className="p-2 rounded-lg border border-[#E2E8F0] text-slate-500 hover:text-red-600"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          ))}
          <button
            type="button"
            onClick={() => setForm({ ...form, images: [...form.images, ''] })}
            className="inline-flex items-center gap-1 text-xs font-bold text-[#0D9488] hover:underline"
          >
            <Plus className="w-3.5 h-3.5" /> Thêm URL ảnh
          </button>
        </div>
      </section>

      <AiDescriptionGenerator
        productName={form.name}
        categoryName={selectedCategoryName}
        specsJson={Object.fromEntries(specEntries.map(({ key, value }) => [key, value]))}
        onApplyDraft={handleApplyAiDraft}
      />

      <section className="bg-white rounded-xl border border-[#E2E8F0] p-5 shadow-sm space-y-4">
        <h2 className="font-bold text-slate-900 text-base border-l-4 border-[#0D9488] pl-3">
          2. Nội dung mô tả sản phẩm (Có thể chỉnh sửa thủ công)
        </h2>

        <div className="space-y-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Tiêu đề SEO</label>
            <input
              type="text"
              value={form.titleSeo}
              onChange={(e) => setForm({ ...form, titleSeo: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-[#E2E8F0] text-sm focus:border-[#0D9488] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Mô tả ngắn</label>
            <textarea
              rows={2}
              value={form.shortDescription}
              onChange={(e) => setForm({ ...form, shortDescription: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-[#E2E8F0] text-sm focus:border-[#0D9488] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Mô tả chi tiết (HTML an toàn)
            </label>
            <textarea
              rows={5}
              value={form.detailedDescription}
              onChange={(e) => setForm({ ...form, detailedDescription: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-[#E2E8F0] text-xs font-mono focus:border-[#0D9488] focus:outline-none"
            />
          </div>
        </div>
      </section>

      <section className="bg-white rounded-xl border border-[#E2E8F0] p-5 shadow-sm space-y-4">
        <h2 className="font-bold text-slate-900 text-base border-l-4 border-[#0D9488] pl-3">
          3. Thông số kỹ thuật động (specs_json)
        </h2>
        <DynamicSpecsEditor entries={specEntries} onChange={setSpecEntries} />
      </section>

      <section className="bg-white rounded-xl border border-[#E2E8F0] p-5 shadow-sm space-y-4">
        <h2 className="font-bold text-slate-900 text-base border-l-4 border-[#0D9488] pl-3">
          4. Quản lý Đa biến thể SKU (product_variants)
        </h2>
        <VariantTableEditor variants={variants} onChange={setVariants} />
      </section>
    </form>
  );
}
