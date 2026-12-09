import { Sparkles, ThumbsUp, AlertTriangle, Info } from 'lucide-react';

export default function AiReviewSummaryCard({ summary }) {
  if (!summary || summary.aiSummaryAvailable === false) {
    return (
      <div className="bg-[#F0FDFA] border border-teal-200 rounded-xl p-5 flex items-center gap-3 text-sm text-teal-900">
        <div className="w-9 h-9 rounded-lg bg-[#0D9488] text-white flex items-center justify-center shrink-0">
          <Sparkles className="w-5 h-5" />
        </div>
        <div>
          <div className="font-bold">AI Phân tích & Tóm tắt đánh giá</div>
          <p className="text-slate-600 mt-0.5">
            {summary?.message || 'Chưa đủ dữ liệu đánh giá để AI tổng hợp (cần tối thiểu 3 đánh giá xác thực).'}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#F0FDFA] border-2 border-teal-200 rounded-xl p-5 space-y-4">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 bg-[#0D9488] text-white text-xs font-bold px-2.5 py-1 rounded-full shadow-sm">
            <Sparkles className="w-3.5 h-3.5" /> AI Tóm tắt
          </span>
          <h3 className="font-bold text-slate-900 text-base">
            Phân tích cảm xúc từ {summary.totalReviewsAnalyzed} đánh giá xác thực
          </h3>
        </div>

        <span className="px-3 py-1 rounded-full text-xs font-bold bg-white border border-teal-300 text-[#0D9488]">
          {summary.overallSentiment}
        </span>
      </div>

      {/* Sentiment Progress Bars */}
      <div className="bg-white rounded-lg p-4 border border-teal-100 space-y-2.5">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          <div>
            <div className="flex justify-between font-semibold text-emerald-700 mb-1">
              <span>Tích cực</span>
              <span>{summary.positivePercent}%</span>
            </div>
            <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
              <div
                className="h-full bg-[#0D9488] rounded-full"
                style={{ width: `${summary.positivePercent}%` }}
              />
            </div>
          </div>

          <div>
            <div className="flex justify-between font-semibold text-slate-600 mb-1">
              <span>Trung lập</span>
              <span>{summary.neutralPercent}%</span>
            </div>
            <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
              <div
                className="h-full bg-slate-400 rounded-full"
                style={{ width: `${summary.neutralPercent}%` }}
              />
            </div>
          </div>

          <div>
            <div className="flex justify-between font-semibold text-[#EE4D2D] mb-1">
              <span>Tiêu cực</span>
              <span>{summary.negativePercent}%</span>
            </div>
            <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
              <div
                className="h-full bg-[#EE4D2D] rounded-full"
                style={{ width: `${summary.negativePercent}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Pros & Cons */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white rounded-lg p-4 border border-emerald-100">
          <div className="flex items-center gap-1.5 font-bold text-emerald-700 text-sm mb-2">
            <ThumbsUp className="w-4 h-4" /> Ưu điểm nổi bật
          </div>
          <ul className="space-y-1.5 text-xs sm:text-sm text-slate-700">
            {(summary.pros || []).map((pro, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span className="text-emerald-600 font-bold mt-0.5">✓</span>
                <span>{pro}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="bg-white rounded-lg p-4 border border-amber-100">
          <div className="flex items-center gap-1.5 font-bold text-amber-700 text-sm mb-2">
            <AlertTriangle className="w-4 h-4" /> Nhược điểm cần lưu ý
          </div>
          <ul className="space-y-1.5 text-xs sm:text-sm text-slate-700">
            {(summary.cons || []).length > 0 ? (
              summary.cons.map((con, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="text-amber-600 font-bold mt-0.5">•</span>
                  <span>{con}</span>
                </li>
              ))
            ) : (
              <li className="text-slate-500">Chưa ghi nhận nhược điểm đáng kể.</li>
            )}
          </ul>
        </div>
      </div>

      {/* Summary Text */}
      <div className="bg-white/90 rounded-lg p-3.5 border border-teal-100 text-sm text-slate-700 leading-relaxed flex items-start gap-2.5">
        <Info className="w-4 h-4 text-[#0D9488] shrink-0 mt-0.5" />
        <p>{summary.summaryText}</p>
      </div>
    </div>
  );
}
