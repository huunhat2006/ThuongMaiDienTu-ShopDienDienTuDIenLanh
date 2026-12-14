export default function KpiCard({ title, value, subtitle, icon: Icon, tone = 'teal' }) {
  const toneStyles = {
    teal: 'bg-[#F0FDFA] text-[#0D9488] border-teal-100',
    amber: 'bg-amber-50 text-amber-600 border-amber-100',
    rose: 'bg-rose-50 text-rose-600 border-rose-100',
    indigo: 'bg-indigo-50 text-indigo-600 border-indigo-100',
  };

  return (
    <div className="bg-white rounded-xl border border-[#E2E8F0] p-5 flex items-start justify-between gap-4 shadow-sm">
      <div className="min-w-0">
        <div className="text-xs font-semibold text-slate-500 uppercase tracking-wide">{title}</div>
        <div className="text-2xl font-extrabold text-slate-900 mt-1.5 truncate">{value}</div>
        {subtitle && <div className="text-xs text-slate-500 mt-1">{subtitle}</div>}
      </div>
      {Icon && (
        <div
          className={`w-11 h-11 rounded-xl border flex items-center justify-center shrink-0 ${
            toneStyles[tone] || toneStyles.teal
          }`}
        >
          <Icon className="w-5 h-5" />
        </div>
      )}
    </div>
  );
}
