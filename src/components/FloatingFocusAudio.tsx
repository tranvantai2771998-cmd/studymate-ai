import React, { useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import {
  PERSONAL_MEDIA_UPDATED_EVENT,
  loadCustomFocusAudio,
} from '../utils/personalMediaStore';

const BASE = import.meta.env.BASE_URL || '/';
const DEFAULT_AUDIO_SRC = `${BASE}media/anh_den_khuya.mp3`;
const DEFAULT_TRACK_NAME = 'Ánh Đèn Khuya';

export const FloatingFocusAudio: React.FC = () => {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const customObjectUrlRef = useRef<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [trackName, setTrackName] = useState(DEFAULT_TRACK_NAME);
  const [audioSrc, setAudioSrc] = useState(DEFAULT_AUDIO_SRC);

  useEffect(() => {
    let active = true;

    const syncAudio = async () => {
      const saved = await loadCustomFocusAudio();
      if (!active) return;

      if (customObjectUrlRef.current) {
        URL.revokeObjectURL(customObjectUrlRef.current);
        customObjectUrlRef.current = null;
      }

      if (saved) {
        const url = URL.createObjectURL(saved.blob);
        customObjectUrlRef.current = url;
        setAudioSrc(url);
        setTrackName(saved.name);
      } else {
        setAudioSrc(DEFAULT_AUDIO_SRC);
        setTrackName(DEFAULT_TRACK_NAME);
      }

      const el = audioRef.current;
      if (el) {
        el.pause();
        setIsPlaying(false);
      }
    };

    syncAudio();
    window.addEventListener(PERSONAL_MEDIA_UPDATED_EVENT, syncAudio);
    return () => {
      active = false;
      window.removeEventListener(PERSONAL_MEDIA_UPDATED_EVENT, syncAudio);
      if (customObjectUrlRef.current) {
        URL.revokeObjectURL(customObjectUrlRef.current);
      }
    };
  }, []);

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
      <audio ref={audioRef} loop preload="none" src={audioSrc} />
      <button
        type="button"
        onClick={togglePlay}
        aria-label={isPlaying ? 'Tắt nhạc nền tập trung' : 'Bật nhạc nền tập trung'}
        title="Bật/tắt nhạc nền (Đổi nhạc trong mục Cài đặt)"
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
    </div>
  );
};
