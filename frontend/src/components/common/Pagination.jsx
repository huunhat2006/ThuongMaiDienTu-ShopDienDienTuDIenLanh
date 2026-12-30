import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function Pagination({ page = 1, totalPages = 1, onPageChange }) {
  if (totalPages <= 1) return null;

  const start = Math.max(1, Math.min(page - 2, totalPages - 4));
  const pages = Array.from({ length: Math.min(totalPages, 5) }, (_, i) => start + i);

  return (
    <div className="flex items-center justify-center gap-1.5 mt-6">
      <button
        type="button"
        aria-label="Trang trước" disabled={page <= 1}
        onClick={() => onPageChange(page - 1)}
        className="p-2 rounded border border-slate-200 bg-white text-slate-600 hover:border-[#0D9488] hover:text-[#0D9488] disabled:opacity-40 disabled:pointer-events-none"
      >
        <ChevronLeft className="w-4 h-4" />
      </button>
      {pages.map((p) => (
        <button
          key={p}
          aria-current={page === p ? 'page' : undefined}
          type="button"
          onClick={() => onPageChange(p)}
          className={`min-w-[36px] h-9 px-2.5 rounded text-sm font-medium transition ${
            p === page
              ? 'bg-[#0D9488] text-white shadow-sm'
              : 'bg-white border border-slate-200 text-slate-700 hover:border-[#0D9488] hover:text-[#0D9488]'
          }`}
        >
          {p}
        </button>
      ))}
      <button
        type="button"
        aria-label="Trang sau" disabled={page >= totalPages}
        onClick={() => onPageChange(page + 1)}
        className="p-2 rounded border border-slate-200 bg-white text-slate-600 hover:border-[#0D9488] hover:text-[#0D9488] disabled:opacity-40 disabled:pointer-events-none"
      >
        <ChevronRight className="w-4 h-4" />
      </button>
    </div>
  );
}
