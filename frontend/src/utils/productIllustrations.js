/**
 * Sinh ảnh minh họa SVG sắc nét theo danh mục và góc chụp,
 * đảm bảo giao diện luôn hiển thị mượt mà ngay cả khi offline hoặc chưa có CDN ảnh.
 */
const CATEGORY_PALETTES = {
  1: { bg1: '#CCFBF1', bg2: '#F0FDFA', accent: '#0D9488', label: 'ĐIỀU HÒA INVERTER' },
  2: { bg1: '#E0F2FE', bg2: '#F0F9FF', accent: '#0284C7', label: 'TỦ LẠNH CAO CẤP' },
  3: { bg1: '#EDE9FE', bg2: '#F5F3FF', accent: '#7C3AED', label: 'MÁY GIẶT THÔNG MINH' },
  4: { bg1: '#E2E8F0', bg2: '#F8FAFC', accent: '#0F172A', label: 'SMART TV 4K HDR' },
  5: { bg1: '#FFEDD5', bg2: '#FFF7ED', accent: '#EA580C', label: 'ĐIỆN GIA DỤNG' },
  6: { bg1: '#DCFCE7', bg2: '#F0FDF4', accent: '#059669', label: 'LỌC KHÍ & LÀM MÁT' },
};

function getDeviceShapeSvg(categoryId, accent) {
  switch (Number(categoryId)) {
    case 1:
      return `
        <rect x="65" y="110" width="270" height="86" rx="14" fill="#FFFFFF" stroke="${accent}" stroke-width="4"/>
        <rect x="85" y="164" width="230" height="12" rx="4" fill="#CBD5E1"/>
        <rect x="275" y="128" width="42" height="18" rx="4" fill="${accent}" opacity="0.16"/>
        <text x="296" y="141" font-family="sans-serif" font-size="11" font-weight="700" fill="${accent}" text-anchor="middle">24°C</text>
        <path d="M120 212 Q130 232 115 248 M175 212 Q185 232 170 248 M230 212 Q240 232 225 248 M285 212 Q295 232 280 248" stroke="${accent}" stroke-width="3.5" fill="none" stroke-linecap="round" opacity="0.6"/>
      `;
    case 2:
      return `
        <rect x="125" y="65" width="150" height="235" rx="14" fill="#FFFFFF" stroke="${accent}" stroke-width="4"/>
        <line x1="200" y1="65" x2="200" y2="300" stroke="#CBD5E1" stroke-width="3"/>
        <line x1="125" y1="158" x2="275" y2="158" stroke="#CBD5E1" stroke-width="2.5"/>
        <rect x="184" y="102" width="7" height="40" rx="3" fill="${accent}"/>
        <rect x="209" y="102" width="7" height="40" rx="3" fill="${accent}"/>
        <rect x="143" y="96" width="32" height="44" rx="4" fill="#E0F2FE" stroke="${accent}" stroke-width="2"/>
      `;
    case 3:
      return `
        <rect x="108" y="75" width="184" height="220" rx="14" fill="#FFFFFF" stroke="${accent}" stroke-width="4"/>
        <line x1="108" y1="118" x2="292" y2="118" stroke="#CBD5E1" stroke-width="2.5"/>
        <rect x="124" y="90" width="48" height="16" rx="4" fill="#E2E8F0"/>
        <circle cx="200" cy="98" r="10" fill="${accent}"/>
        <circle cx="200" cy="202" r="58" fill="#F1F5F9" stroke="${accent}" stroke-width="5"/>
        <circle cx="200" cy="202" r="42" fill="#E0F2FE"/>
        <path d="M164 206 Q184 190 202 206 T238 206 L238 232 A40 40 0 0 1 164 232 Z" fill="${accent}" opacity="0.35"/>
      `;
    case 4:
      return `
        <rect x="65" y="92" width="270" height="164" rx="8" fill="#0F172A" stroke="#334155" stroke-width="5"/>
        <rect x="75" y="102" width="250" height="144" rx="4" fill="url(#tvGrad)"/>
        <path d="M160 256 L142 284 M240 256 L258 284 M125 284 L275 284" stroke="#475569" stroke-width="5" stroke-linecap="round"/>
        <text x="200" y="178" font-family="sans-serif" font-size="22" font-weight="800" fill="#FFFFFF" text-anchor="middle" opacity="0.9">4K HDR</text>
      `;
    case 5:
      return `
        <rect x="122" y="90" width="156" height="196" rx="28" fill="#FFFFFF" stroke="${accent}" stroke-width="4"/>
        <rect x="148" y="114" width="104" height="32" rx="8" fill="#1E293B"/>
        <text x="200" y="135" font-family="sans-serif" font-size="14" font-weight="700" fill="#FB923C" text-anchor="middle">180°C • 15m</text>
        <rect x="140" y="172" width="120" height="92" rx="14" fill="#FFF7ED" stroke="${accent}" stroke-width="2.5"/>
        <rect x="186" y="190" width="28" height="44" rx="6" fill="${accent}"/>
      `;
    default:
      return `
        <rect x="132" y="75" width="136" height="220" rx="22" fill="#FFFFFF" stroke="${accent}" stroke-width="4"/>
        <circle cx="200" cy="148" r="38" fill="#ECFDF5" stroke="${accent}" stroke-width="3" stroke-dasharray="6 4"/>
        <text x="200" y="153" font-family="sans-serif" font-size="13" font-weight="700" fill="${accent}" text-anchor="middle">PM2.5</text>
        <line x1="158" y1="212" x2="242" y2="212" stroke="#CBD5E1" stroke-width="4" stroke-linecap="round"/>
        <line x1="158" y1="228" x2="242" y2="228" stroke="#CBD5E1" stroke-width="4" stroke-linecap="round"/>
        <line x1="158" y1="244" x2="242" y2="244" stroke="#CBD5E1" stroke-width="4" stroke-linecap="round"/>
      `;
  }
}

export function buildProductIllustration({ categoryId = 1, brandName = 'ShopMini', modelCode = '', angleIndex = 0 }) {
  const palette = CATEGORY_PALETTES[categoryId] || CATEGORY_PALETTES[1];
  const angleLabels = ['Chính diện', 'Góc nghiêng', 'Chi tiết kỹ thuật', 'Không gian lắp đặt'];
  const angleLabel = angleLabels[angleIndex % angleLabels.length];
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400">
      <defs>
        <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="${palette.bg1}"/>
          <stop offset="100%" stop-color="${palette.bg2}"/>
        </linearGradient>
        <linearGradient id="tvGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#0D9488"/>
          <stop offset="50%" stop-color="#0284C7"/>
          <stop offset="100%" stop-color="#7C3AED"/>
        </linearGradient>
      </defs>
      <rect width="400" height="400" fill="url(#bg)"/>
      <circle cx="330" cy="70" r="95" fill="#FFFFFF" opacity="0.45"/>
      <circle cx="65" cy="340" r="80" fill="#FFFFFF" opacity="0.35"/>
      <rect x="22" y="22" width="128" height="28" rx="6" fill="${palette.accent}"/>
      <text x="86" y="40" font-family="sans-serif" font-size="12" font-weight="700" fill="#FFFFFF" text-anchor="middle">${brandName.toUpperCase()}</text>
      ${getDeviceShapeSvg(categoryId, palette.accent)}
      <text x="200" y="346" font-family="sans-serif" font-size="13" font-weight="700" fill="#0F172A" text-anchor="middle">${palette.label}</text>
      <text x="200" y="368" font-family="sans-serif" font-size="11" font-weight="500" fill="#475569" text-anchor="middle">${modelCode ? modelCode + ' • ' : ''}${angleLabel}</text>
    </svg>
  `.trim();
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}
