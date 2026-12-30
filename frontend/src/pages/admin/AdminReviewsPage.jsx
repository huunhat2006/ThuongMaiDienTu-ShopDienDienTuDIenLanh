import { useEffect, useState } from 'react';
import { Eye, EyeOff, RefreshCw, Sparkles, ThumbsUp, AlertTriangle } from 'lucide-react';
import { adminApi } from '../../api/adminApi.js';
import { useToast } from '../../components/common/ToastProvider.jsx';
import RatingStars from '../../components/common/RatingStars.jsx';

export default function AdminReviewsPage() {
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState('reviews');
  const [reviews, setReviews] = useState([]);
  const [summaries, setSummaries] = useState([]);
  const [refreshingId, setRefreshingId] = useState(null);

  const loadData = async () => {
    const [revList, sumList] = await Promise.all([
      adminApi.getReviews(),
      adminApi.getAiSummaries(),
    ]);
    setReviews(revList);
    setSummaries(sumList);
  };

  useEffect(() => {
    loadData().catch(err => showToast(err.message, 'error'));
  }, []);

  const handleToggleVisibility = async (rev) => {
    try {
      await adminApi.toggleReviewVisibility(rev.id, !rev.isVisible);
      await loadData();
      showToast(`Đã ${rev.isVisible ? 'ẩn' : 'hiển thị lại'} đánh giá #${rev.id}`);
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleRefreshSummary = async (productId) => {
    setRefreshingId(productId);
    try {
      await adminApi.refreshAiReviewSummary(productId);
      await loadData();
      showToast('Đã làm mới tóm tắt cảm xúc AI thành công!');
    } catch (err) {
      showToast(err?.message || 'Không thể làm mới tóm tắt AI.', 'error');
    } finally {
      setRefreshingId(null);
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-extrabold text-slate-900">
          Quản lý Đánh giá & AI Tóm tắt Cảm xúc
        </h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Kiểm duyệt bình luận khách hàng và quản lý bộ nhớ đệm tóm tắt cảm xúc từ Google Gemini API
        </p>
      </div>

      <div className="bg-white rounded-xl border border-[#E2E8F0] shadow-sm overflow-hidden">
        <div className="flex border-b border-[#E2E8F0] px-4">
          {[
            { key: 'reviews', label: `Đánh giá khách hàng (${reviews.length})` },
            { key: 'summaries', label: `Bản tóm tắt AI (${summaries.length})` },
          ].map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={`px-5 py-3.5 text-sm font-bold border-b-2 transition ${
                activeTab === tab.key
                  ? 'border-[#0D9488] text-[#0D9488]'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {activeTab === 'reviews' && (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-xs text-slate-500 border-b border-[#E2E8F0]">
                <tr>
                  <th className="px-4 py-3 text-left font-semibold">Sản phẩm</th>
                  <th className="px-4 py-3 text-left font-semibold">Khách hàng</th>
                  <th className="px-4 py-3 text-left font-semibold">Đánh giá</th>
                  <th className="px-4 py-3 text-left font-semibold">Nội dung nhận xét</th>
                  <th className="px-4 py-3 text-left font-semibold">Hiển thị</th>
                  <th className="px-4 py-3 text-right font-semibold">Kiểm duyệt</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {reviews.map((rev) => (
                  <tr key={rev.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3 text-xs font-semibold text-slate-800 max-w-[200px]">
                      {rev.productName}
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600">{rev.userName}</td>
                    <td className="px-4 py-3">
                      <RatingStars rating={rev.rating} />
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-700 max-w-md">{rev.comment}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                          rev.isVisible
                            ? 'bg-[#F0FDFA] text-[#0D9488] border-teal-200'
                            : 'bg-slate-100 text-slate-500 border-slate-200'
                        }`}
                      >
                        {rev.isVisible ? 'Hiển thị' : 'Đã ẩn'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        disabled={refreshingId === rev.productId}
                        onClick={() => handleRefreshSummary(rev.productId)}
                        className="mr-2 text-xs font-semibold text-teal-700 disabled:opacity-50"
                      >
                        {refreshingId === rev.productId ? 'Đang tạo…' : 'Tóm tắt AI'}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleToggleVisibility(rev)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#E2E8F0] text-xs font-semibold text-slate-700 hover:border-[#0D9488] hover:text-[#0D9488]"
                      >
                        {rev.isVisible ? (
                          <>
                            <EyeOff className="w-3.5 h-3.5" /> Ẩn
                          </>
                        ) : (
                          <>
                            <Eye className="w-3.5 h-3.5" /> Hiện
                          </>
                        )}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'summaries' && (
          <div className="p-5 grid grid-cols-1 lg:grid-cols-2 gap-4">
            {summaries.map((sum) => (
              <div
                key={sum.productId}
                className="rounded-xl border border-teal-200 bg-[#F0FDFA]/60 p-4 space-y-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0D9488]">
                      <Sparkles className="w-3.5 h-3.5" /> {sum.overallSentiment} •{' '}
                      {sum.totalReviewsAnalyzed} đánh giá
                    </div>
                    <h3 className="font-bold text-slate-900 text-sm mt-1">{sum.productName}</h3>
                  </div>

                  <button
                    type="button"
                    disabled={refreshingId === sum.productId}
                    onClick={() => handleRefreshSummary(sum.productId)}
                    className="inline-flex items-center gap-1.5 bg-[#0D9488] hover:bg-[#0F766E] text-white px-3 py-1.5 rounded-lg text-xs font-bold shrink-0 disabled:opacity-60"
                  >
                    <RefreshCw
                      className={`w-3.5 h-3.5 ${
                        refreshingId === sum.productId ? 'animate-spin' : ''
                      }`}
                    />
                    Làm mới tóm tắt AI thủ công
                  </button>
                </div>

                <div className="bg-white rounded-lg p-3 border border-teal-100 grid grid-cols-3 gap-3 text-xs">
                  <div>
                    <div className="flex justify-between font-bold text-[#0D9488] mb-1">
                      <span>Tích cực</span>
                      <span>{sum.positivePercent}%</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full bg-[#0D9488]"
                        style={{ width: `${sum.positivePercent}%` }}
                      />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between font-bold text-slate-600 mb-1">
                      <span>Trung lập</span>
                      <span>{sum.neutralPercent}%</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full bg-slate-400"
                        style={{ width: `${sum.neutralPercent}%` }}
                      />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between font-bold text-[#EE4D2D] mb-1">
                      <span>Tiêu cực</span>
                      <span>{sum.negativePercent}%</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full bg-[#EF4444]"
                        style={{ width: `${sum.negativePercent}%` }}
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="bg-white rounded-lg p-3 border border-emerald-100">
                    <div className="font-bold text-emerald-700 flex items-center gap-1 mb-1">
                      <ThumbsUp className="w-3.5 h-3.5" /> Ưu điểm
                    </div>
                    <ul className="space-y-1 text-slate-700">
                      {(sum.pros || []).map((p, i) => (
                        <li key={i}>• {p}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="bg-white rounded-lg p-3 border border-amber-100">
                    <div className="font-bold text-amber-700 flex items-center gap-1 mb-1">
                      <AlertTriangle className="w-3.5 h-3.5" /> Nhược điểm
                    </div>
                    <ul className="space-y-1 text-slate-700">
                      {(sum.cons || []).map((c, i) => (
                        <li key={i}>• {c}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                <p className="text-xs text-slate-600 bg-white rounded-lg p-2.5 border border-[#E2E8F0]">
                  {sum.summaryText}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
