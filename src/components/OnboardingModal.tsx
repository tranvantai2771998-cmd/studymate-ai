import React, { useState } from 'react';
import { GraduationCap, Sparkles, ArrowRight, X } from 'lucide-react';
import { UserPreferences, UserRole } from '../types';
import { DEFAULT_USER_NAME } from '../data/storage';

const ONBOARD_KEY = 'STUDYMATE_ONBOARDED_V1';

interface OnboardingModalProps {
  preferences: UserPreferences;
  onComplete: (updated: UserPreferences) => void;
}

export const OnboardingModal: React.FC<OnboardingModalProps> = ({
  preferences,
  onComplete,
}) => {
  const [isOpen, setIsOpen] = useState<boolean>(() => {
    try {
      return !localStorage.getItem(ONBOARD_KEY);
    } catch {
      return false;
    }
  });

  const [name, setName] = useState(
    ['BS. Tuấn Minh', DEFAULT_USER_NAME].includes(preferences.userName) ? '' : preferences.userName
  );
  const [role, setRole] = useState<UserRole>(preferences.userRole || 'dental');
  const [goalMinutes, setGoalMinutes] = useState<number>(
    preferences.dailyStudyGoalMinutes || 120
  );

  if (!isOpen) return null;

  const finish = (applyChanges: boolean) => {
    try {
      localStorage.setItem(ONBOARD_KEY, '1');
    } catch {}
    if (applyChanges) {
      onComplete({
        ...preferences,
        userName: name.trim() || preferences.userName || 'Sinh viên',
        userRole: role,
        dailyStudyGoalMinutes: goalMinutes,
      });
    }
    setIsOpen(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-sm p-4">
      <div className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-[#061A36] to-slate-900 p-5 text-white relative">
          <button
            type="button"
            onClick={() => finish(false)}
            aria-label="Đóng"
            className="absolute top-3.5 right-3.5 p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-teal-500/20 border border-teal-400/30 text-teal-300 text-[10px] font-bold uppercase tracking-wider mb-2">
            <Sparkles className="w-3 h-3" />
            <span>Chào mừng đến với StudyMate AI</span>
          </div>
          <h2 className="text-lg font-bold flex items-center gap-2">
            <GraduationCap className="w-5 h-5 text-teal-400" />
            <span>Cá nhân hóa góc học tập của bạn</span>
          </h2>
          <p className="text-xs text-slate-300 mt-1">
            Chỉ mất 10 giây — toàn bộ dữ liệu được lưu riêng trên trình duyệt của bạn.
          </p>
        </div>

        {/* Form */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            finish(true);
          }}
          className="p-5 space-y-4"
        >
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Tên hiển thị của bạn
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ví dụ: Trần Văn Tài, Minh Anh..."
              autoFocus
              className="w-full text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2.5 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Chuyên ngành học tập
            </label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as UserRole)}
              className="w-full text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2.5 text-slate-900 dark:text-slate-100"
            >
              <option value="dental">Sinh viên Răng Hàm Mặt & Nha khoa</option>
              <option value="medical">Sinh viên Y khoa & Khoa học Sức khỏe</option>
              <option value="university">Sinh viên Đại học tổng hợp</option>
              <option value="general">Người tự học chuyên sâu</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Mục tiêu tập trung mỗi ngày
            </label>
            <div className="grid grid-cols-4 gap-2">
              {[60, 90, 120, 180].map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setGoalMinutes(m)}
                  className={`py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                    goalMinutes === m
                      ? 'bg-teal-600 text-white border-teal-600 shadow-xs'
                      : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-teal-400'
                  }`}
                >
                  {m}p
                </button>
              ))}
            </div>
          </div>

          <div className="pt-1 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => finish(false)}
              className="px-3 py-2 rounded-xl text-xs font-medium text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 cursor-pointer"
            >
              Để sau
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-md shadow-teal-600/20 transition-colors cursor-pointer"
            >
              <span>Bắt đầu học ngay</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
