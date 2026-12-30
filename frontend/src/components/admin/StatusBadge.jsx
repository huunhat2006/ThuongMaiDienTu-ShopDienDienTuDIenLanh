export const BADGE_CONFIG = {
  PENDING_PAYMENT: { label: 'Chờ thanh toán', cls: 'bg-amber-50 text-amber-700 border-amber-200' },
  PENDING: { label: 'Chờ xác nhận', cls: 'bg-blue-50 text-blue-700 border-blue-200' },
  PENDING_CONFIRMATION: { label: 'Chờ xác nhận', cls: 'bg-blue-50 text-blue-700 border-blue-200' },
  CONFIRMED: { label: 'Đã xác nhận', cls: 'bg-[#F0FDFA] text-[#0D9488] border-teal-200' },
  SHIPPING: { label: 'Đang giao', cls: 'bg-indigo-50 text-indigo-700 border-indigo-200' },
  COMPLETED: { label: 'Hoàn thành', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  CANCELLED: { label: 'Đã hủy', cls: 'bg-slate-100 text-slate-600 border-slate-200' },
  RETURNED: { label: 'Trả hàng', cls: 'bg-rose-50 text-rose-700 border-rose-200' },
  ACTIVE: { label: 'Đang bán', cls: 'bg-[#F0FDFA] text-[#0D9488] border-teal-200' },
  DRAFT: { label: 'Bản nháp', cls: 'bg-amber-50 text-amber-700 border-amber-200' },
  HIDDEN: { label: 'Đang ẩn', cls: 'bg-slate-100 text-slate-600 border-slate-200' },
  PAID: { label: 'Đã thanh toán', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  UNPAID: { label: 'Chưa thanh toán', cls: 'bg-amber-50 text-amber-700 border-amber-200' },
  REFUNDED: { label: 'Đã hoàn tiền', cls: 'bg-slate-100 text-slate-700 border-slate-200' },
};

export default function StatusBadge({ status }) {
  const cfg = BADGE_CONFIG[status] || {
    label: status || 'N/A',
    cls: 'bg-slate-100 text-slate-600 border-slate-200',
  };

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold border whitespace-nowrap ${cfg.cls}`}
    >
      {cfg.label}
    </span>
  );
}
