import { useEffect, useState } from 'react';
import { Plus, Pencil, Ticket } from 'lucide-react';
import { adminApi } from '../../api/adminApi.js';
import { formatVnd } from '../../utils/formatCurrency.js';
import { useToast } from '../../components/common/ToastProvider.jsx';
import Modal from '../../components/common/Modal.jsx';

function localDate(value) {
  return new Date(new Date(value).getTime() + 7 * 3600000).toISOString().slice(0, 16);
}

export default function AdminVouchersPage() {
  const { showToast } = useToast();
  const [vouchers, setVouchers] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({
    code: '',
    discountType: 'PERCENT',
    discountValue: 10,
    maxDiscountAmount: 500000,
    minOrderValue: 3000000,
    usageLimit: 100,
    startDate: '2026-01-01T00:00',
    endDate: '2027-12-31T23:59',
  });

  const loadVouchers = async () => {
    const list = await adminApi.getVouchers();
    setVouchers(list);
  };

  useEffect(() => {
    loadVouchers().catch(err => showToast(err.message, 'error'));
  }, []);

  const openModal = (voucher = null) => {
    setEditingId(voucher?.id || null);
    setForm(
      voucher
        ? {
            code: voucher.code,
            discountType: voucher.discountType,
            discountValue: voucher.discountValue,
            maxDiscountAmount: voucher.maxDiscountAmount || 0,
            minOrderValue: voucher.minOrderValue || 0,
            usageLimit: voucher.usageLimit,
            startDate: localDate(voucher.startDate) || '2026-01-01T00:00',
            endDate: localDate(voucher.endDate) || '2027-12-31T23:59',
          }
        : {
            code: '',
            discountType: 'PERCENT',
            discountValue: 10,
            maxDiscountAmount: 500000,
            minOrderValue: 3000000,
            usageLimit: 100,
            startDate: '2026-01-01T00:00',
            endDate: '2027-12-31T23:59',
          }
    );
    setModalOpen(true);
  };

  const handleDelete = async (voucher) => {
    if (!window.confirm('Xóa voucher ' + voucher.code + '?')) return;
    try {
      await adminApi.deleteVoucher(voucher.id);
      await loadVouchers();
    } catch (error) {
      showToast(error.message, 'error');
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.code.trim() || form.startDate >= form.endDate || (form.discountType === 'PERCENT' && form.discountValue > 100)) {
      showToast('Kiểm tra mã, thời hạn và mức giảm tối đa 100%.', 'error');
      return;
    }
    if (form.discountType === 'PERCENT' && (!form.maxDiscountAmount || form.maxDiscountAmount <= 0)) {
      showToast('Voucher giảm theo % bắt buộc nhập mức giảm tối đa.', 'error');
      return;
    }
    try {
      await adminApi.saveVoucher(editingId, form);
      await loadVouchers();
      setModalOpen(false);
      showToast(editingId ? 'Cập nhật Voucher thành công!' : 'Tạo Voucher mới thành công!');
    } catch (err) {
      showToast(err?.message || 'Không thể lưu Voucher.', 'error');
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900">Quản lý Mã giảm giá (Voucher)</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Thiết lập điều kiện đơn tối thiểu, trần giảm giá và giới hạn lượt sử dụng (BR-04)
          </p>
        </div>
        <button
          type="button"
          onClick={() => openModal()}
          className="inline-flex items-center gap-1.5 bg-[#0D9488] hover:bg-[#0F766E] text-white text-xs font-bold px-4 py-2.5 rounded-lg shadow-sm"
        >
          <Plus className="w-4 h-4" /> Tạo Voucher mới
        </button>
      </div>

      <div className="bg-white rounded-xl border border-[#E2E8F0] shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-xs text-slate-500 border-b border-[#E2E8F0]">
              <tr>
                <th className="px-4 py-3 text-left font-semibold">Mã Code</th>
                <th className="px-4 py-3 text-left font-semibold">Mức giảm</th>
                <th className="px-4 py-3 text-right font-semibold">Đơn tối thiểu</th>
                <th className="px-4 py-3 text-left font-semibold">Tiến độ lượt dùng</th>
                <th className="px-4 py-3 text-left font-semibold">Hiệu lực</th>
                <th className="px-4 py-3 text-right font-semibold">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {vouchers.map((v) => {
                const pct = Math.min(
                  100,
                  Math.round(((v.usedCount || 0) / Math.max(1, v.usageLimit)) * 100)
                );
                const now = Date.now();
                const validWindow =
                  now >= new Date(v.startDate).getTime() && now <= new Date(v.endDate).getTime();

                return (
                  <tr key={v.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#F0FDFA] border border-teal-200 text-[#0D9488] font-mono font-bold text-xs">
                        <Ticket className="w-3.5 h-3.5" /> {v.code}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs">
                      {v.discountType === 'PERCENT' ? (
                        <div>
                          <span className="font-bold text-[#EE4D2D]">Giảm {v.discountValue}%</span>
                          <div className="text-slate-500">
                            Tối đa {formatVnd(v.maxDiscountAmount)}
                          </div>
                        </div>
                      ) : (
                        <span className="font-bold text-[#EE4D2D]">
                          Giảm {formatVnd(v.discountValue)}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right text-xs font-semibold text-slate-700">
                      {formatVnd(v.minOrderValue)}
                    </td>
                    <td className="px-4 py-3 min-w-[160px]">
                      <div className="flex justify-between text-[11px] font-semibold text-slate-600 mb-1">
                        <span>
                          {v.usedCount || 0} / {v.usageLimit}
                        </span>
                        <span>{pct}%</span>
                      </div>
                      <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                        <div
                          className="h-full bg-[#0D9488] rounded-full"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs">
                      <div className="text-slate-600">
                        {new Date(v.startDate).toLocaleDateString('vi-VN')} -{' '}
                        {new Date(v.endDate).toLocaleDateString('vi-VN')}
                      </div>
                      <span
                        className={`inline-block mt-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                          validWindow
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : 'bg-slate-100 text-slate-500 border-slate-200'
                        }`}
                      >
                        {validWindow ? 'Đang hiệu lực' : 'Ngoài thời gian'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => openModal(v)}
                        className="p-1.5 rounded-lg border border-[#E2E8F0] text-slate-600 hover:text-[#0D9488] hover:bg-[#F0FDFA]"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button type="button" disabled={v.usedCount > 0} onClick={() => handleDelete(v)}
                        className="ml-2 text-xs text-red-600 disabled:opacity-40">Xóa</button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? 'Cập nhật Voucher' : 'Tạo Voucher mới'}
      >
        <form onSubmit={handleSave} className="space-y-3.5 text-sm">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Mã Code *</label>
              <input
                type="text"
                required
                value={form.code}
                onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
                placeholder="VD: DIENLANH10"
                className="w-full px-3 py-2 rounded-lg border border-[#E2E8F0] font-mono uppercase text-sm focus:border-[#0D9488] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Loại giảm *</label>
              <select
                value={form.discountType}
                onChange={(e) => setForm({ ...form, discountType: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-[#E2E8F0] text-sm focus:border-[#0D9488] focus:outline-none"
              >
                <option value="PERCENT">Theo phần trăm (%)</option>
                <option value="FIXED_AMOUNT">Số tiền cố định (₫)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Giá trị giảm ({form.discountType === 'PERCENT' ? '%' : '₫'}) *
              </label>
              <input
                type="number"
                min="1"
                required
                value={form.discountValue}
                onChange={(e) => setForm({ ...form, discountValue: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-lg border border-[#E2E8F0] text-sm focus:border-[#0D9488] focus:outline-none"
              />
            </div>

            {form.discountType === 'PERCENT' && (
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Giảm tối đa (₫) *
                </label>
                <input
                  type="number"
                  min="1"
                  required
                  value={form.maxDiscountAmount}
                  onChange={(e) =>
                    setForm({ ...form, maxDiscountAmount: Number(e.target.value) })
                  }
                  className="w-full px-3 py-2 rounded-lg border border-[#E2E8F0] text-sm focus:border-[#0D9488] focus:outline-none"
                />
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Đơn tối thiểu (₫)
              </label>
              <input
                type="number"
                min="0"
                value={form.minOrderValue}
                onChange={(e) => setForm({ ...form, minOrderValue: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-lg border border-[#E2E8F0] text-sm focus:border-[#0D9488] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Tổng lượt dùng *
              </label>
              <input
                type="number"
                min="1"
                required
                value={form.usageLimit}
                onChange={(e) => setForm({ ...form, usageLimit: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-lg border border-[#E2E8F0] text-sm focus:border-[#0D9488] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Bắt đầu *</label>
              <input
                type="datetime-local"
                required
                value={form.startDate}
                onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-[#E2E8F0] text-xs focus:border-[#0D9488] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Kết thúc *</label>
              <input
                type="datetime-local"
                required
                value={form.endDate}
                onChange={(e) => setForm({ ...form, endDate: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-[#E2E8F0] text-xs focus:border-[#0D9488] focus:outline-none"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 rounded-lg border border-[#E2E8F0] text-sm text-slate-600"
            >
              Hủy
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-lg bg-[#0D9488] hover:bg-[#0F766E] text-white text-sm font-bold"
            >
              Lưu Voucher
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
