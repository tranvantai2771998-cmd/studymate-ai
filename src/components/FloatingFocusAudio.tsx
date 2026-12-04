import React, { useRef, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';

const BASE = import.meta.env.BASE_URL || '/';

export const FloatingFocusAudio: React.FC = () => {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);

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

  return (
    <div className="fixed bottom-4 left-4 md:left-[17rem] z-40 print:hidden">
      <audio ref={audioRef} loop preload="none" src={`${BASE}media/studymate_focus_intro.wav`} />
      <button
        type="button"
        onClick={togglePlay}
        aria-label={isPlaying ? 'Tắt nhạc nền tập trung' : 'Bật nhạc nền tập trung'}
        title={isPlaying ? 'Tắt nhạc nền tập trung' : 'Bật nhạc nền tập trung StudyMate'}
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
        <span>{isPlaying ? 'Đang phát · Nhạc tập trung' : 'Nhạc tập trung (Tắt)'}</span>
        {isPlaying && <Volume2 className="w-3.5 h-3.5 text-teal-400" />}
      </button>
    </div>
  );
};
