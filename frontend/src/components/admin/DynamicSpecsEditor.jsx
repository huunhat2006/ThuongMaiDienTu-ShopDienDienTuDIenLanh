import { Plus, Trash2 } from 'lucide-react';

const PRESET_SPECS = [
  ['inverter', 'true', 'Inverter'],
  ['power_hp', '1.5HP', 'Công suất lạnh'],
  ['capacity_liters', '350', 'Dung tích'],
  ['gas_type', 'R32', 'Loại gas'],
  ['screen_inch', '55', 'Kích thước màn hình'],
  ['power_watts', '1100', 'Công suất điện'],
  ['origin', 'Thái Lan', 'Xuất xứ'],
];

export default function DynamicSpecsEditor({ entries = [], onChange }) {
  const addRow = (key = '', value = '') => {
    onChange([...entries, { key, value }]);
  };

  const updateRow = (idx, field, val) => {
    onChange(entries.map((item, i) => (i === idx ? { ...item, [field]: val } : item)));
  };

  const removeRow = (idx) => {
    onChange(entries.filter((_, i) => i !== idx));
  };

  const applyPreset = (key, value) => {
    if (entries.some((e) => e.key.toLowerCase() === key.toLowerCase())) return;
    addRow(key, value);
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-semibold text-slate-600">Gợi ý nhanh ngành điện máy:</span>
        <div className="flex flex-wrap gap-1.5">
          {PRESET_SPECS.map(([k, v, label]) => (
            <button
              key={k}
              type="button"
              onClick={() => applyPreset(k, v)}
              className="text-[11px] px-2.5 py-1 rounded-full bg-[#F0FDFA] text-[#0D9488] border border-teal-200 hover:bg-teal-100 font-medium"
            >
              + {label}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        {entries.map((row, idx) => (
          <div key={idx} className="grid grid-cols-12 gap-2 items-center">
            <input
              type="text"
              placeholder="Tên thông số (VD: Loại gas)"
              value={row.key}
              onChange={(e) => updateRow(idx, 'key', e.target.value)}
              className="col-span-5 px-3 py-2 rounded-lg border border-[#E2E8F0] text-sm focus:border-[#0D9488] focus:outline-none"
            />
            <input
              type="text"
              placeholder="Giá trị (VD: R32)"
              value={row.value}
              onChange={(e) => updateRow(idx, 'value', e.target.value)}
              className="col-span-6 px-3 py-2 rounded-lg border border-[#E2E8F0] text-sm focus:border-[#0D9488] focus:outline-none"
            />
            <button
              type="button"
              onClick={() => removeRow(idx)}
              className="col-span-1 p-2 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 flex justify-center"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={() => addRow('', '')}
        className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0D9488] hover:text-[#0F766E]"
      >
        <Plus className="w-4 h-4" /> Thêm dòng thông số kỹ thuật
      </button>
    </div>
  );
}
