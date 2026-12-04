import React, { useState, useRef, useEffect } from 'react';
import {
  PlayCircle,
  Image as ImageIcon,
  Headphones,
  Volume2,
  Square,
  ExternalLink,
  Maximize2,
  X,
  Upload,
  Globe,
  Sparkles,
  CheckCircle2,
  BookOpen,
  NotebookPen,
} from 'lucide-react';
import { UserPreferences } from '../../types';

interface MediaHubModuleProps {
  preferences: UserPreferences;
  onSendToQuiz: (content: string, subject: string) => void;
}

const BASE = import.meta.env.BASE_URL || '/';

const MEDICAL_GALLERY = [
  {
    id: 'img-lipid',
    title: 'C9.2 · Phân tử Triglyceride, Mạch Cis & Xà phòng hóa',
    subject: 'Hóa sinh Y học',
    src: `${BASE}media/lipid_saponification.jpg`,
    caption:
      'Minh họa 1 Triglyceride + 3 NaOH → 1 Glycerol + 3 muối acid béo (Xà phòng), nhấn mạnh nối đôi Cis gấp khúc tự nhiên (Omega-3).',
    quizSeed:
      'Hóa sinh C9.2: Phân loại lipid xà phòng hóa và không xà phòng hóa; acid béo no/không no cấu hình cis; phản ứng 1 Triglyceride + 3 NaOH tạo Glycerol và 3 muối xà phòng.',
  },
  {
    id: 'img-membrane',
    title: 'C9.2 · Màng kép Phospholipid, Thuốc tê & Cholesterol 4 vòng',
    subject: 'Hóa sinh & Lâm sàng RHM',
    src: `${BASE}media/membrane_anesthetic.jpg`,
    caption:
      'Thuốc tê dạng Base (B) không tích điện xuyên qua lõi kỵ nước vào dây thần kinh; ở ổ áp-xe pH acid thuốc bị ion hóa (BH⁺) nên gây tê kém. Cholesterol 4 vòng ổn định màng.',
    quizSeed:
      'Màng kép phospholipid lưỡng phân, thuốc tê nha khoa dạng base xuyên màng lipid, ảnh hưởng pH acid mô viêm lên ion hóa thuốc tê, và khung 4 vòng steroid của cholesterol.',
  },
  {
    id: 'img-cox',
    title: 'C9.2 · Viêm tủy răng → Arachidonic Acid → COX → Prostaglandin',
    subject: 'Dược lý & Hóa sinh RHM',
    src: `${BASE}media/tooth_cox_nsaid.jpg`,
    caption:
      'Corticosteroid chặn chốt trên (PLA₂); NSAID (Ibuprofen, Aspirin) khóa trực tiếp tâm hoạt động enzyme COX, cắt nguồn Prostaglandin gây đau, sưng, sốt.',
    quizSeed:
      'Con đường tổng hợp prostaglandin từ phospholipid màng qua PLA2, arachidonic acid và enzyme COX; cơ chế giảm đau răng của ibuprofen, aspirin và corticosteroid.',
  },
  {
    id: 'img-digestion',
    title: 'C9.2 · Tiêu hóa & Hấp thu Chất béo (Acid mật + Lipase)',
    subject: 'Sinh lý & Hóa sinh',
    src: `${BASE}media/fat_digestion_absorption.jpg`,
    caption:
      'Acid mật (dẫn xuất Steroid) nhũ tương hóa giọt mỡ lớn thành giọt nhỏ để enzyme Lipase thủy phân và hấp thu qua màng kép tế bào ruột non.',
    quizSeed:
      'Tiêu hóa và hấp thu chất béo: vai trò nhũ tương hóa của acid mật (steroid), thủy phân của enzyme lipase và hấp thu hạt micelle qua màng tế bào ruột.',
  },
];

const VIDEO_LECTURES = [
  {
    id: 'vid-spaced',
    title: 'Spaced Repetition & Active Recall — Khoa học ghi nhớ cho sinh viên Y',
    subject: 'Phương pháp học StudyMate AI',
    embedUrl: 'https://www.youtube.com/embed/Z-zNHHpXoMM',
    duration: '14:25',
    summary: 'Giải thích Đường cong quên Ebbinghaus, thuật toán lặp lại ngắt quãng SM-2 và cách ôn trắc nghiệm chủ động hiệu quả gấp 3 lần đọc lại.',
  },
  {
    id: 'vid-evidence',
    title: 'Kỹ thuật Ôn thi Khoa học (Evidence-Based Revision) cho khối Sức khỏe',
    subject: 'Chiến lược ôn thi & FAQuiz',
    embedUrl: 'https://www.youtube.com/embed/ukLnPbIffxE',
    duration: '22:18',
    summary: 'Ứng dụng Active Recall, làm bộ đề trắc nghiệm và lập lịch ôn tập thông minh để nhớ lâu kiến thức Dược lý – Hóa sinh.',
  },
];

const PODCAST_SCRIPTS = [
  {
    id: 'pod-studymate',
    title: 'Podcast 01 · Giới thiệu StudyMate AI & 4 Trụ cột học tập cá nhân hóa',
    duration: '01:10',
    script:
      'Chào mừng bạn đến với StudyMate AI, trợ lý học tập cá nhân hóa dành cho sinh viên. Hệ thống tích hợp bốn trụ cột cốt lõi: một là tóm tắt bài giảng đa định dạng giúp giảm tải nhận thức; hai là giải thích kiến thức thích ứng theo kỹ thuật Feynman; ba là tạo câu hỏi trắc nghiệm bám sát nguồn tài liệu theo thang Bloom kèm lưới chuyển câu hỏi kiểu FAQuiz; và bốn là lập kế hoạch ôn tập cá nhân hóa theo nguyên lý lặp lại ngắt quãng Spaced Repetition và gợi nhớ chủ động Active Recall.',
  },
  {
    id: 'pod-c92',
    title: 'Podcast 02 · Tóm tắt nhanh Hóa sinh C9.2: Vì sao Ibuprofen giảm đau răng?',
    duration: '01:25',
    script:
      'Câu hỏi trung tâm của bài C9.2: Vì sao Ibuprofen giảm đau răng? Câu trả lời nằm ở một phân tử lipid trên màng tế bào. Khi tủy răng hay nướu bị viêm, enzyme Phospholipase A2 cắt phospholipid màng giải phóng Acid Arachidonic 20 carbon. Enzyme COX chuyển hóa chất này thành Prostaglandin gây đau, sưng và sốt. Corticosteroid chặn chốt trên ở PLA2 để giảm sưng hậu phẫu, còn Ibuprofen và Aspirin thuộc nhóm NSAID khóa trực tiếp enzyme COX ở chốt dưới, cắt đứt nguồn sinh Prostaglandin nên giảm đau răng nhanh chóng.',
  },
  {
    id: 'pod-duocly',
    title: 'Podcast 03 · Dược lý RHM: Lưu ý COX-1 dạ dày & Aspirin trước nhổ răng',
    duration: '01:05',
    script:
      'Trong thực hành Răng Hàm Mặt, Ibuprofen ức chế thuận nghịch enzyme COX giúp kiểm soát đau viêm tủy và sau nhổ răng rất tốt, nhưng cần khuyên bệnh nhân uống sau ăn vì Prostaglandin do COX-1 tạo ra giúp bảo vệ niêm mạc dạ dày. Riêng với Aspirin, thuốc ức chế không thuận nghịch COX tiểu cầu kéo dài từ 7 đến 10 ngày, vì vậy bác sĩ cần khai thác kỹ tiền sử dùng thuốc trước khi nhổ răng hoặc phẫu thuật để phòng nguy cơ chảy máu kéo dài.',
  },
];

export const MediaHubModule: React.FC<MediaHubModuleProps> = ({ preferences, onSendToQuiz }) => {
  const [subTab, setSubTab] = useState<'video' | 'images' | 'audio' | 'platforms'>('images');
  const [lightboxImg, setLightboxImg] = useState<(typeof MEDICAL_GALLERY)[0] | null>(null);

  // Video state
  const [activeVideoUrl, setActiveVideoUrl] = useState(VIDEO_LECTURES[0].embedUrl);
  const [activeVideoTitle, setActiveVideoTitle] = useState(VIDEO_LECTURES[0].title);
  const [customYtInput, setCustomYtInput] = useState('');
  const [localVideoSrc, setLocalVideoSrc] = useState<string | null>(null);
  const videoFileRef = useRef<HTMLInputElement | null>(null);

  // Audio / TTS state
  const [selectedPodcast, setSelectedPodcast] = useState(PODCAST_SCRIPTS[0]);
  const [customSpeechText, setCustomSpeechText] = useState('');
  const [speechRate, setSpeechRate] = useState(1.0);
  const [isSpeaking, setIsSpeaking] = useState(false);

  useEffect(() => {
    return () => {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      if (localVideoSrc) {
        URL.revokeObjectURL(localVideoSrc);
      }
    };
  }, [localVideoSrc]);

  const handleLoadYoutube = () => {
    const raw = customYtInput.trim();
    if (!raw) return;
    let videoId = '';
    const match = raw.match(/(?:v=|youtu\.be\/|embed\/)([A-Za-z0-9_-]{11})/);
    if (match) videoId = match[1];
    if (videoId) {
      setLocalVideoSrc(null);
      setActiveVideoUrl(`https://www.youtube.com/embed/${videoId}`);
      setActiveVideoTitle('Video học tập tùy chọn từ YouTube');
      setCustomYtInput('');
    }
  };

  const handleUploadLocalVideo = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (localVideoSrc) URL.revokeObjectURL(localVideoSrc);
    const url = URL.createObjectURL(file);
    setLocalVideoSrc(url);
    setActiveVideoTitle(`Video từ máy: ${file.name}`);
  };

  const handleSpeak = (text: string) => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'vi-VN';
    utter.rate = speechRate;
    utter.onstart = () => setIsSpeaking(true);
    utter.onend = () => setIsSpeaking(false);
    utter.onerror = () => setIsSpeaking(false);
    window.speechSynthesis.speak(utter);
  };

  const handleStopSpeak = () => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  };

  return (
    <div className="space-y-6 pb-20">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-blue-950 to-teal-950 text-white rounded-2xl p-6 border border-slate-800 shadow-lg">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-500/20 border border-teal-400/30 text-teal-300 text-[11px] font-bold uppercase tracking-wider mb-2">
              <Sparkles className="w-3.5 h-3.5" />
              Học liệu Đa phương tiện &amp; Hệ sinh thái StudyMate AI
            </span>
            <h1 className="text-2xl font-bold tracking-tight">
              Video · Hình ảnh Y khoa · Podcast Âm thanh · NotebookLM
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 mt-1">
              Cá nhân hóa cho <strong className="text-teal-300">{preferences.userName}</strong> — kết hợp học nhìn, học nghe và hỏi–đáp bám sát nguồn tài liệu.
            </p>
          </div>
          <a
            href="https://notebook.google.com/notebook/4f684820-9bfe-4b3e-9be4-97ab5182580a"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold text-xs transition-colors shrink-0 shadow-md"
          >
            <NotebookPen className="w-4 h-4" />
            Mở Sổ tay NotebookLM StudyMate AI
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>

      {/* Sub-navigation Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'images' as const, label: 'Hình ảnh & Sơ đồ (4)', icon: ImageIcon },
          { id: 'video' as const, label: 'Video bài giảng', icon: PlayCircle },
          { id: 'audio' as const, label: 'Âm thanh & Podcast AI', icon: Headphones },
          { id: 'platforms' as const, label: 'Công khai 4 Nền tảng', icon: Globe },
        ].map((t) => {
          const Icon = t.icon;
          const active = subTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setSubTab(t.id)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                active
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-500/25'
                  : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:border-blue-400'
              }`}
            >
              <Icon className="w-4 h-4" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: IMAGES & INFOGRAPHICS */}
      {subTab === 'images' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {MEDICAL_GALLERY.map((item) => (
            <article
              key={item.id}
              className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-xs hover:shadow-md transition-shadow flex flex-col"
            >
              <div className="relative bg-white aspect-video overflow-hidden group cursor-pointer" onClick={() => setLightboxImg(item)}>
                <img
                  src={item.src}
                  alt={item.title}
                  className="w-full h-full object-contain p-2 transition-transform duration-300 group-hover:scale-[1.03]"
                />
                <button
                  type="button"
                  aria-label="Phóng to hình ảnh"
                  className="absolute top-3 right-3 p-2 rounded-lg bg-slate-900/75 text-white opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <Maximize2 className="w-4 h-4" />
                </button>
              </div>
              <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                <div>
                  <span className="inline-block text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-300 border border-teal-200 dark:border-teal-800 mb-1.5">
                    {item.subject}
                  </span>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">{item.title}</h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">{item.caption}</p>
                </div>
                <div className="flex items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => setLightboxImg(item)}
                    className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 cursor-pointer"
                  >
                    Phóng to
                  </button>
                  <button
                    type="button"
                    onClick={() => onSendToQuiz(item.quizSeed, item.subject)}
                    className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-blue-600 hover:bg-blue-500 text-white cursor-pointer"
                  >
                    Tạo Quiz từ hình này
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* TAB 2: VIDEO LECTURES */}
      {subTab === 'video' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 space-y-4">
            <div className="aspect-video w-full rounded-xl overflow-hidden bg-slate-950 border border-slate-800">
              {localVideoSrc ? (
                <video src={localVideoSrc} controls className="w-full h-full object-contain" />
              ) : (
                <iframe
                  src={activeVideoUrl}
                  title={activeVideoTitle}
                  className="w-full h-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              )}
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white">{activeVideoTitle}</h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Hỗ trợ xem trực tiếp YouTube học thuật hoặc tải video bài giảng `.mp4 / .webm` từ máy tính.
                </p>
              </div>
              <input
                ref={videoFileRef}
                type="file"
                accept="video/mp4,video/webm,video/ogg"
                onChange={handleUploadLocalVideo}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => videoFileRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-bold text-slate-800 dark:text-slate-100 cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5" />
                Mở Video từ máy (.mp4)
              </button>
            </div>

            <div className="flex gap-2">
              <input
                type="url"
                value={customYtInput}
                onChange={(e) => setCustomYtInput(e.target.value)}
                placeholder="Dán link YouTube bài giảng bất kỳ (vd: https://youtu.be/...) để học ngay..."
                className="flex-1 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button
                type="button"
                onClick={handleLoadYoutube}
                className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold cursor-pointer"
              >
                Phát YouTube
              </button>
            </div>
          </div>

          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Danh sách Video gợi ý
            </h3>
            {VIDEO_LECTURES.map((v) => (
              <button
                key={v.id}
                type="button"
                onClick={() => {
                  setLocalVideoSrc(null);
                  setActiveVideoUrl(v.embedUrl);
                  setActiveVideoTitle(v.title);
                }}
                className="w-full text-left p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-500 transition-all cursor-pointer space-y-1.5"
              >
                <div className="flex items-center justify-between text-[11px] font-bold text-teal-600 dark:text-teal-400">
                  <span>{v.subject}</span>
                  <span>{v.duration}</span>
                </div>
                <div className="text-sm font-bold text-slate-900 dark:text-white">{v.title}</div>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">{v.summary}</p>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: AUDIO & PODCAST AI */}
      {subTab === 'audio' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Native HTML5 Audio Player + NotebookLM Audio Overview Link */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-teal-500/15 text-teal-600 dark:text-teal-400 flex items-center justify-center">
                <Headphones className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-slate-900 dark:text-white">Âm thanh Tập trung &amp; Audio Overview</h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">Trình phát HTML5 Audio tích hợp sẵn + Podcast từ NotebookLM</p>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-3">
              <div>
                <div className="text-xs font-bold text-teal-700 dark:text-teal-300 mb-1.5">
                  Bài hát chủ đề StudyMate AI · Ánh Đèn Khuya (Acoustic Lo-Fi · 3:02)
                </div>
                <audio controls className="w-full" src={`${BASE}media/anh_den_khuya.mp3`}>
                  Trình duyệt của bạn không hỗ trợ phát âm thanh.
                </audio>
              </div>
              <div className="pt-2 border-t border-slate-200 dark:border-slate-800">
                <div className="text-xs font-bold text-slate-800 dark:text-slate-200 mb-1.5">
                  Nhạc hiệu khởi động phiên Pomodoro (StudyMate Focus Chime)
                </div>
                <audio controls className="w-full" src={`${BASE}media/studymate_focus_intro.wav`}>
                  Trình duyệt của bạn không hỗ trợ phát âm thanh.
                </audio>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800 space-y-2">
              <div className="text-xs font-bold text-indigo-900 dark:text-indigo-200">
                Podcast Tìm hiểu sâu (NotebookLM Audio Overview)
              </div>
              <p className="text-xs text-indigo-700 dark:text-indigo-300 leading-relaxed">
                Nghe trực tiếp bản Audio Overview 24 phút từ sổ tay Dược Lý GDU hoặc tạo Podcast mới trong Studio của sổ tay StudyMate AI.
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                <a
                  href="https://notebook.google.com/notebook/4f684820-9bfe-4b3e-9be4-97ab5182580a"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold"
                >
                  Studio StudyMate AI <ExternalLink className="w-3 h-3" />
                </a>
                <a
                  href="https://notebook.google.com/notebook/463ee099-c222-4582-9cfa-9bf47b236a5c"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-indigo-300 dark:border-indigo-700 text-indigo-700 dark:text-indigo-300 text-xs font-bold"
                >
                  Audio Dược Lý GDU (24:10) <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
          </div>

          {/* Interactive Vietnamese AI Speech Podcast Reader */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Volume2 className="w-5 h-5 text-blue-600" />
                <h2 className="text-sm font-bold text-slate-900 dark:text-white">Đọc tóm tắt bài giảng (Giọng tiếng Việt)</h2>
              </div>
              <div className="flex items-center gap-1">
                {[0.85, 1.0, 1.25, 1.5].map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setSpeechRate(r)}
                    className={`px-2 py-1 rounded-md text-[11px] font-bold cursor-pointer ${
                      speechRate === r
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {r}x
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              {PODCAST_SCRIPTS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setSelectedPodcast(p)}
                  className={`w-full text-left p-3 rounded-xl border text-xs transition-all cursor-pointer ${
                    selectedPodcast.id === p.id
                      ? 'bg-blue-50 dark:bg-blue-950/40 border-blue-400 text-blue-900 dark:text-blue-100 font-bold'
                      : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <div className="flex justify-between items-center">
                    <span>{p.title}</span>
                    <span className="text-[10px] opacity-75">{p.duration}</span>
                  </div>
                </button>
              ))}
            </div>

            <textarea
              rows={3}
              value={customSpeechText}
              onChange={(e) => setCustomSpeechText(e.target.value)}
              placeholder="Hoặc dán bất kỳ đoạn ghi chú bài giảng nào vào đây để StudyMate AI đọc thành tiếng..."
              className="w-full p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
            />

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleSpeak(customSpeechText.trim() || selectedPodcast.script)}
                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold cursor-pointer"
              >
                <Volume2 className="w-4 h-4" />
                {isSpeaking ? 'Đang phát giọng đọc...' : 'Phát giọng đọc bài tóm tắt'}
              </button>
              <button
                type="button"
                onClick={handleStopSpeak}
                className="px-4 py-2.5 rounded-xl bg-rose-100 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Square className="w-3.5 h-3.5" />
                Dừng
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: MULTI-PLATFORM DEPLOYMENT HUB */}
      {subTab === 'platforms' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[
            {
              name: 'GitHub Pages',
              status: 'Đang hoạt động công khai',
              desc: 'Triển khai tự động qua .github/workflows/deploy.yml — chạy mượt bản tĩnh kèm Gemini API Key trực tiếp & kho câu hỏi FAQuiz.',
              url: 'https://tranvantai2771998-cmd.github.io/studymate-ai/',
              ok: true,
            },
            {
              name: 'Vercel (Full-Stack Serverless)',
              status: 'Sẵn sàng 1-click Import Repo',
              desc: 'Đã cấu hình sẵn vercel.json + api/index.ts giúp chạy toàn bộ API /api/gemini/* trên Serverless Functions (không lỗi 405).',
              url: 'https://vercel.com/new',
              ok: true,
            },
            {
              name: 'Gradio / HuggingFace Spaces',
              status: 'Đã đóng gói gradio_app/app.py',
              desc: 'Ứng dụng Python Gradio đủ 4 tab StudyMate AI (Tóm tắt, Giải thích, Trắc nghiệm, Kế hoạch + Audio/NotebookLM) sẵn sàng đẩy Spaces.',
              url: 'https://huggingface.co/new-space',
              ok: true,
            },
            {
              name: 'Google AI Studio & NotebookLM',
              status: 'Tương thích metadata.json + Sổ tay riêng',
              desc: 'Tích hợp trực tiếp sổ tay StudyMate AI (8 nguồn học thuật, cá nhân hóa lời chào & nhân cách) và cấu hình chuẩn AI Studio.',
              url: 'https://notebook.google.com/notebook/4f684820-9bfe-4b3e-9be4-97ab5182580a',
              ok: true,
            },
          ].map((p) => (
            <div
              key={p.name}
              className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col justify-between gap-3"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <BookOpen className="w-4 h-4 text-blue-600" />
                    {p.name}
                  </h3>
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                    <CheckCircle2 className="w-3 h-3" />
                    {p.status}
                  </span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">{p.desc}</p>
              </div>
              <a
                href={p.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline"
              >
                Mở nền tảng <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          ))}
        </div>
      )}

      {/* Lightbox Modal for Full-Screen Medical Illustration */}
      {lightboxImg && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setLightboxImg(null)}
        >
          <div
            className="max-w-5xl w-full bg-white dark:bg-slate-900 rounded-2xl overflow-hidden shadow-2xl border border-slate-700"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-3 border-b border-slate-200 dark:border-slate-800">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">{lightboxImg.title}</h3>
              <button
                type="button"
                onClick={() => setLightboxImg(null)}
                className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="bg-white p-4">
              <img src={lightboxImg.src} alt={lightboxImg.title} className="w-full max-h-[70vh] object-contain mx-auto" />
            </div>
            <div className="px-5 py-3 bg-slate-50 dark:bg-slate-950 text-xs text-slate-600 dark:text-slate-300">
              {lightboxImg.caption}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
