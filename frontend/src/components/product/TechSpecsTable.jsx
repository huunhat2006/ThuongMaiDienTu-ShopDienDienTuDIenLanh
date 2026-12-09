const SPEC_LABELS = {
  inverter: 'Công nghệ Inverter',
  gas_type: 'Môi chất lạnh (Gas)',
  power_watts: 'Công suất tiêu thụ',
  air_filter: 'Bộ lọc không khí',
  cooling_tech: 'Công nghệ làm lạnh',
  motor_type: 'Loại động cơ',
  spin_rpm: 'Tốc độ quay vắt',
  resolution: 'Độ phân giải',
  panel_type: 'Loại tấm nền',
  os: 'Hệ điều hành',
  refresh_rate_hz: 'Tần số quét',
  material: 'Chất liệu',
  safety_lock: 'Khóa an toàn trẻ em',
  cadr_m3h: 'Lưu lượng gió sạch (CADR)',
  filter_type: 'Hệ thống màng lọc',
  noise_db: 'Độ ồn vận hành',
  origin: 'Xuất xứ',
  power_hp: 'Công suất làm lạnh',
  btu: 'Chỉ số BTU',
  capacity_liters: 'Dung tích',
  capacity_kg: 'Khối lượng giặt',
  screen_inch: 'Kích thước màn hình',
  coverage_m2: 'Diện tích phòng phù hợp',
  color: 'Màu sắc',
};

function formatSpecValue(key, value) {
  if (typeof value === 'boolean') return value ? 'Có' : 'Không';
  if (key === 'power_watts') return `${value} W`;
  if (key === 'spin_rpm') return `${value} vòng/phút`;
  if (key === 'refresh_rate_hz') return `${value} Hz`;
  if (key === 'noise_db') return `${value} dB`;
  if (key === 'cadr_m3h') return value > 0 ? `${value} m³/h` : 'Không áp dụng';
  if (key === 'capacity_liters') return `${value} Lít`;
  if (key === 'capacity_kg') return `${value} kg`;
  if (key === 'screen_inch') return `${value} Inch`;
  if (key === 'coverage_m2') return `${value} m²`;
  if (key === 'btu') return `${Number(value).toLocaleString('vi-VN')} BTU`;
  return String(value);
}

export default function TechSpecsTable({ product, selectedVariant }) {
  const merged = {
    brand: product.brandName,
    warranty: `${product.warrantyMonths} tháng chính hãng`,
    ...(product.specs || {}),
    ...(selectedVariant?.attributes || {}),
  };

  const rows = Object.entries(merged).map(([key, val]) => {
    if (key === 'brand') return ['Thương hiệu', val];
    if (key === 'warranty') return ['Thời gian bảo hành', val];
    return [SPEC_LABELS[key] || key, formatSpecValue(key, val)];
  });

  return (
    <div className="overflow-hidden rounded-lg border border-slate-200">
      <table className="w-full text-sm">
        <tbody>
          {rows.map(([label, val], idx) => (
            <tr key={label} className={idx % 2 === 0 ? 'bg-slate-50' : 'bg-white'}>
              <td className="w-2/5 px-4 py-2.5 text-slate-500 font-medium border-r border-slate-100">
                {label}
              </td>
              <td className="px-4 py-2.5 text-slate-800 font-medium">{val}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
