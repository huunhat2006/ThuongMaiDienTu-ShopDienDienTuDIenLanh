import { useEffect, useState } from 'react';
import { Filter, RotateCcw } from 'lucide-react';
import { useOutletContext } from 'react-router-dom';

export default function TechSpecFilterSidebar({ filters, onChange, onReset }) {
  const { categories, brands } = useOutletContext();
  const options = categories.find(item => item.id === filters.categoryId)?.filterKeys;
  const shows = key => !options || options.includes(key);
  const [minInput, setMinInput] = useState(filters.minPrice || '');
  const [maxInput, setMaxInput] = useState(filters.maxPrice || '');

  useEffect(() => {
    setMinInput(filters.minPrice || '');
    setMaxInput(filters.maxPrice || '');
  }, [filters.minPrice, filters.maxPrice]);
  const toggleBrand = (brandId) => {
    const current = filters.brandIds || [];
    const next = current.includes(brandId)
      ? current.filter((id) => id !== brandId)
      : [...current, brandId];
    onChange({ brandIds: next, page: 1 });
  };

  const applyPrice = (e) => {
    e.preventDefault();
    if (minInput && maxInput && +minInput > +maxInput) return;
    onChange({ minPrice: minInput, maxPrice: maxInput, page: 1 });
  };

  return (
    <aside className="bg-white rounded-lg border border-slate-200 p-4 space-y-5 text-sm">
      <div className="flex items-center justify-between pb-2.5 border-b border-slate-100">
        <span className="font-bold text-slate-900 flex items-center gap-1.5 text-xs uppercase tracking-wide">
          <Filter className="w-4 h-4 text-[#0D9488]" /> Bộ lọc tìm kiếm
        </span>
        <button
          type="button"
          onClick={() => {
            setMinInput('');
            setMaxInput('');
            onReset();
          }}
          className="text-xs text-[#0D9488] hover:underline inline-flex items-center gap-1 font-medium"
        >
          <RotateCcw className="w-3 h-3" /> Xóa tất cả
        </button>
      </div>

      {/* Danh mục */}
      <div>
        <h4 className="font-semibold text-slate-800 text-xs uppercase mb-2.5">Theo Danh mục</h4>
        <ul className="space-y-1.5 text-xs">
          <li>
            <button
              type="button"
              onClick={() => onChange({ categoryId: null, page: 1 })}
              className={`w-full text-left px-2 py-1 rounded ${
                !filters.categoryId
                  ? 'bg-[#F0FDFA] text-[#0D9488] font-bold'
                  : 'text-slate-600 hover:text-[#0D9488]'
              }`}
            >
              Tất cả ngành hàng
            </button>
          </li>
          {categories.map((cat) => (
            <li key={cat.id}>
              <button
                type="button"
                onClick={() => onChange({ categoryId: cat.id, page: 1 })}
                className={`w-full text-left px-2 py-1 rounded flex justify-between items-center ${
                  Number(filters.categoryId) === cat.id
                    ? 'bg-[#F0FDFA] text-[#0D9488] font-bold'
                    : 'text-slate-600 hover:text-[#0D9488]'
                }`}
              >
                <span className="truncate">{cat.name}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>

      <hr className="border-slate-100" />

      {/* Thương hiệu */}
      <div>
        <h4 className="font-semibold text-slate-800 text-xs uppercase mb-2.5">Thương hiệu</h4>
        <div className="grid grid-cols-2 gap-1.5 text-xs">
          {brands.map((brand) => {
            const checked = (filters.brandIds || []).includes(brand.id);
            return (
              <label
                key={brand.id}
                className="flex items-center gap-1.5 cursor-pointer text-slate-700 hover:text-[#0D9488]"
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggleBrand(brand.id)}
                  className="rounded border-slate-300 text-[#0D9488] focus:ring-[#0D9488]"
                />
                <span className="truncate">{brand.name}</span>
              </label>
            );
          })}
        </div>
      </div>

      <hr className="border-slate-100" />

      {/* Khoảng giá */}
      <div>
        <h4 className="font-semibold text-slate-800 text-xs uppercase mb-2.5">Khoảng giá (₫)</h4>
        <form onSubmit={applyPrice} className="space-y-2">
          <div className="flex items-center gap-1.5">
            <input
              type="number"
              min="0"
              placeholder="₫ TỪ"
              value={minInput}
              onChange={(e) => setMinInput(e.target.value)}
              className="w-full px-2 py-1.5 text-xs border border-slate-300 rounded focus:border-[#0D9488] focus:outline-none"
            />
            <span className="text-slate-400">-</span>
            <input
              type="number"
              min="0"
              placeholder="₫ ĐẾN"
              value={maxInput}
              onChange={(e) => setMaxInput(e.target.value)}
              className="w-full px-2 py-1.5 text-xs border border-slate-300 rounded focus:border-[#0D9488] focus:outline-none"
            />
          </div>
          <div className="flex flex-wrap gap-1">
            {[
              { label: '< 5tr', min: '', max: '5000000' },
              { label: '5tr - 10tr', min: '5000000', max: '10000000' },
              { label: '10tr - 20tr', min: '10000000', max: '20000000' },
            ].map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => {
                  setMinInput(preset.min);
                  setMaxInput(preset.max);
                  onChange({ minPrice: preset.min, maxPrice: preset.max, page: 1 });
                }}
                className="text-[11px] px-2 py-0.5 rounded bg-slate-100 hover:bg-[#F0FDFA] hover:text-[#0D9488] text-slate-600"
              >
                {preset.label}
              </button>
            ))}
          </div>
          {minInput && maxInput && +minInput > +maxInput && <p role="alert" className="text-xs text-red-600">Giá tối đa phải từ giá tối thiểu trở lên.</p>}
          <button
            type="submit"
            className="w-full bg-[#0D9488] hover:bg-[#0F766E] text-white text-xs font-semibold py-2 rounded transition"
          >
            ÁP DỤNG
          </button>
        </form>
      </div>

      <hr className="border-slate-100" />

      {/* Thông số kỹ thuật động */}
      <div className="space-y-3">
        <h4 className="font-semibold text-slate-800 text-xs uppercase">Thông số kỹ thuật</h4>

        {shows('inverter') && (
          <label className="block text-xs font-medium text-slate-700">
            Công nghệ Inverter
            <select value={filters.inverter ?? ''} className="mt-1 w-full rounded border border-slate-200 p-2"
              onChange={event => onChange({ inverter: event.target.value === '' ? null : event.target.value === 'true', page: 1 })}>
              <option value="">Tất cả</option>
              <option value="true">Có Inverter</option>
              <option value="false">Không Inverter</option>
            </select>
          </label>
        )}

        {shows('power_hp') && (
          <div>
            <div className="text-xs font-medium text-slate-700 mb-1.5">Công suất lạnh (HP)</div>
            <div className="flex flex-wrap gap-1.5">
              {['1.0HP', '1.5HP', '2.0HP'].map((hp) => (
                <button
                  key={hp}
                  type="button"
                  onClick={() =>
                    onChange({ powerHp: filters.powerHp === hp ? '' : hp, page: 1 })
                  }
                  className={`px-2 py-1 text-xs rounded border ${
                    filters.powerHp === hp
                      ? 'border-[#0D9488] bg-[#F0FDFA] text-[#0D9488] font-semibold'
                      : 'border-slate-200 text-slate-600 hover:border-[#0D9488]'
                  }`}
                >
                  {hp}
                </button>
              ))}
            </div>
          </div>
        )}

        {shows('power_watts') && (
          <div>
            <div className="text-xs font-medium text-slate-700 mb-1.5">Công suất điện (W)</div>
            <select
              value={filters.powerWattsRange || ''}
              onChange={(e) => onChange({ powerWattsRange: e.target.value, page: 1 })}
              className="w-full px-2 py-1.5 text-xs border border-slate-200 rounded focus:border-[#0D9488] focus:outline-none"
            >
              <option value="">Tất cả công suất</option>
              <option value="lt500">Dưới 500W</option>
              <option value="500-1500">500W - 1500W</option>
              <option value="gt1500">Trên 1500W</option>
            </select>
          </div>
        )}

        {shows('capacity_liters') && (
          <div>
            <div className="text-xs font-medium text-slate-700 mb-1.5">Dung tích (Lít)</div>
            <select
              value={filters.capacityRange || ''}
              onChange={(e) => onChange({ capacityRange: e.target.value, page: 1 })}
              className="w-full px-2 py-1.5 text-xs border border-slate-200 rounded focus:border-[#0D9488] focus:outline-none"
            >
              <option value="">Tất cả dung tích</option>
              <option value="lt250">Dưới 250 Lít</option>
              <option value="250-400">250 - 400 Lít</option>
              <option value="gt400">Trên 400 Lít</option>
            </select>
          </div>
        )}

        {shows('screen_inch') && (
          <div>
            <div className="text-xs font-medium text-slate-700 mb-1.5">Kích thước màn hình</div>
            <div className="flex flex-wrap gap-1.5">
              {['43', '55', '65+'].map((inch) => (
                <button
                  key={inch}
                  type="button"
                  onClick={() =>
                    onChange({ screenInch: filters.screenInch === inch ? '' : inch, page: 1 })
                  }
                  className={`px-2 py-1 text-xs rounded border ${
                    filters.screenInch === inch
                      ? 'border-[#0D9488] bg-[#F0FDFA] text-[#0D9488] font-semibold'
                      : 'border-slate-200 text-slate-600 hover:border-[#0D9488]'
                  }`}
                >
                  {inch} Inch
                </button>
              ))}
            </div>
          </div>
        )}

        {shows('gas_type') && (
          <div>
            <div className="text-xs font-medium text-slate-700 mb-1.5">Loại Gas lạnh</div>
            <div className="flex flex-wrap gap-1.5">
              {['R32', 'R600a', 'R410A'].map((gas) => (
                <button
                  key={gas}
                  type="button"
                  onClick={() =>
                    onChange({ gasType: filters.gasType === gas ? '' : gas, page: 1 })
                  }
                  className={`px-2 py-1 text-xs rounded border ${
                    filters.gasType === gas
                      ? 'border-[#0D9488] bg-[#F0FDFA] text-[#0D9488] font-semibold'
                      : 'border-slate-200 text-slate-600 hover:border-[#0D9488]'
                  }`}
                >
                  Gas {gas}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}
