import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function Pagination({ page = 1, totalPages = 1, onPageChange }) {
  if (totalPages <= 1) return null;

  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);

  return (
    <div className="flex items-center justify-center gap-1.5 mt-6">
      <button
        type="button"
        disabled={page <= 1}
        onClick={() => onPageChange(page - 1)}
        className="p-2 rounded border border-slate-200 bg-white text-slate-600 hover:border-[#0D9488] hover:text-[#0D9488] disabled:opacity-40 disabled:pointer-events-none"
      >
        <ChevronLeft className="w-4 h-4" />
      </button>
      {pages.map((p) => (
        <button
          key={p}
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
        disabled={page >= totalPages}
        onClick={() => onPageChange(page + 1)}
        className="p-2 rounded border border-slate-200 bg-white text-slate-600 hover:border-[#0D9488] hover:text-[#0D9488] disabled:opacity-40 disabled:pointer-events-none"
      >
        <ChevronRight className="w-4 h-4" />
      </button>
    </div>
  );
}
