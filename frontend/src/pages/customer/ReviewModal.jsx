import { useState } from 'react';
import { Star } from 'lucide-react';
import Modal from '../../components/common/Modal.jsx';

export default function ReviewModal({ isOpen, item, orderCode, onClose, onSubmit }) {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!item) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (comment.trim().length < 5) {
      setError('Vui lòng nhập nhận xét tối thiểu 5 ký tự để AI có thể tổng hợp chính xác.');
      return;
    }
    setSubmitting(true);
    try {
      await onSubmit({
        orderCode,
        productId: item.productId,
        variantName: item.variantNameSnapshot,
        rating,
        comment: comment.trim(),
      });
      setComment('');
      setRating(5);
      onClose();
    } catch (err) {
      setError(err?.message || 'Không thể gửi đánh giá.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Đánh giá sản phẩm đã mua">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="bg-[#F0FDFA] border border-teal-100 rounded-lg p-3">
          <div className="text-sm font-bold text-slate-800">{item.productNameSnapshot}</div>
          <div className="text-xs text-slate-500 mt-0.5">Phân loại: {item.variantNameSnapshot}</div>
        </div>

        <div>
          <div className="text-xs font-semibold text-slate-700 mb-2">Chất lượng sản phẩm:</div>
          <div className="flex items-center gap-2">
            {[1, 2, 3, 4, 5].map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setRating(s)}
                className="p-1 focus:outline-none"
              >
                <Star
                  className={`w-7 h-7 transition ${
                    s <= rating ? 'fill-amber-400 text-amber-400 scale-110' : 'text-slate-300'
                  }`}
                />
              </button>
            ))}
            <span className="text-sm font-bold text-amber-600 ml-2">{rating} / 5 sao</span>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            Chia sẻ trải nghiệm sử dụng (độ ồn, tiết kiệm điện, dịch vụ lắp đặt...):
          </label>
          <textarea
            rows={4}
            maxLength={2000}
            required
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Ví dụ: Máy làm lạnh nhanh, chạy ban đêm êm ái, nhân viên lắp đặt đúng hẹn..."
            className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:border-[#0D9488] focus:outline-none"
          />
        </div>

        {error && <p className="text-xs text-red-600">{error}</p>}

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg border border-slate-300 text-sm font-medium text-slate-600"
          >
            Trở lại
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="bg-[#0D9488] hover:bg-[#0F766E] text-white px-5 py-2 rounded-lg text-sm font-bold disabled:opacity-60"
          >
            {submitting ? 'Đang gửi...' : 'Hoàn thành'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
