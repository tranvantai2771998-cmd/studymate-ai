import React, { useState } from 'react';
import { MessageSquareHeart, Star, Send, Copy, Check, X } from 'lucide-react';
import { UserPreferences } from '../types';

const FEEDBACK_EMAIL = 'tranvantai2771998@gmail.com';
const FEATURE_OPTIONS = [
  'Tóm tắt bài giảng AI',
  'Giải thích Feynman',
  'Trắc nghiệm FAQuiz',
  'Kế hoạch & Pomodoro',
  'Video · Ảnh · Audio',
  'Tùy biến nền & nhạc',
];

interface FeedbackModalProps {
  isOpen: boolean;
  onClose: () => void;
  preferences: UserPreferences;
}

export const FeedbackModal: React.FC<FeedbackModalProps> = ({
  isOpen,
  onClose,
  preferences,
}) => {
  const [rating, setRating] = useState<number>(5);
  const [selectedFeatures, setSelectedFeatures] = useState<string[]>([
    'Trắc nghiệm FAQuiz',
  ]);
  const [comment, setComment] = useState('');
  const [copied, setCopied] = useState(false);
  const [submittedNotice, setSubmittedNotice] = useState(false);

  if (!isOpen) return null;

  const toggleFeature = (feat: string) => {
    setSelectedFeatures((prev) =>
      prev.includes(feat) ? prev.filter((f) => f !== feat) : [...prev, feat]
    );
  };

  const buildReportText = () => {
    return [
      `[GÓP Ý STUDYMATE AI]`,
      `- Người dùng: ${preferences.userName} (${preferences.userRole})`,
      `- Đánh giá: ${rating}/5 sao`,
      `- Tính năng thích nhất: ${selectedFeatures.join(', ') || 'Chưa chọn'}`,
      `- Góp ý / Môn muốn thêm / Báo lỗi: ${comment.trim() || '(Không có ghi chú thêm)'}`,
      `- Thời gian: ${new Date().toLocaleString('vi-VN')}`,
    ].join('\n');
  };

  const saveLocalLog = () => {
    try {
      const prev = JSON.parse(localStorage.getItem('STUDYMATE_FEEDBACK_LOG') || '[]');
      prev.unshift({
        rating,
        selectedFeatures,
        comment: comment.trim(),
        createdAt: new Date().toISOString(),
      });
      localStorage.setItem('STUDYMATE_FEEDBACK_LOG', JSON.stringify(prev.slice(0, 20)));
    } catch {}
  };

  const handleSendEmail = () => {
    saveLocalLog();
    const subject = encodeURIComponent(
      `[StudyMate AI Feedback] ${rating}/5 sao từ ${preferences.userName}`
    );
    const body = encodeURIComponent(buildReportText());
    window.open(`mailto:${FEEDBACK_EMAIL}?subject=${subject}&body=${body}`, '_blank');
    setSubmittedNotice(true);
    setTimeout(() => setSubmittedNotice(false), 3500);
  };

  const handleCopy = async () => {
    saveLocalLog();
    try {
      await navigator.clipboard.writeText(buildReportText());
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      alert('Không thể tự động sao chép, bạn vui lòng chọn gửi qua Email nhé!');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-sm p-4">
      <div className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-[#061A36] to-slate-900 p-5 text-white relative">
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng"
            className="absolute top-3.5 right-3.5 p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
          <h2 className="text-base font-bold flex items-center gap-2">
            <MessageSquareHeart className="w-5 h-5 text-teal-400" />
            <span>Góp ý & Đánh giá StudyMate AI</span>
          </h2>
          <p className="text-xs text-slate-300 mt-1">
            Mọi ý kiến của bạn giúp hoàn thiện trợ lý học tập tốt hơn cho sinh viên.
          </p>
        </div>

        <div className="p-5 space-y-4">
          {/* Star Rating */}
          <div>
            <div className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
              1. Bạn chấm trải nghiệm StudyMate AI mấy sao?
            </div>
            <div className="flex items-center gap-1.5">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setRating(n)}
                  className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-transform active:scale-95 cursor-pointer"
                  aria-label={`${n} sao`}
                >
                  <Star
                    className={`w-6 h-6 ${
                      n <= rating
                        ? 'text-amber-400 fill-amber-400'
                        : 'text-slate-300 dark:text-slate-600'
                    }`}
                  />
                </button>
              ))}
              <span className="ml-2 text-xs font-bold text-amber-600 dark:text-amber-400">
                {rating}/5 sao
              </span>
            </div>
          </div>

          {/* Favorite features */}
          <div>
            <div className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
              2. Tính năng bạn thấy hữu ích nhất?
            </div>
            <div className="flex flex-wrap gap-1.5">
              {FEATURE_OPTIONS.map((feat) => {
                const active = selectedFeatures.includes(feat);
                return (
                  <button
                    key={feat}
                    type="button"
                    onClick={() => toggleFeature(feat)}
                    className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border transition-colors cursor-pointer ${
                      active
                        ? 'bg-teal-50 dark:bg-teal-950/60 border-teal-500 text-teal-700 dark:text-teal-300'
                        : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-teal-400'
                    }`}
                  >
                    {feat}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Comment */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              3. Bạn muốn thêm môn học, tính năng gì hoặc báo lỗi nào?
            </label>
            <textarea
              rows={3}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Ví dụ: Thêm ngân hàng câu hỏi Giải phẫu răng, sửa hiển thị trên điện thoại..."
              className="w-full text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>

          {submittedNotice && (
            <div className="text-xs font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 rounded-xl px-3 py-2">
              Cảm ơn bạn rất nhiều! Trình gửi Email đã mở với nội dung góp ý của bạn.
            </div>
          )}

          {/* Actions */}
          <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={handleCopy}
              className="px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-500" />
                  <span>Đã sao chép (dán Zalo)</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Sao chép gửi Zalo</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={handleSendEmail}
              className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm transition-colors cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Gửi qua Email</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
