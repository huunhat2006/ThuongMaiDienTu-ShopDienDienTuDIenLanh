import { useState } from 'react';
import {
  Sparkles,
  RotateCw,
  Check,
  AlertTriangle,
  Code2,
  Eye,
  Tag,
  Users,
} from 'lucide-react';
import { adminApi } from '../../api/adminApi.js';
import { sanitizeProductHtml } from '../../utils/sanitizeHtml.js';
import { useToast } from '../common/ToastProvider.jsx';

const TONE_OPTIONS = [
  { value: 'CHUYEN_NGHIEP', label: 'Chuyên nghiệp kỹ thuật' },
  { value: 'THAN_THIEN', label: 'Thân thiện gia đình' },
  { value: 'KICH_THICH_MUA', label: 'Kích thích mua sắm / Sale' },
];

export default function AiDescriptionGenerator({ productName, categoryName, onApplyDraft }) {
  const { showToast } = useToast();
  const [keywords, setKeywords] = useState('');
  const [toneOfVoice, setToneOfVoice] = useState('CHUYEN_NGHIEP');
  const [simulateFailure, setSimulateFailure] = useState(false);

  const [generating, setGenerating] = useState(false);
  const [regeneratingField, setRegeneratingField] = useState(null);
  const [aiError, setAiError] = useState('');
  const [htmlEditMode, setHtmlEditMode] = useState(false);
  const [extraPrompts, setExtraPrompts] = useState({});
  const [activePromptField, setActivePromptField] = useState(null);

  const [draft, setDraft] = useState(null);

  const handleGenerate = async () => {
    if (!productName?.trim()) {
      showToast('Vui lòng nhập Tên sản phẩm trước khi gọi AI.', 'error');
      return;
    }
    setAiError('');
    setGenerating(true);
    try {
      const result = await adminApi.generateAiDescription({
        productName: productName.trim(),
        categoryName: categoryName || 'Điện máy',
        keywords: keywords.trim() || productName.trim(),
        toneOfVoice,
        simulateFailure,
      });
      setDraft({
        ...result,
        detailed_description_html: sanitizeProductHtml(result.detailed_description_html),
      });
      showToast('AI đã sinh bản nháp mô tả sản phẩm!');
    } catch (err) {
      const msg =
        err?.message ||
        'Dịch vụ AI tạm thời không khả dụng. Bạn vẫn có thể tự nhập hoặc chỉnh sửa thủ công.';
      setAiError(msg);
      showToast(msg, 'error');
    } finally {
      setGenerating(false);
    }
  };

  const handleRegenerateField = async (targetField) => {
    if (!draft) return;
    setAiError('');
    setRegeneratingField(targetField);
    try {
      const currentRaw = draft[targetField];
      const currentValue = Array.isArray(currentRaw) ? currentRaw.join(', ') : currentRaw || '';
      const res = await adminApi.regenerateAiField({
        productName: productName.trim(),
        keywords: keywords.trim() || productName.trim(),
        toneOfVoice,
        targetField,
        currentValue,
        extraInstruction: extraPrompts[targetField] || '',
        simulateFailure,
      });

      setDraft((prev) => {
        if (!prev) return prev;
        if (targetField === 'highlights' || targetField === 'suggested_tags') {
          return { ...prev, [targetField]: res.list_value || prev[targetField] };
        }
        const nextVal =
          targetField === 'detailed_description_html'
            ? sanitizeProductHtml(res.text_value || '')
            : res.text_value || prev[targetField];
        return { ...prev, [targetField]: nextVal };
      });
      setActivePromptField(null);
      showToast(`Đã tái tạo trường ${targetField}`);
    } catch (err) {
      const msg = err?.message || 'Không thể tái tạo trường này lúc này.';
      setAiError(msg);
      showToast(msg, 'error');
    } finally {
      setRegeneratingField(null);
    }
  };

  const renderRegenControl = (fieldKey) => (
    <div className="flex items-center gap-1.5">
      <button
        type="button"
        disabled={Boolean(regeneratingField)}
        onClick={() =>
          setActivePromptField((prev) => (prev === fieldKey ? null : fieldKey))
        }
        title="Tạo lại phần này"
        className="inline-flex items-center gap-1 px-2 py-1 rounded border border-teal-200 bg-white text-[#0D9488] hover:bg-[#F0FDFA] text-[11px] font-semibold disabled:opacity-50"
      >
        <RotateCw
          className={`w-3 h-3 ${regeneratingField === fieldKey ? 'animate-spin' : ''}`}
        />
        Tạo lại phần này
      </button>
    </div>
  );

  const renderExtraPromptBox = (fieldKey) => {
    if (activePromptField !== fieldKey) return null;
    return (
      <div className="mt-2 flex gap-2">
        <input
          type="text"
          placeholder="Yêu cầu bổ sung (VD: Viết ngắn dưới 60 ký tự, nhấn mạnh tiết kiệm điện)"
          value={extraPrompts[fieldKey] || ''}
          onChange={(e) =>
            setExtraPrompts((prev) => ({ ...prev, [fieldKey]: e.target.value }))
          }
          className="flex-1 px-2.5 py-1.5 rounded border border-teal-300 text-xs bg-white focus:outline-none focus:border-[#0D9488]"
        />
        <button
          type="button"
          disabled={Boolean(regeneratingField)}
          onClick={() => handleRegenerateField(fieldKey)}
          className="px-3 py-1.5 rounded bg-[#0D9488] hover:bg-[#0F766E] text-white text-xs font-bold"
        >
          Chạy lại
        </button>
      </div>
    );
  };

  return (
    <div className="bg-[#F0FDFA] border border-teal-200 rounded-xl p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-[#0D9488] text-white flex items-center justify-center">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-bold text-slate-900 text-sm">
              Trợ lý AI Sinh Mô tả Sản phẩm (Gemini JSON Schema)
            </h3>
            <p className="text-[11px] text-slate-600">
              Nội dung AI sinh ra ở trạng thái Nháp (DRAFT) để Admin kiểm duyệt trước khi áp dụng.
            </p>
          </div>
        </div>

        <label className="inline-flex items-center gap-1.5 text-[11px] text-slate-600 cursor-pointer">
          <input
            type="checkbox"
            checked={simulateFailure}
            onChange={(e) => setSimulateFailure(e.target.checked)}
            className="rounded border-slate-300 text-amber-600 focus:ring-amber-500"
          />
          <span>Mô phỏng lỗi AI (Fallback TC-08)</span>
        </label>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
        <div className="md:col-span-6">
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Từ khóa kỹ thuật / Điểm nổi bật
          </label>
          <input
            type="text"
            value={keywords}
            onChange={(e) => setKeywords(e.target.value)}
            placeholder="VD: 1.5HP, Inverter tiết kiệm điện, lọc bụi mịn PM2.5, gas R32"
            className="w-full px-3 py-2 rounded-lg border border-[#E2E8F0] bg-white text-sm focus:border-[#0D9488] focus:outline-none"
          />
        </div>

        <div className="md:col-span-3">
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Giọng văn (Tone of Voice)
          </label>
          <select
            value={toneOfVoice}
            onChange={(e) => setToneOfVoice(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-[#E2E8F0] bg-white text-sm focus:border-[#0D9488] focus:outline-none"
          >
            {TONE_OPTIONS.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-3 flex items-end">
          <button
            type="button"
            disabled={generating}
            onClick={handleGenerate}
            className="w-full inline-flex items-center justify-center gap-1.5 bg-[#0D9488] hover:bg-[#0F766E] text-white font-bold py-2 px-4 rounded-lg text-sm shadow-sm transition disabled:opacity-60"
          >
            <Sparkles className="w-4 h-4" />
            {generating ? 'Đang sinh nội dung...' : 'Tạo mô tả bằng AI'}
          </button>
        </div>
      </div>

      {aiError && (
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 flex items-start gap-2.5 text-xs text-amber-900">
          <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <div className="font-bold">Cảnh báo kết nối AI (Fallback an toàn)</div>
            <p className="mt-0.5">
              {aiError} Các ô nhập mô tả bên dưới vẫn hoạt động bình thường để bạn nhập thủ công.
            </p>
          </div>
        </div>
      )}

      {generating && (
        <div className="bg-white rounded-xl border border-teal-100 p-4 space-y-3 animate-pulse">
          <div className="h-4 bg-slate-200 rounded w-2/3" />
          <div className="h-12 bg-slate-100 rounded w-full" />
          <div className="h-28 bg-slate-100 rounded w-full" />
        </div>
      )}

      {!generating && draft && (
        <div className="bg-white rounded-xl border border-[#E2E8F0] p-4 space-y-4">
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-bold text-slate-700">Tiêu đề SEO (title_seo)</label>
              {renderRegenControl('title_seo')}
            </div>
            <input
              type="text"
              value={draft.title_seo || ''}
              onChange={(e) => setDraft({ ...draft, title_seo: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-[#E2E8F0] text-sm focus:border-[#0D9488] focus:outline-none"
            />
            {renderExtraPromptBox('title_seo')}
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-bold text-slate-700">
                Mô tả ngắn (short_description)
              </label>
              {renderRegenControl('short_description')}
            </div>
            <textarea
              rows={2}
              value={draft.short_description || ''}
              onChange={(e) => setDraft({ ...draft, short_description: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-[#E2E8F0] text-sm focus:border-[#0D9488] focus:outline-none"
            />
            {renderExtraPromptBox('short_description')}
          </div>

          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
              <label className="text-xs font-bold text-slate-700">
                Mô tả chi tiết HTML (detailed_description_html)
              </label>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setHtmlEditMode((p) => !p)}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded border border-[#E2E8F0] text-[11px] font-semibold text-slate-600 hover:border-[#0D9488]"
                >
                  {htmlEditMode ? <Eye className="w-3 h-3" /> : <Code2 className="w-3 h-3" />}
                  {htmlEditMode ? 'Xem Preview' : 'Sửa HTML'}
                </button>
                {renderRegenControl('detailed_description_html')}
              </div>
            </div>
            {htmlEditMode ? (
              <textarea
                rows={6}
                value={draft.detailed_description_html || ''}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    detailed_description_html: sanitizeProductHtml(e.target.value),
                  })
                }
                className="w-full px-3 py-2 rounded-lg border border-[#E2E8F0] text-xs font-mono focus:border-[#0D9488] focus:outline-none"
              />
            ) : (
              <div
                className="product-html-content p-3.5 rounded-lg border border-[#E2E8F0] bg-slate-50/70 text-sm max-h-60 overflow-y-auto"
                dangerouslySetInnerHTML={{
                  __html: sanitizeProductHtml(draft.detailed_description_html),
                }}
              />
            )}
            {renderExtraPromptBox('detailed_description_html')}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-bold text-slate-700">
                  Điểm nổi bật (highlights)
                </label>
                {renderRegenControl('highlights')}
              </div>
              <textarea
                rows={4}
                value={(draft.highlights || []).join('\n')}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    highlights: e.target.value.split('\n').filter((line) => line.trim()),
                  })
                }
                className="w-full px-3 py-2 rounded-lg border border-[#E2E8F0] text-xs focus:border-[#0D9488] focus:outline-none"
              />
              {renderExtraPromptBox('highlights')}
            </div>

            <div className="space-y-3">
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-bold text-slate-700 inline-flex items-center gap-1">
                    <Tag className="w-3.5 h-3.5 text-[#0D9488]" /> Từ khóa gợi ý (suggested_tags)
                  </label>
                  {renderRegenControl('suggested_tags')}
                </div>
                <div className="flex flex-wrap gap-1.5 p-2.5 rounded-lg border border-[#E2E8F0] bg-slate-50 min-h-[42px]">
                  {(draft.suggested_tags || []).map((tag, idx) => (
                    <span
                      key={idx}
                      className="px-2 py-0.5 rounded-full bg-[#F0FDFA] border border-teal-200 text-[#0D9488] text-[11px] font-medium"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
                {renderExtraPromptBox('suggested_tags')}
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-bold text-slate-700 inline-flex items-center gap-1">
                    <Users className="w-3.5 h-3.5 text-[#0D9488]" /> Khách hàng mục tiêu
                  </label>
                  {renderRegenControl('target_audience')}
                </div>
                <input
                  type="text"
                  value={draft.target_audience || ''}
                  onChange={(e) => setDraft({ ...draft, target_audience: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-[#E2E8F0] text-xs focus:border-[#0D9488] focus:outline-none"
                />
                {renderExtraPromptBox('target_audience')}
              </div>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-100 flex justify-end">
            <button
              type="button"
              onClick={() => {
                onApplyDraft(draft);
                showToast('Đã áp dụng nội dung AI vào sản phẩm ở trạng thái Nháp (DRAFT).');
              }}
              className="inline-flex items-center gap-1.5 bg-[#0D9488] hover:bg-[#0F766E] text-white font-bold px-5 py-2 rounded-lg text-sm shadow-sm transition"
            >
              <Check className="w-4 h-4" /> Áp dụng vào sản phẩm (DRAFT)
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
