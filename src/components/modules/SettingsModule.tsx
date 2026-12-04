import React, { useEffect, useRef, useState } from 'react';
import {
  Settings,
  User,
  GraduationCap,
  Calendar,
  Clock,
  Plus,
  Trash2,
  Save,
  CheckCircle2,
  Sparkles,
  BookOpen,
  Download,
  Upload,
  AlertTriangle,
  Film,
  Image as ImageIcon,
  Music,
  RotateCcw,
} from 'lucide-react';
import { UserPreferences, ExaminationDate, UserRole } from '../../types';
import { savePreferences, exportFullApplicationBackup, importApplicationBackup, clearAllStudyMateData } from '../../data/storage';
import {
  BUILTIN_HERO_VIDEOS,
  clearCustomFocusAudio,
  deleteCustomHeroMedia,
  getSelectedHeroMediaId,
  listCustomHeroMedia,
  loadCustomFocusAudio,
  notifyPersonalMediaUpdated,
  saveCustomFocusAudio,
  saveCustomHeroMedia,
  setSelectedHeroMediaId,
} from '../../utils/personalMediaStore';

interface SettingsModuleProps {
  preferences: UserPreferences;
  onUpdatePreferences: (newPrefs: UserPreferences) => void;
}

export const SettingsModule: React.FC<SettingsModuleProps> = ({
  preferences,
  onUpdatePreferences,
}) => {
  const [userName, setUserName] = useState(preferences.userName);
  const [userRole, setUserRole] = useState<UserRole>(preferences.userRole);
  const [dailyGoalMinutes, setDailyGoalMinutes] = useState(preferences.dailyStudyGoalMinutes);
  const [subjects, setSubjects] = useState<string[]>([...preferences.currentSubjects]);
  const [newSubjectInput, setNewSubjectInput] = useState('');
  const [examDates, setExamDates] = useState<ExaminationDate[]>([...preferences.examinationDates]);

  // New exam form
  const [newExamTitle, setNewExamTitle] = useState('');
  const [newExamSubject, setNewExamSubject] = useState(preferences.currentSubjects[0] || '');
  const [newExamDate, setNewExamDate] = useState('');

  const [isSaved, setIsSaved] = useState(false);
  const importInputRef = useRef<HTMLInputElement>(null);

  // Personal Hero Background & Focus Music state (managed in Settings to keep main UI clean)
  const base = import.meta.env.BASE_URL || '/';
  const heroUploadRef = useRef<HTMLInputElement>(null);
  const audioUploadRef = useRef<HTMLInputElement>(null);
  const customHeroUrlsRef = useRef<string[]>([]);

  const [selectedHeroId, setSelectedHeroId] = useState<string>(() => getSelectedHeroMediaId());
  const [customHeroItems, setCustomHeroItems] = useState<
    Array<{ id: string; title: string; kind: 'video' | 'image'; mimeType: string; src: string }>
  >([]);
  const [customAudioName, setCustomAudioName] = useState<string | null>(null);
  const [mediaNotice, setMediaNotice] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    listCustomHeroMedia().then((rows) => {
      if (!active) return;
      const mapped = rows.map((r) => {
        const src = URL.createObjectURL(r.blob);
        customHeroUrlsRef.current.push(src);
        return { id: r.id, title: r.title, kind: r.kind, mimeType: r.mimeType, src };
      });
      setCustomHeroItems(mapped);
    });
    loadCustomFocusAudio().then((savedAudio) => {
      if (!active) return;
      setCustomAudioName(savedAudio ? savedAudio.name : null);
    });
    return () => {
      active = false;
      customHeroUrlsRef.current.forEach((u) => URL.revokeObjectURL(u));
      customHeroUrlsRef.current = [];
    };
  }, []);

  const flashMediaNotice = (msg: string) => {
    setMediaNotice(msg);
    setTimeout(() => setMediaNotice(null), 2600);
  };

  const handleSelectHero = (id: string) => {
    setSelectedHeroId(id);
    setSelectedHeroMediaId(id);
    flashMediaNotice('Đã cập nhật hình nền trang chủ!');
  };

  const handleUploadHeroMedia = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = '';
    try {
      const saved = await saveCustomHeroMedia(file);
      const src = URL.createObjectURL(saved.blob);
      customHeroUrlsRef.current.push(src);
      setCustomHeroItems((prev) => [
        { id: saved.id, title: saved.title, kind: saved.kind, mimeType: saved.mimeType, src },
        ...prev,
      ]);
      setSelectedHeroId(saved.id);
      setSelectedHeroMediaId(saved.id);
      flashMediaNotice(`Đã lưu và đặt nền "${saved.title}"!`);
    } catch {
      alert('Không thể lưu file nền này trên trình duyệt.');
    }
  };

  const handleDeleteCustomHero = async (id: string) => {
    await deleteCustomHeroMedia(id).catch(() => {});
    setCustomHeroItems((prev) => {
      const target = prev.find((item) => item.id === id);
      if (target) URL.revokeObjectURL(target.src);
      return prev.filter((item) => item.id !== id);
    });
    if (selectedHeroId === id) {
      setSelectedHeroId('hero_01');
      setSelectedHeroMediaId('hero_01');
    } else {
      notifyPersonalMediaUpdated();
    }
    flashMediaNotice('Đã xóa nền cá nhân.');
  };

  const handleUploadCustomAudio = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = '';
    try {
      const saved = await saveCustomFocusAudio(file);
      setCustomAudioName(saved.name);
      notifyPersonalMediaUpdated();
      flashMediaNotice(`Đã lưu nhạc nền "${saved.name}"!`);
    } catch {
      alert('Không thể lưu file nhạc này trên trình duyệt.');
    }
  };

  const handleResetDefaultAudio = async () => {
    await clearCustomFocusAudio().catch(() => {});
    setCustomAudioName(null);
    notifyPersonalMediaUpdated();
    flashMediaNotice('Đã quay lại nhạc nền mặc định "Ánh Đèn Khuya".');
  };

  const activePreviewHero = (() => {
    const customMatch = customHeroItems.find((item) => item.id === selectedHeroId);
    if (customMatch) return customMatch;
    const builtin = BUILTIN_HERO_VIDEOS.find((v) => v.id === selectedHeroId) || BUILTIN_HERO_VIDEOS[0];
    return { id: builtin.id, title: builtin.title, kind: 'video' as const, mimeType: 'video/mp4', src: `${base}${builtin.file}` };
  })();

  const handleExportBackup = () => {
    const data = exportFullApplicationBackup();
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `studymate-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportBackup = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const ok = importApplicationBackup(text);
      if (ok) {
        alert('Đã nhập dữ liệu sao lưu. Trang sẽ tải lại để áp dụng.');
        window.location.reload();
      } else {
        alert('File sao lưu không hợp lệ.');
      }
    } catch {
      alert('Không thể đọc file sao lưu.');
    } finally {
      e.target.value = '';
    }
  };

  const handleClearData = () => {
    if (!confirm('Xóa toàn bộ dữ liệu StudyMate trên trình duyệt này? Hành động không thể hoàn tác.')) return;
    clearAllStudyMateData();
    window.location.reload();
  };

  const handleAddSubject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubjectInput.trim() || subjects.includes(newSubjectInput.trim())) return;
    setSubjects([...subjects, newSubjectInput.trim()]);
    setNewSubjectInput('');
  };

  const handleRemoveSubject = (sub: string) => {
    if (subjects.length <= 1) {
      alert('Bạn phải giữ ít nhất 1 môn học!');
      return;
    }
    setSubjects(subjects.filter((s) => s !== sub));
  };

  const handleAddExam = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newExamTitle.trim() || !newExamDate) return;

    const newExam: ExaminationDate = {
      id: `ex-${Date.now()}`,
      title: newExamTitle.trim(),
      subject: newExamSubject || subjects[0] || 'Chuyên khoa',
      date: newExamDate,
    };

    setExamDates([...examDates, newExam]);
    setNewExamTitle('');
    setNewExamDate('');
  };

  const handleRemoveExam = (id: string) => {
    setExamDates(examDates.filter((e) => e.id !== id));
  };

  const handleSaveAll = () => {
    const updated: UserPreferences = {
      ...preferences,
      userName: userName.trim() || 'Học viên Y khoa',
      userRole,
      dailyStudyGoalMinutes: Number(dailyGoalMinutes),
      currentSubjects: subjects,
      examinationDates: examDates,
    };

    savePreferences(updated);
    onUpdatePreferences(updated);
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 3000);
  };

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header */}
      <div className="bg-white dark:bg-slate-900 rounded-xl p-5 border border-slate-200 dark:border-slate-800 shadow-xs flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-blue-600 dark:text-blue-400 uppercase tracking-wide">
            <Settings className="w-4 h-4" />
            <span>Tùy chỉnh hồ sơ & Kế hoạch học tập</span>
          </div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100 mt-0.5">
            Cài đặt cá nhân hóa
          </h2>
        </div>

        <button
          type="button"
          onClick={handleSaveAll}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold transition-colors flex items-center gap-1.5 shadow-xs cursor-pointer"
        >
          {isSaved ? (
            <>
              <CheckCircle2 className="w-4 h-4 text-emerald-300" />
              <span>Đã lưu thành công!</span>
            </>
          ) : (
            <>
              <Save className="w-4 h-4" />
              <span>Lưu thay đổi</span>
            </>
          )}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* User Info & Role */}
        <div className="bg-white dark:bg-slate-900 rounded-xl p-5 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <User className="w-4 h-4 text-blue-600" />
            <span>Thông tin người học</span>
          </h3>

          <div className="space-y-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Tên hiển thị / Danh xưng
              </label>
              <input
                type="text"
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
                className="w-full text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Đối tượng người dùng / Chuyên ngành
              </label>
              <select
                value={userRole}
                onChange={(e) => setUserRole(e.target.value as any)}
                className="w-full text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-slate-900 dark:text-slate-100"
              >
                <option value="medical">Sinh viên Y khoa & Bác sĩ lâm sàng</option>
                <option value="dental">Sinh viên Răng Hàm Mặt & Bác sĩ Nha khoa</option>
                <option value="university">Sinh viên Đại học tổng hợp</option>
                <option value="general">Người tự học chuyên sâu</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Mục tiêu học tập hàng ngày (phút)
              </label>
              <select
                value={dailyGoalMinutes}
                onChange={(e) => setDailyGoalMinutes(Number(e.target.value))}
                className="w-full text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-slate-900 dark:text-slate-100"
              >
                <option value={60}>60 phút (1 giờ / ngày)</option>
                <option value={90}>90 phút (1.5 giờ / ngày)</option>
                <option value={120}>120 phút (2 giờ / ngày - Khuyên dùng)</option>
                <option value={180}>180 phút (3 giờ / ngày - Ôn thi)</option>
                <option value={240}>240 phút (4 giờ / ngày - Cấp tốc)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Current Subjects List */}
        <div className="bg-white dark:bg-slate-900 rounded-xl p-5 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-purple-600" />
            <span>Môn học & Chuyên khoa đang theo dõi</span>
          </h3>

          <form onSubmit={handleAddSubject} className="flex gap-2">
            <input
              type="text"
              value={newSubjectInput}
              onChange={(e) => setNewSubjectInput(e.target.value)}
              placeholder="Thêm môn mới (ví dụ: Miễn dịch học)..."
              className="flex-1 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              type="submit"
              className="px-3 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-xs font-semibold cursor-pointer"
            >
              Thêm
            </button>
          </form>

          <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
            {subjects.map((sub) => (
              <div
                key={sub}
                className="flex items-center justify-between p-2 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/60 text-xs"
              >
                <span className="font-medium text-slate-800 dark:text-slate-200">{sub}</span>
                <button
                  type="button"
                  onClick={() => handleRemoveSubject(sub)}
                  className="text-slate-400 hover:text-rose-500 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Personalization: Hero Background Video/Image & Focus Music */}
      <div className="bg-white dark:bg-slate-900 rounded-xl p-5 border border-slate-200 dark:border-slate-800 shadow-xs space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Film className="w-4 h-4 text-teal-500" />
              <span>Hình nền Trang chủ & Nhạc nền Tập trung</span>
            </h3>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
              Tùy chọn từ kho 10 video Y khoa có sẵn hoặc tự tải video, ảnh nền và nhạc MP3 của riêng bạn (lưu riêng trên trình duyệt).
            </p>
          </div>
          {mediaNotice && (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 text-[11px] font-semibold">
              <CheckCircle2 className="w-3.5 h-3.5" />
              {mediaNotice}
            </span>
          )}
        </div>

        {/* Live Preview + Upload Custom Hero */}
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-4 items-start">
          <div className="lg:col-span-2 space-y-2.5">
            <div className="relative aspect-video rounded-xl overflow-hidden bg-[#061A36] border border-slate-200 dark:border-slate-700 shadow-inner">
              {activePreviewHero.kind === 'image' ? (
                <img
                  key={activePreviewHero.id}
                  src={activePreviewHero.src}
                  alt={activePreviewHero.title}
                  className="w-full h-full object-cover"
                />
              ) : (
                <video
                  key={activePreviewHero.id}
                  autoPlay
                  loop
                  muted
                  playsInline
                  className="w-full h-full object-cover"
                >
                  <source src={activePreviewHero.src} type={activePreviewHero.mimeType || 'video/mp4'} />
                </video>
              )}
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/90 to-transparent px-3 py-2">
                <div className="text-[10px] uppercase tracking-wider text-teal-300 font-semibold">
                  Đang dùng làm nền Trang chủ
                </div>
                <div className="text-xs font-bold text-white truncate">{activePreviewHero.title}</div>
              </div>
            </div>

            <input
              ref={heroUploadRef}
              type="file"
              accept="video/*,image/*"
              onChange={handleUploadHeroMedia}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => heroUploadRef.current?.click()}
              className="w-full px-3.5 py-2.5 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-xs"
            >
              <Upload className="w-4 h-4" />
              <span>Tải video (.mp4) hoặc ảnh nền (.jpg/.png) từ máy</span>
            </button>
          </div>

          <div className="lg:col-span-3 space-y-3">
            {customHeroItems.length > 0 && (
              <div className="space-y-1.5">
                <div className="text-[11px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                  Nền cá nhân của bạn ({customHeroItems.length})
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                  {customHeroItems.map((item) => {
                    const isSelected = item.id === selectedHeroId;
                    return (
                      <div
                        key={item.id}
                        onClick={() => handleSelectHero(item.id)}
                        className={`flex items-center justify-between gap-2 px-3 py-2 rounded-lg border text-xs transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-teal-50 dark:bg-teal-950/50 border-teal-500 text-teal-800 dark:text-teal-200 font-bold'
                            : 'bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-teal-400'
                        }`}
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          {item.kind === 'image' ? (
                            <ImageIcon className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                          ) : (
                            <Film className="w-3.5 h-3.5 text-teal-500 shrink-0" />
                          )}
                          <span className="truncate">{item.title}</span>
                        </div>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteCustomHero(item.id);
                          }}
                          title="Xóa nền này"
                          className="p-1 rounded text-slate-400 hover:text-rose-500 shrink-0 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="space-y-1.5">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Kho 10 video Y khoa có sẵn
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-48 overflow-y-auto pr-1">
                {BUILTIN_HERO_VIDEOS.map((v) => {
                  const isSelected = v.id === selectedHeroId;
                  return (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => handleSelectHero(v.id)}
                      className={`text-left px-3 py-2 rounded-lg border text-xs transition-all cursor-pointer truncate ${
                        isSelected
                          ? 'bg-teal-50 dark:bg-teal-950/50 border-teal-500 text-teal-800 dark:text-teal-200 font-bold'
                          : 'bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-teal-400'
                      }`}
                    >
                      {v.title}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Focus Background Music Settings */}
        <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 flex items-center justify-center text-blue-600 dark:text-blue-400">
              <Music className="w-4 h-4" />
            </div>
            <div>
              <div className="text-xs font-bold text-slate-900 dark:text-white">
                Nhạc nền tập trung: <span className="text-teal-600 dark:text-teal-400">{customAudioName || 'Ánh Đèn Khuya (Mặc định)'}</span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Phát qua nút nhạc ở góc dưới bên trái. Hỗ trợ file MP3, WAV, M4A.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <input
              ref={audioUploadRef}
              type="file"
              accept="audio/*"
              onChange={handleUploadCustomAudio}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => audioUploadRef.current?.click()}
              className="px-3 py-2 rounded-lg bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 dark:hover:bg-slate-700 text-white text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Tải nhạc MP3 riêng</span>
            </button>
            {customAudioName && (
              <button
                type="button"
                onClick={handleResetDefaultAudio}
                className="px-3 py-2 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Về mặc định</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Examination Dates Tracker */}
      <div className="bg-white dark:bg-slate-900 rounded-xl p-5 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <Calendar className="w-4 h-4 text-amber-500" />
          <span>Kỳ thi & Mục tiêu sắp tới</span>
        </h3>

        {/* Add Exam Form */}
        <form onSubmit={handleAddExam} className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
          <div className="sm:col-span-2">
            <input
              type="text"
              required
              value={newExamTitle}
              onChange={(e) => setNewExamTitle(e.target.value)}
              placeholder="Tên kỳ thi (ví dụ: Thi Hết môn Dược lý)"
              className="w-full text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-slate-900 dark:text-slate-100"
            />
          </div>

          <div>
            <select
              value={newExamSubject}
              onChange={(e) => setNewExamSubject(e.target.value)}
              className="w-full text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-slate-900 dark:text-slate-100"
            >
              {subjects.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>

          <div className="flex gap-2">
            <input
              type="date"
              required
              value={newExamDate}
              onChange={(e) => setNewExamDate(e.target.value)}
              className="w-full text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-2 py-2 text-slate-900 dark:text-slate-100"
            />
            <button
              type="submit"
              className="px-3 py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold rounded-lg text-xs cursor-pointer shrink-0"
            >
              Thêm
            </button>
          </div>
        </form>

        {/* Exam list */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 pt-2">
          {examDates.map((ex) => {
            const diffDays = Math.ceil((new Date(ex.date).getTime() - Date.now()) / 86400000);
            return (
              <div
                key={ex.id}
                className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40 flex flex-col justify-between space-y-2"
              >
                <div>
                  <div className="flex items-center justify-between text-[11px] text-slate-500">
                    <span className="font-semibold text-blue-600 dark:text-blue-400">{ex.subject}</span>
                    <span className="font-bold text-amber-600 dark:text-amber-400">
                      {diffDays > 0 ? `Còn ${diffDays} ngày` : 'Đã đến ngày thi'}
                    </span>
                  </div>
                  <h4 className="text-xs font-bold text-slate-900 dark:text-white mt-1">
                    {ex.title}
                  </h4>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Ngày thi: {ex.date}
                  </p>
                </div>

                <div className="flex justify-end pt-1">
                  <button
                    type="button"
                    onClick={() => handleRemoveExam(ex.id)}
                    className="text-slate-400 hover:text-rose-500 transition-colors p-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Data & privacy */}
      <div className="bg-white dark:bg-slate-900 rounded-xl p-5 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wide border-b border-slate-100 dark:border-slate-800 pb-3">
          <AlertTriangle className="w-4 h-4 text-amber-500" />
          <span>Dữ liệu & Sao lưu</span>
        </div>
        <p className="text-xs text-slate-600 dark:text-slate-400">
          Dữ liệu học tập hiện được lưu <strong>cục bộ trên trình duyệt này (localStorage)</strong>, chưa đồng bộ tài khoản/máy chủ. Hãy xuất sao lưu định kỳ trước khi xóa trình duyệt hoặc đổi thiết bị.
        </p>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={handleExportBackup} className="px-3 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer">
            <Download className="w-3.5 h-3.5" /> Xuất sao lưu JSON
          </button>
          <button type="button" onClick={() => importInputRef.current?.click()} className="px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer">
            <Upload className="w-3.5 h-3.5" /> Nhập sao lưu
          </button>
          <button type="button" onClick={handleClearData} className="px-3 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer">
            <Trash2 className="w-3.5 h-3.5" /> Xóa dữ liệu cục bộ
          </button>
          <input ref={importInputRef} type="file" accept="application/json" className="hidden" onChange={handleImportBackup} />
        </div>
      </div>
    </div>
  );
};
