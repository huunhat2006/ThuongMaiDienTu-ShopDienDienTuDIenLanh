import { Plus, Trash2, AlertCircle } from 'lucide-react';

export default function VariantTableEditor({ variants = [], onChange }) {
  const addVariant = () => {
    onChange([
      ...variants,
      {
        id: null,
        skuCode: '',
        variantName: '',
        attributesText: '{"color":"Trắng"}',
        originalPrice: 0,
        salePrice: 0,
        stockQuantity: 0,
      },
    ]);
  };

  const updateVariant = (idx, field, val) => {
    onChange(variants.map((v, i) => (i === idx ? { ...v, [field]: val } : v)));
  };

  const removeVariant = (idx) => {
    if (variants.length <= 1) return;
    onChange(variants.filter((_, i) => i !== idx));
  };

  return (
    <div className="space-y-3">
      <div className="overflow-x-auto border border-[#E2E8F0] rounded-xl">
        <table className="w-full text-sm min-w-[780px]">
          <thead className="bg-slate-50 text-xs font-bold text-slate-600 border-b border-[#E2E8F0]">
            <tr>
              <th className="px-3 py-2.5 text-left">Mã SKU *</th>
              <th className="px-3 py-2.5 text-left">Tên phân loại *</th>
              <th className="px-3 py-2.5 text-left">Thuộc tính (attributes_json)</th>
              <th className="px-3 py-2.5 text-right">Giá gốc (₫) *</th>
              <th className="px-3 py-2.5 text-right">Giá KM (₫) *</th>
              <th className="px-3 py-2.5 text-right">Tồn kho *</th>
              <th className="px-3 py-2.5 text-center">Xóa</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {variants.map((v, idx) => {
              const priceInvalid = Number(v.salePrice) > Number(v.originalPrice);
              return (
                <tr key={v.id ?? 'new-' + idx} className="align-top">
                  <td className="p-2.5">
                    <input
                      type="text"
                      required
                      placeholder="VD: DAIKIN-1.5HP"
                      value={v.skuCode}
                      onChange={(e) => updateVariant(idx, 'skuCode', e.target.value.toUpperCase())}
                      className="w-full px-2.5 py-1.5 rounded border border-[#E2E8F0] text-xs font-mono focus:border-[#0D9488] focus:outline-none"
                    />
                  </td>
                  <td className="p-2.5">
                    <input
                      type="text"
                      required
                      placeholder="VD: 1.5 HP - Trắng"
                      value={v.variantName}
                      onChange={(e) => updateVariant(idx, 'variantName', e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded border border-[#E2E8F0] text-xs focus:border-[#0D9488] focus:outline-none"
                    />
                  </td>
                  <td className="p-2.5">
                    <input
                      type="text"
                      placeholder='{"power_hp":"1.5HP"}'
                      value={v.attributesText}
                      onChange={(e) => updateVariant(idx, 'attributesText', e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded border border-[#E2E8F0] text-xs font-mono focus:border-[#0D9488] focus:outline-none"
                    />
                  </td>
                  <td className="p-2.5">
                    <input
                      type="number"
                      min="0"
                      required
                      value={v.originalPrice}
                      onChange={(e) => updateVariant(idx, 'originalPrice', Number(e.target.value))}
                      className="w-28 text-right px-2.5 py-1.5 rounded border border-[#E2E8F0] text-xs focus:border-[#0D9488] focus:outline-none"
                    />
                  </td>
                  <td className="p-2.5">
                    <input
                      type="number"
                      min="0"
                      required
                      value={v.salePrice}
                      onChange={(e) => updateVariant(idx, 'salePrice', Number(e.target.value))}
                      className={`w-28 text-right px-2.5 py-1.5 rounded border text-xs focus:outline-none ${
                        priceInvalid
                          ? 'border-red-400 bg-red-50 text-red-700'
                          : 'border-[#E2E8F0] focus:border-[#0D9488]'
                      }`}
                    />
                    {priceInvalid && (
                      <div className="text-[10px] text-red-600 mt-1 flex items-center gap-0.5">
                        <AlertCircle className="w-3 h-3 shrink-0" /> Giá KM ≤ Giá gốc
                      </div>
                    )}
                  </td>
                  <td className="p-2.5">
                    <input
                      type="number"
                      min="0"
                      required
                      value={v.stockQuantity}
                      onChange={(e) => updateVariant(idx, 'stockQuantity', Math.max(0, Number(e.target.value)))}
                      className="w-20 text-right px-2.5 py-1.5 rounded border border-[#E2E8F0] text-xs focus:border-[#0D9488] focus:outline-none"
                    />
                  </td>
                  <td className="p-2.5 text-center">
                    <button
                      type="button"
                      disabled={variants.length <= 1}
                      onClick={() => removeVariant(idx)}
                      className="p-1.5 rounded text-slate-400 hover:text-red-600 hover:bg-red-50 disabled:opacity-30"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <button
        type="button"
        onClick={addVariant}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F0FDFA] text-[#0D9488] border border-teal-200 hover:bg-teal-100 text-xs font-bold"
      >
        <Plus className="w-4 h-4" /> Thêm biến thể SKU
      </button>
    </div>
  );
}
