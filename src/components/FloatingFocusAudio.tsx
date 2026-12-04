import React, { useRef, useState } from 'react';
import { Volume2, VolumeX, Upload } from 'lucide-react';

const BASE = import.meta.env.BASE_URL || '/';

export const FloatingFocusAudio: React.FC = () => {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [trackName, setTrackName] = useState('Nhạc tập trung · StudyMate');
  const [audioSrc, setAudioSrc] = useState(`${BASE}media/studymate_focus_intro.wav`);

  const togglePlay = async () => {
    const el = audioRef.current;
    if (!el) return;
    if (isPlaying) {
      el.pause();
      setIsPlaying(false);
    } else {
      try {
        el.volume = 0.45;
        await el.play();
        setIsPlaying(true);
      } catch {
        setIsPlaying(false);
      }
    }
  };

  const handleChooseMp3 = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setAudioSrc(url);
    setTrackName(file.name.replace(/\.[^/.]+$/, '').replace(/_/g, ' '));
    setTimeout(async () => {
      const el = audioRef.current;
      if (el) {
        el.load();
        el.volume = 0.5;
        try {
          await el.play();
          setIsPlaying(true);
        } catch {
          setIsPlaying(false);
        }
      }
    }, 60);
  };

  return (
    <div className="fixed bottom-4 left-4 md:left-[17rem] z-40 print:hidden flex items-center gap-1.5">
      <audio ref={audioRef} loop preload="none" src={audioSrc} />
      <input ref={fileRef} type="file" accept="audio/*" onChange={handleChooseMp3} className="hidden" />
      <button
        type="button"
        onClick={togglePlay}
        aria-label={isPlaying ? 'Tắt nhạc nền tập trung' : 'Bật nhạc nền tập trung'}
        title={isPlaying ? 'Tắt nhạc nền' : 'Bật nhạc nền tập trung'}
        className={`flex items-center gap-2.5 px-3.5 py-2 rounded-full text-xs font-bold shadow-xl backdrop-blur-md border transition-all cursor-pointer hover:scale-105 active:scale-95 ${
          isPlaying
            ? 'bg-slate-900/90 text-teal-300 border-teal-500/40'
            : 'bg-white/90 dark:bg-slate-900/90 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
        }`}
      >
        {isPlaying ? (
          <div className="flex items-end gap-0.5 h-3.5 w-4" aria-hidden="true">
            <span className="eq-bar w-0.5 h-full bg-teal-400 rounded-full" style={{ animationDelay: '0ms' }} />
            <span className="eq-bar w-0.5 h-full bg-cyan-400 rounded-full" style={{ animationDelay: '180ms' }} />
            <span className="eq-bar w-0.5 h-full bg-emerald-400 rounded-full" style={{ animationDelay: '340ms' }} />
            <span className="eq-bar w-0.5 h-full bg-teal-300 rounded-full" style={{ animationDelay: '120ms' }} />
          </div>
        ) : (
          <VolumeX className="w-3.5 h-3.5 text-slate-400" />
        )}
        <span className="max-w-[175px] truncate">{isPlaying ? `Đang phát · ${trackName}` : `${trackName} (Tắt)`}</span>
        {isPlaying && <Volume2 className="w-3.5 h-3.5 text-teal-400 shrink-0" />}
      </button>
      <button
        type="button"
        onClick={() => fileRef.current?.click()}
        title="Chọn file nhạc MP3 (ví dụ Ánh_Đèn_Khuya.mp3)"
        aria-label="Chọn file nhạc MP3 từ máy"
        className="p-2 rounded-full bg-white/90 dark:bg-slate-900/90 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 shadow-lg hover:text-teal-600 cursor-pointer"
      >
        <Upload className="w-3.5 h-3.5" />
      </button>
    </div>
  );
};
