import React, { useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX, Upload, RotateCcw } from 'lucide-react';
import {
  clearCustomFocusAudio,
  loadCustomFocusAudio,
  saveCustomFocusAudio,
} from '../utils/personalMediaStore';

const BASE = import.meta.env.BASE_URL || '/';
const DEFAULT_AUDIO_SRC = `${BASE}media/anh_den_khuya.mp3`;
const DEFAULT_TRACK_NAME = 'Ánh Đèn Khuya';

export const FloatingFocusAudio: React.FC = () => {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);
  const customObjectUrlRef = useRef<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [trackName, setTrackName] = useState(DEFAULT_TRACK_NAME);
  const [audioSrc, setAudioSrc] = useState(DEFAULT_AUDIO_SRC);
  const [isCustomTrack, setIsCustomTrack] = useState(false);

  useEffect(() => {
    let active = true;
    loadCustomFocusAudio().then((saved) => {
      if (!active || !saved) return;
      const url = URL.createObjectURL(saved.blob);
      customObjectUrlRef.current = url;
      setAudioSrc(url);
      setTrackName(saved.name);
      setIsCustomTrack(true);
    });
    return () => {
      active = false;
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

  const handleChooseMp3 = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = '';

    if (customObjectUrlRef.current) {
      URL.revokeObjectURL(customObjectUrlRef.current);
    }
    const url = URL.createObjectURL(file);
    customObjectUrlRef.current = url;
    const cleanName = file.name.replace(/\.[^/.]+$/, '').replace(/[_-]+/g, ' ').trim() || 'Nhạc của bạn';

    setAudioSrc(url);
    setTrackName(cleanName);
    setIsCustomTrack(true);

    // Save locally in browser IndexedDB so it persists after reload
    saveCustomFocusAudio(file).catch(() => {});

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

  const handleResetDefault = async () => {
    await clearCustomFocusAudio().catch(() => {});
    if (customObjectUrlRef.current) {
      URL.revokeObjectURL(customObjectUrlRef.current);
      customObjectUrlRef.current = null;
    }
    setAudioSrc(DEFAULT_AUDIO_SRC);
    setTrackName(DEFAULT_TRACK_NAME);
    setIsCustomTrack(false);
    setTimeout(() => {
      const el = audioRef.current;
      if (el) {
        el.pause();
        el.load();
        setIsPlaying(false);
      }
    }, 40);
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
        title="Tải nhạc nền MP3 của riêng bạn (tự động lưu trên trình duyệt)"
        aria-label="Tải nhạc nền MP3 của riêng bạn"
        className="p-2 rounded-full bg-white/90 dark:bg-slate-900/90 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 shadow-lg hover:text-teal-600 cursor-pointer"
      >
        <Upload className="w-3.5 h-3.5" />
      </button>
      {isCustomTrack && (
        <button
          type="button"
          onClick={handleResetDefault}
          title="Quay lại nhạc mặc định (Ánh Đèn Khuya)"
          aria-label="Quay lại nhạc mặc định"
          className="p-2 rounded-full bg-white/90 dark:bg-slate-900/90 text-slate-500 dark:text-slate-300 border border-slate-200 dark:border-slate-700 shadow-lg hover:text-amber-500 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  );
};
