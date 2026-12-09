import { PackageOpen } from 'lucide-react';

export default function EmptyState({
  title = 'Không tìm thấy dữ liệu',
  description,
  action,
}) {
  return (
    <div className="bg-white border border-slate-200 rounded-xl p-10 text-center flex flex-col items-center">
      <div className="w-14 h-14 rounded-full bg-[#F0FDFA] text-[#0D9488] flex items-center justify-center mb-3">
        <PackageOpen className="w-7 h-7" />
      </div>
      <h3 className="font-semibold text-slate-800 text-base">{title}</h3>
      {description && <p className="text-sm text-slate-500 mt-1 max-w-md">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
