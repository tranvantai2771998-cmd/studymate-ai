import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Flame,
  Clock,
  CheckCircle2,
  FileText,
  Brain,
  Timer,
  Calendar,
  ArrowRight,
  Plus,
  BookOpen,
  Sparkles,
  AlertTriangle,
  RotateCcw,
  Check,
  FolderArchive,
  BarChart2,
  Bookmark,
  Film,
  Image as ImageIcon,
  Upload,
  Trash2,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import {
  listCustomHeroMedia,
  saveCustomHeroMedia,
  deleteCustomHeroMedia,
} from '../../utils/personalMediaStore';
import {
  NavigationTab,
  UserPreferences,
  StudyTask,
  StudySession,
  StudySummary,
  QuizAttempt,
} from '../../types';

interface DashboardModuleProps {
  stats: {
    totalHours: string;
    totalMinutes: number;
    completedTasks: number;
    totalTasks: number;
    planCompletionRate: number;
    totalQuestionsAnswered: number;
    totalSavedMaterials: number;
    streakDays: number;
  };
  tasks: StudyTask[];
  sessions: StudySession[];
  summaries: StudySummary[];
  recentAttempts: QuizAttempt[];
  preferences: UserPreferences;
  onToggleTask: (id: string) => void;
  onRescheduleTask: (id: string, newDate: string) => void;
  onNavigate: (tab: NavigationTab) => void;
  onStartPomodoro: () => void;
}

export const DashboardModule: React.FC<DashboardModuleProps> = ({
  stats,
  tasks,
  sessions,
  summaries,
  recentAttempts,
  preferences,
  onToggleTask,
  onRescheduleTask,
  onNavigate,
  onStartPomodoro,
}) => {
  const todayStr = new Date().toISOString().split('T')[0];

  const todayTasks = tasks.filter((t) => t.scheduledDate === todayStr);
  const overdueTasks = tasks.filter((t) => t.scheduledDate < todayStr && t.status !== 'completed');

  // Days of week for chart
  const weekDays = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];
  const mockDayMinutes = [85, 110, 95, 120, 140, 150, 90];

  const base = import.meta.env.BASE_URL || '/';

  type HeroMediaItem = {
    id: string;
    title: string;
    src: string;
    kind: 'video' | 'image';
    mimeType?: string;
    isCustom?: boolean;
  };

  const builtinHeroVideos: HeroMediaItem[] = useMemo(
    () => [
      { id: 'hero_01', title: '01 · Bác sĩ & SV Y thảo luận bài', src: `${base}media/hero_videos/hero_01.mp4`, kind: 'video' },
      { id: 'hero_02', title: '02 · Nha sĩ đọc X-quang Răng trên Tablet', src: `${base}media/hero_videos/hero_02.mp4`, kind: 'video' },
      { id: 'hero_03', title: '03 · Bác sĩ Răng Hàm Mặt phòng khám', src: `${base}media/hero_videos/hero_03.mp4`, kind: 'video' },
      { id: 'hero_04', title: '04 · Bác sĩ phân tích phim X-quang sọ', src: `${base}media/hero_videos/hero_04.mp4`, kind: 'video' },
      { id: 'hero_05', title: '05 · Bác sĩ đánh giá phim CT / MRI', src: `${base}media/hero_videos/hero_05.mp4`, kind: 'video' },
      { id: 'hero_06', title: '06 · Tư vấn mô hình 3D lâm sàng', src: `${base}media/hero_videos/hero_06.mp4`, kind: 'video' },
      { id: 'hero_07', title: '07 · Sinh viên Y khoa trao đổi bệnh viện', src: `${base}media/hero_videos/hero_07.mp4`, kind: 'video' },
      { id: 'hero_08', title: '08 · Bác sĩ ghi chép hồ sơ bệnh án', src: `${base}media/hero_videos/hero_08.mp4`, kind: 'video' },
      { id: 'hero_09', title: '09 · Nghiên cứu y sinh phòng Lab', src: `${base}media/hero_videos/hero_09.mp4`, kind: 'video' },
      { id: 'hero_10', title: '10 · Tập trung tự học tại bàn', src: `${base}media/hero_videos/hero_10.mp4`, kind: 'video' },
    ],
    [base]
  );

  const [customHeroItems, setCustomHeroItems] = useState<HeroMediaItem[]>([]);
  const customUrlsRef = useRef<string[]>([]);
  const heroUploadRef = useRef<HTMLInputElement | null>(null);
  const [selectedHeroId, setSelectedHeroId] = useState<string>(() => {
    const savedId = localStorage.getItem('STUDYMATE_HERO_MEDIA_ID');
    if (savedId) return savedId;
    const oldIdx = Number(localStorage.getItem('STUDYMATE_HERO_VIDEO_IDX') || '0');
    const safeIdx = Number.isFinite(oldIdx) && oldIdx >= 0 && oldIdx < 10 ? oldIdx : 0;
    return `hero_${String(safeIdx + 1).padStart(2, '0')}`;
  });
  const [showVideoMenu, setShowVideoMenu] = useState(false);

  useEffect(() => {
    let active = true;
    listCustomHeroMedia().then((rows) => {
      if (!active) return;
      const mapped: HeroMediaItem[] = rows.map((r) => {
        const url = URL.createObjectURL(r.blob);
        customUrlsRef.current.push(url);
        return {
          id: r.id,
          title: r.title,
          src: url,
          kind: r.kind,
          mimeType: r.mimeType,
          isCustom: true,
        };
      });
      setCustomHeroItems(mapped);
    });
    return () => {
      active = false;
      customUrlsRef.current.forEach((u) => URL.revokeObjectURL(u));
      customUrlsRef.current = [];
    };
  }, []);

  const allHeroMedia = useMemo(
    () => [...customHeroItems, ...builtinHeroVideos],
    [customHeroItems, builtinHeroVideos]
  );

  const activeHeroIdx = Math.max(
    0,
    allHeroMedia.findIndex((item) => item.id === selectedHeroId)
  );
  const activeHeroMedia = allHeroMedia[activeHeroIdx] || builtinHeroVideos[0];

  const selectHeroById = (id: string) => {
    setSelectedHeroId(id);
    localStorage.setItem('STUDYMATE_HERO_MEDIA_ID', id);
  };

  const stepHeroMedia = (delta: number) => {
    const nextIdx = (activeHeroIdx + delta + allHeroMedia.length) % allHeroMedia.length;
    selectHeroById(allHeroMedia[nextIdx].id);
  };

  const handleUploadHeroMedia = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = '';
    try {
      const saved = await saveCustomHeroMedia(file);
      const url = URL.createObjectURL(saved.blob);
      customUrlsRef.current.push(url);
      const newItem: HeroMediaItem = {
        id: saved.id,
        title: saved.title,
        src: url,
        kind: saved.kind,
        mimeType: saved.mimeType,
        isCustom: true,
      };
      setCustomHeroItems((prev) => [newItem, ...prev]);
      selectHeroById(newItem.id);
      setShowVideoMenu(false);
    } catch {
      // Fallback without IndexedDB persistence if browser blocks storage
      const url = URL.createObjectURL(file);
      customUrlsRef.current.push(url);
      const fallbackItem: HeroMediaItem = {
        id: `temp_${Date.now()}`,
        title: file.name.replace(/\.[^/.]+$/, '').replace(/[_-]+/g, ' '),
        src: url,
        kind: file.type.startsWith('video/') ? 'video' : 'image',
        mimeType: file.type,
        isCustom: true,
      };
      setCustomHeroItems((prev) => [fallbackItem, ...prev]);
      selectHeroById(fallbackItem.id);
      setShowVideoMenu(false);
    }
  };

  const handleDeleteCustomHero = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    await deleteCustomHeroMedia(id).catch(() => {});
    setCustomHeroItems((prev) => {
      const target = prev.find((item) => item.id === id);
      if (target) URL.revokeObjectURL(target.src);
      return prev.filter((item) => item.id !== id);
    });
    if (selectedHeroId === id) {
      selectHeroById('hero_01');
    }
  };
  const visualSpots = [
    {
      id: 'lipid',
      label: '01 · Xà phòng hóa & Cis',
      title: 'Triglyceride + 3 NaOH → Glycerol + 3 Xà phòng',
      desc: 'Nắm chắc cấu hình nối đôi Cis gấp khúc tự nhiên (Omega-3) và phương trình thủy phân bắt buộc.',
      img: `${base}media/lipid_saponification.jpg`,
      actionTab: 'media' as NavigationTab,
    },
    {
      id: 'membrane',
      label: '02 · Màng kép & Thuốc tê',
      title: 'Thuốc tê dạng Base (B) xuyên màng vs Ion BH⁺',
      desc: 'Giải thích vì sao gây tê kém ở ổ áp-xe pH acid và vai trò ổn định màng của Cholesterol 4 vòng.',
      img: `${base}media/membrane_anesthetic.jpg`,
      actionTab: 'media' as NavigationTab,
    },
    {
      id: 'cox',
      label: '03 · COX & Giảm đau răng',
      title: 'Arachidonic Acid → COX → Prostaglandin',
      desc: 'So sánh chốt chặn trên Corticosteroid (PLA₂) và chốt chặn dưới NSAID (Ibuprofen, Aspirin).',
      img: `${base}media/tooth_cox_nsaid.jpg`,
      actionTab: 'quiz' as NavigationTab,
    },
    {
      id: 'digestion',
      label: '04 · Tiêu hóa Lipid',
      title: 'Acid mật nhũ tương hóa → Lipase → Hấp thu ruột',
      desc: 'Khép kín mạch kiến thức từ Steroid (acid mật) đến hấp thu hạt micelle qua màng kép tế bào ruột.',
      img: `${base}media/fat_digestion_absorption.jpg`,
      actionTab: 'media' as NavigationTab,
    },
  ];
  const [activeVisualIdx, setActiveVisualIdx] = useState(2);
  const currentVisual = visualSpots[activeVisualIdx];

  return (
    <div className="space-y-8 pb-20">
      {/* Welcome Banner with Switchable 10-Video Library + Personal Custom Upload */}
      <section className="bg-[#061A36] text-white rounded-3xl p-6 sm:p-8 border border-slate-800 shadow-xl relative overflow-hidden">
        {activeHeroMedia.kind === 'image' ? (
          <img
            key={activeHeroMedia.id}
            src={activeHeroMedia.src}
            alt={activeHeroMedia.title}
            className="absolute inset-0 w-full h-full object-cover opacity-80 pointer-events-none transition-opacity duration-500"
          />
        ) : (
          <video
            key={activeHeroMedia.id}
            autoPlay
            loop
            muted
            playsInline
            poster={`${base}media/studymate_hero_poster.jpg`}
            className="absolute inset-0 w-full h-full object-cover opacity-80 pointer-events-none transition-opacity duration-500"
          >
            <source src={activeHeroMedia.src} type={activeHeroMedia.mimeType || 'video/mp4'} />
          </video>
        )}
        <div className="absolute inset-0 bg-gradient-to-r from-[#061A36]/92 via-[#061A36]/60 to-[#061A36]/20 pointer-events-none" />

        {/* Interactive Hero Background Switcher + Personal Upload Pill */}
        <div className="relative z-20 flex flex-wrap justify-end items-center gap-2 mb-3">
          <input
            ref={heroUploadRef}
            type="file"
            accept="video/*,image/*"
            onChange={handleUploadHeroMedia}
            className="hidden"
          />
          <div className="relative inline-flex items-center gap-1 px-2 py-1 rounded-full bg-slate-950/70 backdrop-blur-md border border-white/20 text-[11px] font-semibold text-slate-100 shadow-lg">
            <button
              type="button"
              onClick={() => stepHeroMedia(-1)}
              aria-label="Nền trước"
              className="p-1 rounded-full hover:bg-white/15 transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setShowVideoMenu((prev) => !prev)}
              className="flex items-center gap-1.5 px-2 py-0.5 rounded-full hover:bg-white/10 transition-colors cursor-pointer"
              title="Chọn nền có sẵn hoặc nền cá nhân của bạn"
            >
              {activeHeroMedia.kind === 'image' ? (
                <ImageIcon className="w-3.5 h-3.5 text-amber-300" />
              ) : (
                <Film className="w-3.5 h-3.5 text-teal-300" />
              )}
              <span className="max-w-[175px] sm:max-w-[240px] truncate">{activeHeroMedia.title}</span>
              <span className="text-[10px] font-mono text-teal-300">
                ({activeHeroIdx + 1}/{allHeroMedia.length})
              </span>
            </button>
            <button
              type="button"
              onClick={() => stepHeroMedia(1)}
              aria-label="Nền tiếp theo"
              className="p-1 rounded-full hover:bg-white/15 transition-colors cursor-pointer"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>

            {showVideoMenu && (
              <div className="absolute right-0 top-10 w-80 max-h-80 overflow-y-auto rounded-2xl bg-slate-950/95 backdrop-blur-xl border border-white/15 shadow-2xl p-2 space-y-1.5 z-30">
                <button
                  type="button"
                  onClick={() => heroUploadRef.current?.click()}
                  className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-teal-500/20 hover:bg-teal-500/30 border border-teal-400/40 text-teal-200 text-xs font-bold transition-colors cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>Tải video / ảnh nền từ máy của bạn</span>
                </button>

                {customHeroItems.length > 0 && (
                  <div className="pt-1 space-y-0.5">
                    <div className="px-2 py-1 text-[10px] uppercase tracking-wider font-bold text-amber-300/90">
                      Nền cá nhân của bạn ({customHeroItems.length})
                    </div>
                    {customHeroItems.map((item) => (
                      <div
                        key={item.id}
                        onClick={() => {
                          selectHeroById(item.id);
                          setShowVideoMenu(false);
                        }}
                        className={`flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-xs transition-colors cursor-pointer ${
                          item.id === activeHeroMedia.id
                            ? 'bg-teal-500/25 text-teal-200 font-bold'
                            : 'text-slate-200 hover:bg-white/10'
                        }`}
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          {item.kind === 'image' ? (
                            <ImageIcon className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                          ) : (
                            <Film className="w-3.5 h-3.5 text-teal-300 shrink-0" />
                          )}
                          <span className="truncate">{item.title}</span>
                        </div>
                        <button
                          type="button"
                          onClick={(e) => handleDeleteCustomHero(item.id, e)}
                          title="Xóa nền này"
                          className="p-1 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-white/10 shrink-0 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                <div className="pt-1 space-y-0.5 border-t border-white/10">
                  <div className="px-2 py-1 text-[10px] uppercase tracking-wider font-bold text-slate-400">
                    Kho 10 video Y khoa có sẵn
                  </div>
                  {builtinHeroVideos.map((v) => (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => {
                        selectHeroById(v.id);
                        setShowVideoMenu(false);
                      }}
                      className={`w-full text-left px-3 py-2 rounded-xl text-xs transition-colors cursor-pointer ${
                        v.id === activeHeroMedia.id
                          ? 'bg-teal-500/25 text-teal-200 font-bold'
                          : 'text-slate-200 hover:bg-white/10'
                      }`}
                    >
                      {v.title}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => heroUploadRef.current?.click()}
            title="Tải video MP4 hoặc ảnh JPG/PNG từ máy làm nền riêng của bạn (tự lưu trên trình duyệt)"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-teal-500/20 hover:bg-teal-500/35 backdrop-blur-md border border-teal-400/40 text-[11px] font-bold text-teal-200 shadow-lg transition-colors cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Tải nền riêng</span>
          </button>
        </div>

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-blue-500/20 text-teal-300 text-xs font-semibold uppercase tracking-wider border border-blue-400/30">
              <Sparkles className="w-3.5 h-3.5 text-teal-400" />
              <span>StudyMate AI · Bảng Điều Khiển Học Tập Cá Nhân Hóa</span>
            </div>
            <h1 className="font-serif-display text-2xl sm:text-3xl font-medium tracking-tight">
              Xin chào, <span className="text-white font-bold">{preferences.userName}</span>
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Bạn đang duy trì chuỗi học tập <strong className="text-amber-400 font-mono">{stats.streakDays} ngày liên tiếp</strong>.
              Mục tiêu hôm nay: <span className="font-mono text-teal-300">{preferences.dailyStudyGoalMinutes} phút</span> học tập tập trung sâu.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              onClick={onStartPomodoro}
              className="px-5 py-2.5 rounded-xl bg-teal-500 text-slate-950 hover:bg-teal-400 font-semibold text-xs flex items-center gap-2 shadow-lg shadow-teal-500/20 transition-all active:scale-[0.98]"
            >
              <Timer className="w-4 h-4" />
              <span>Bật Pomodoro 25p</span>
            </button>
            <button
              onClick={() => onNavigate('media')}
              className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-white border border-white/20 text-xs font-medium flex items-center gap-2 transition-colors cursor-pointer"
            >
              <BookOpen className="w-4 h-4 text-teal-300" />
              <span>Video · Ảnh · Audio</span>
            </button>
          </div>
        </div>

        {/* 4 Glassmorphism Quick-Jump Cards inside Hero */}
        <div className="relative z-10 grid grid-cols-2 lg:grid-cols-4 gap-3 mt-6 pt-5 border-t border-white/10">
          {[
            { num: '01', title: 'Tóm tắt bài giảng', sub: 'Rút ý chính PDF/Slide', tab: 'summarizer' as NavigationTab },
            { num: '02', title: 'Giải thích Feynman', sub: 'Hiểu sâu bản chất', tab: 'explainer' as NavigationTab },
            { num: '03', title: 'Trắc nghiệm FAQuiz', sub: 'Luyện đề & giải thích', tab: 'quiz' as NavigationTab },
            { num: '04', title: 'Đa phương tiện', sub: 'Video · Ảnh · Podcast', tab: 'media' as NavigationTab },
          ].map((c) => (
            <button
              key={c.num}
              type="button"
              onClick={() => onNavigate(c.tab)}
              className="text-left p-3 rounded-2xl bg-white/10 hover:bg-white/15 backdrop-blur-md border border-white/15 transition-all cursor-pointer group"
            >
              <div className="text-[10px] font-mono font-bold text-teal-300">{c.num}</div>
              <div className="text-xs font-bold text-white group-hover:text-teal-200 mt-0.5">{c.title}</div>
              <div className="text-[11px] text-slate-300 truncate">{c.sub}</div>
            </button>
          ))}
        </div>
      </section>

      {/* Interactive Visual Thumbnail Switcher (BioRender Study Spotlight) */}
      <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-teal-500" />
              Học nhanh trực quan bằng Sơ đồ Y khoa (Bấm chọn thẻ để chuyển nhanh)
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('media')}
            className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1 cursor-pointer"
          >
            Mở kho Video · Ảnh · Audio <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
          {visualSpots.map((spot, idx) => (
            <button
              key={spot.id}
              type="button"
              onClick={() => setActiveVisualIdx(idx)}
              className={`p-2 rounded-xl border text-left transition-all cursor-pointer flex items-center gap-2.5 ${
                activeVisualIdx === idx
                  ? 'border-blue-600 bg-blue-50/70 dark:bg-blue-950/40 ring-1 ring-blue-500'
                  : 'border-slate-200 dark:border-slate-800 hover:border-blue-400 bg-slate-50/50 dark:bg-slate-950/50'
              }`}
            >
              <img
                src={spot.img}
                alt={spot.label}
                className="w-12 h-9 rounded-lg object-cover bg-white border border-slate-200 shrink-0"
              />
              <span className="text-[11px] font-bold text-slate-800 dark:text-slate-100 leading-tight">
                {spot.label}
              </span>
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-4 items-center bg-slate-50 dark:bg-slate-950/60 rounded-xl p-3.5 border border-slate-200/80 dark:border-slate-800">
          <div className="md:col-span-2 bg-white rounded-xl overflow-hidden border border-slate-200 p-1.5">
            <img
              src={currentVisual.img}
              alt={currentVisual.title}
              className="w-full h-40 object-contain"
            />
          </div>
          <div className="md:col-span-3 space-y-2">
            <span className="inline-block text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-300 border border-teal-200 dark:border-teal-800">
              {currentVisual.label}
            </span>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">{currentVisual.title}</h3>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{currentVisual.desc}</p>
            <div className="flex flex-wrap gap-2 pt-1">
              <button
                type="button"
                onClick={() => onNavigate('quiz')}
                className="px-3.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold cursor-pointer"
              >
                Luyện trắc nghiệm ngay
              </button>
              <button
                type="button"
                onClick={() => onNavigate('media')}
                className="px-3.5 py-1.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold cursor-pointer"
              >
                Xem toàn bộ ảnh &amp; Podcast
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Summary KPI Cards (Calculated from real app data) */}
      <section className="grid grid-cols-2 lg:grid-cols-5 gap-3.5 sm:gap-5">
        <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-1.5">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Tổng giờ học</span>
            <Clock className="w-4 h-4 text-blue-500" />
          </div>
          <div className="font-mono tabular-nums text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
            {stats.totalHours} <span className="text-xs font-normal text-slate-400 font-sans">giờ</span>
          </div>
          <p className="text-[11px] text-slate-400 font-mono truncate">{stats.totalMinutes} phút ghi nhận</p>
        </div>

        <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-1.5">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Chuỗi liên tiếp</span>
            <Flame className="w-4 h-4 fill-amber-500 text-amber-500" />
          </div>
          <div className="font-mono tabular-nums text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
            {stats.streakDays} <span className="text-xs font-normal text-slate-400 font-sans">ngày 🔥</span>
          </div>
          <p className="text-[11px] text-emerald-600 dark:text-emerald-400 font-medium truncate">Đều đặn mỗi ngày</p>
        </div>

        <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-1.5">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Tài liệu đã lưu</span>
            <FolderArchive className="w-4 h-4 text-teal-500" />
          </div>
          <div className="font-mono tabular-nums text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
            {stats.totalSavedMaterials} <span className="text-xs font-normal text-slate-400 font-sans">mục</span>
          </div>
          <p className="text-[11px] text-slate-400 truncate">Trong thư viện cá nhân</p>
        </div>

        <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-1.5">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Câu hỏi đã làm</span>
            <CheckCircle2 className="w-4 h-4 text-indigo-500" />
          </div>
          <div className="font-mono tabular-nums text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
            {stats.totalQuestionsAnswered} <span className="text-xs font-normal text-slate-400 font-sans">câu</span>
          </div>
          <p className="text-[11px] text-slate-400 truncate">Kiểm tra Active Recall</p>
        </div>

        <div className="col-span-2 lg:col-span-1 p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-1.5">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Tiến độ kế hoạch</span>
            <BarChart2 className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="font-mono tabular-nums text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
            {stats.planCompletionRate}%
          </div>
          <p className="text-[11px] text-slate-400 truncate">
            {stats.completedTasks} / {stats.totalTasks} nhiệm vụ xong
          </p>
        </div>
      </section>

      {/* Quick Action Shortcuts */}
      <section className="space-y-3.5">
        <div className="flex items-center justify-between">
          <h2 className="font-serif-display text-lg font-semibold text-slate-900 dark:text-white">
            Phím tắt hành động nhanh
          </h2>
          <span className="text-xs text-slate-500">Khởi tạo nhanh quy trình học với AI</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div
            onClick={() => onNavigate('summarizer')}
            className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-400 dark:hover:border-blue-600 transition-all cursor-pointer group space-y-2 shadow-xs"
          >
            <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center group-hover:scale-105 transition-transform">
              <FileText className="w-5 h-5" />
            </div>
            <h3 className="font-serif-display text-sm font-semibold text-slate-900 dark:text-white">
              Tóm tắt bài giảng mới
            </h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Trích xuất giải phẫu, cơ chế sinh bệnh, triệu chứng và nguyên tắc điều trị từ slide hoặc ghi chú.
            </p>
            <div className="text-xs font-semibold text-blue-600 dark:text-blue-400 group-hover:underline flex items-center gap-1 pt-1">
              <span>Bắt đầu tóm tắt</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </div>

          <div
            onClick={() => onNavigate('explainer')}
            className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-teal-400 dark:hover:border-teal-600 transition-all cursor-pointer group space-y-2 shadow-xs"
          >
            <div className="w-10 h-10 rounded-xl bg-teal-50 dark:bg-teal-950/60 text-teal-600 dark:text-teal-400 flex items-center justify-center group-hover:scale-105 transition-transform">
              <Brain className="w-5 h-5" />
            </div>
            <h3 className="font-serif-display text-sm font-semibold text-slate-900 dark:text-white">
              Giải thích kiến thức khó
            </h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              5 lăng kính sư phạm: ELI5, Ví dụ thực tế, Chuyên sâu, Ứng dụng lâm sàng và Gia sư Socrates.
            </p>
            <div className="text-xs font-semibold text-teal-600 dark:text-teal-400 group-hover:underline flex items-center gap-1 pt-1">
              <span>Hỏi gia sư AI</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </div>

          <div
            onClick={() => onNavigate('quiz')}
            className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-indigo-400 dark:hover:border-indigo-600 transition-all cursor-pointer group space-y-2 shadow-xs"
          >
            <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center group-hover:scale-105 transition-transform">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <h3 className="font-serif-display text-sm font-semibold text-slate-900 dark:text-white">
              Tạo bài trắc nghiệm
            </h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Tạo câu hỏi trắc nghiệm khách quan hoặc Ca lâm sàng (Vignette) kèm giải thích chi tiết từng lựa chọn.
            </p>
            <div className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 group-hover:underline flex items-center gap-1 pt-1">
              <span>Làm bài kiểm tra</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </div>

          <div
            onClick={() => onNavigate('planner')}
            className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-amber-400 dark:hover:border-amber-600 transition-all cursor-pointer group space-y-2 shadow-xs"
          >
            <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center group-hover:scale-105 transition-transform">
              <Calendar className="w-5 h-5" />
            </div>
            <h3 className="font-serif-display text-sm font-semibold text-slate-900 dark:text-white">
              Lập kế hoạch ôn tập
            </h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Tự động lên lịch theo phương pháp Spaced Repetition phân bổ trước ngày thi chứng chỉ / hết môn.
            </p>
            <div className="text-xs font-semibold text-amber-600 dark:text-amber-400 group-hover:underline flex items-center gap-1 pt-1">
              <span>Xem lịch trình</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </div>
        </div>
      </section>

      {/* Main 2-Column: Today's Tasks & Weekly Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Schedule & Overdue Tasks */}
        <section className="lg:col-span-7 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-5">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
            <div>
              <h2 className="font-serif-display text-base font-semibold text-slate-900 dark:text-white">
                Nhiệm vụ & Phiên ôn tập hôm nay
              </h2>
              <p className="text-xs text-slate-500">
                Lịch trình ngày {new Date().toLocaleDateString('vi-VN')}
              </p>
            </div>
            <button
              onClick={() => onNavigate('planner')}
              className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1"
            >
              <span>Xem toàn bộ lịch</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Overdue Alert banner if any */}
          {overdueTasks.length > 0 && (
            <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 text-xs space-y-2">
              <div className="flex items-center justify-between text-rose-800 dark:text-rose-200 font-semibold">
                <span className="flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4 text-rose-600" />
                  Có {overdueTasks.length} nhiệm vụ quá hạn cần điều chỉnh!
                </span>
              </div>
              <div className="divide-y divide-rose-200/60 dark:divide-rose-900/40">
                {overdueTasks.map((ot) => (
                  <div key={ot.id} className="pt-2 pb-1 flex items-center justify-between text-[11px]">
                    <span className="text-rose-900 dark:text-rose-300 font-medium truncate max-w-[280px]">
                      {ot.title} ({ot.subject})
                    </span>
                    <button
                      onClick={() => onRescheduleTask(ot.id, todayStr)}
                      className="px-2 py-0.5 rounded bg-rose-200/60 dark:bg-rose-800 text-rose-900 dark:text-rose-100 hover:bg-rose-300 font-semibold text-[10px] flex items-center gap-1"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>Dời sang hôm nay</span>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Today Tasks Checklist */}
          <div className="space-y-2.5">
            {todayTasks.length === 0 ? (
              <div className="p-8 text-center text-slate-400 text-xs">
                Bạn không có nhiệm vụ tồn đọng nào hôm nay. Hãy thư giãn hoặc lập kế hoạch mới!
              </div>
            ) : (
              todayTasks.map((task) => (
                <div
                  key={task.id}
                  className={`p-3.5 rounded-xl border text-xs flex items-start gap-3 transition-colors ${
                    task.status === 'completed'
                      ? 'bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-800 text-slate-400'
                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200'
                  }`}
                >
                  <button
                    onClick={() => onToggleTask(task.id)}
                    className="mt-0.5 text-slate-400 hover:text-teal-600 transition-colors"
                  >
                    {task.status === 'completed' ? (
                      <CheckCircle2 className="w-4 h-4 text-teal-600" />
                    ) : (
                      <div className="w-4 h-4 rounded-full border border-slate-300 dark:border-slate-600" />
                    )}
                  </button>

                  <div className="flex-1 min-w-0 space-y-1">
                    <div className={task.status === 'completed' ? 'line-through text-slate-400' : 'font-medium'}>
                      {task.title}
                    </div>
                    <div className="flex items-center gap-2 text-[11px] text-slate-500 font-mono">
                      <span className="font-sans font-semibold text-blue-600 dark:text-blue-400">
                        {task.subject}
                      </span>
                      <span>·</span>
                      <span>{task.estimatedDurationMinutes} phút</span>
                      {task.reviewInterval && (
                        <>
                          <span>·</span>
                          <span className="text-amber-600 dark:text-amber-400">{task.reviewInterval}</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>

        {/* Right Column: Weekly Study Activity & Exam Target Card */}
        <div className="lg:col-span-5 space-y-6">
          {/* Weekly Activity Bar Chart */}
          <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-serif-display text-sm font-semibold text-slate-900 dark:text-white">
                Biểu đồ thời gian học trong tuần
              </h3>
              <span className="text-xs font-mono text-teal-600 dark:text-teal-400 font-semibold">
                Trung bình 112p/ngày
              </span>
            </div>

            <div className="grid grid-cols-7 gap-2 pt-3 items-end h-36">
              {weekDays.map((day, idx) => {
                const mins = mockDayMinutes[idx];
                const heightPercent = Math.min(100, Math.max(18, (mins / 160) * 100));
                return (
                  <div key={idx} className="flex flex-col items-center gap-2 h-full justify-end">
                    <span className="text-[10px] font-mono text-slate-400">{mins}p</span>
                    <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-t-lg h-full flex items-end overflow-hidden">
                      <div
                        className="w-full bg-blue-600 dark:bg-blue-500 rounded-t-lg transition-all duration-500"
                        style={{ height: `${heightPercent}%` }}
                      />
                    </div>
                    <span className="text-xs font-medium text-slate-600 dark:text-slate-300 font-mono">
                      {day}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Target Examination Countdowns */}
          <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-3.5">
            <div className="flex items-center justify-between">
              <h3 className="font-serif-display text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                <Calendar className="w-4 h-4 text-blue-500" />
                <span>Kỳ thi mục tiêu sắp tới</span>
              </h3>
              <button
                onClick={() => onNavigate('settings')}
                className="text-xs text-blue-600 dark:text-blue-400 hover:underline"
              >
                Cài đặt
              </button>
            </div>

            <div className="space-y-2.5">
              {preferences.examinationDates.map((exam) => {
                const days = Math.max(0, Math.ceil((new Date(exam.date).getTime() - new Date().getTime()) / 86400000));
                return (
                  <div
                    key={exam.id}
                    className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs"
                  >
                    <div className="space-y-0.5 min-w-0 pr-2">
                      <div className="font-semibold text-slate-900 dark:text-white truncate">
                        {exam.title}
                      </div>
                      <div className="text-[11px] text-slate-500">{exam.subject} · {exam.date}</div>
                    </div>
                    <span className="px-2.5 py-1 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 font-mono font-bold shrink-0">
                      còn {days} ngày
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

