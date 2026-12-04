// Lightweight IndexedDB store so each user can save their own custom
// Hero background videos/images and custom Focus Audio tracks locally in browser.

const DB_NAME = 'studymate_personal_media_v1';
const DB_VERSION = 1;
const HERO_STORE = 'hero_backgrounds';
const AUDIO_STORE = 'focus_audio';

export const HERO_MEDIA_ID_KEY = 'STUDYMATE_HERO_MEDIA_ID';
export const PERSONAL_MEDIA_UPDATED_EVENT = 'studymate-personal-media-updated';

export interface BuiltinHeroVideo {
  id: string;
  title: string;
  file: string;
}

export const BUILTIN_HERO_VIDEOS: BuiltinHeroVideo[] = [
  { id: 'hero_01', title: '01 · Bác sĩ & SV Y thảo luận bài', file: 'media/hero_videos/hero_01.mp4' },
  { id: 'hero_02', title: '02 · Nha sĩ đọc X-quang Răng trên Tablet', file: 'media/hero_videos/hero_02.mp4' },
  { id: 'hero_03', title: '03 · Bác sĩ Răng Hàm Mặt phòng khám', file: 'media/hero_videos/hero_03.mp4' },
  { id: 'hero_04', title: '04 · Bác sĩ phân tích phim X-quang sọ', file: 'media/hero_videos/hero_04.mp4' },
  { id: 'hero_05', title: '05 · Bác sĩ đánh giá phim CT / MRI', file: 'media/hero_videos/hero_05.mp4' },
  { id: 'hero_06', title: '06 · Tư vấn mô hình 3D lâm sàng', file: 'media/hero_videos/hero_06.mp4' },
  { id: 'hero_07', title: '07 · Sinh viên Y khoa trao đổi bệnh viện', file: 'media/hero_videos/hero_07.mp4' },
  { id: 'hero_08', title: '08 · Bác sĩ ghi chép hồ sơ bệnh án', file: 'media/hero_videos/hero_08.mp4' },
  { id: 'hero_09', title: '09 · Nghiên cứu y sinh phòng Lab', file: 'media/hero_videos/hero_09.mp4' },
  { id: 'hero_10', title: '10 · Tập trung tự học tại bàn', file: 'media/hero_videos/hero_10.mp4' },
];

export function getSelectedHeroMediaId(): string {
  const savedId = localStorage.getItem(HERO_MEDIA_ID_KEY);
  if (savedId) return savedId;
  const oldIdx = Number(localStorage.getItem('STUDYMATE_HERO_VIDEO_IDX') || '0');
  const safeIdx = Number.isFinite(oldIdx) && oldIdx >= 0 && oldIdx < BUILTIN_HERO_VIDEOS.length ? oldIdx : 0;
  return BUILTIN_HERO_VIDEOS[safeIdx].id;
}

export function setSelectedHeroMediaId(id: string): void {
  localStorage.setItem(HERO_MEDIA_ID_KEY, id);
  notifyPersonalMediaUpdated();
}

export function notifyPersonalMediaUpdated(): void {
  window.dispatchEvent(new CustomEvent(PERSONAL_MEDIA_UPDATED_EVENT));
}

export interface StoredHeroMedia {
  id: string;
  title: string;
  kind: 'video' | 'image';
  mimeType: string;
  blob: Blob;
  createdAt: number;
}

export interface StoredFocusAudio {
  id: 'default_custom_audio';
  name: string;
  mimeType: string;
  blob: Blob;
  updatedAt: number;
}

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(HERO_STORE)) {
        db.createObjectStore(HERO_STORE, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(AUDIO_STORE)) {
        db.createObjectStore(AUDIO_STORE, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function listCustomHeroMedia(): Promise<StoredHeroMedia[]> {
  try {
    const db = await openDB();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(HERO_STORE, 'readonly');
      const req = tx.objectStore(HERO_STORE).getAll();
      req.onsuccess = () => {
        const rows = (req.result as StoredHeroMedia[]) || [];
        rows.sort((a, b) => b.createdAt - a.createdAt);
        resolve(rows);
      };
      req.onerror = () => reject(req.error);
    });
  } catch {
    return [];
  }
}

export async function saveCustomHeroMedia(file: File): Promise<StoredHeroMedia> {
  const kind: 'video' | 'image' = file.type.startsWith('video/') ? 'video' : 'image';
  const cleanTitle = file.name.replace(/\.[^/.]+$/, '').replace(/[_-]+/g, ' ').trim() || 'Nền cá nhân';
  const item: StoredHeroMedia = {
    id: `custom_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    title: cleanTitle,
    kind,
    mimeType: file.type || (kind === 'video' ? 'video/mp4' : 'image/jpeg'),
    blob: file,
    createdAt: Date.now(),
  };

  const db = await openDB();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(HERO_STORE, 'readwrite');
    tx.objectStore(HERO_STORE).put(item);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
  return item;
}

export async function deleteCustomHeroMedia(id: string): Promise<void> {
  const db = await openDB();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(HERO_STORE, 'readwrite');
    tx.objectStore(HERO_STORE).delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function loadCustomFocusAudio(): Promise<StoredFocusAudio | null> {
  try {
    const db = await openDB();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(AUDIO_STORE, 'readonly');
      const req = tx.objectStore(AUDIO_STORE).get('default_custom_audio');
      req.onsuccess = () => resolve((req.result as StoredFocusAudio) || null);
      req.onerror = () => reject(req.error);
    });
  } catch {
    return null;
  }
}

export async function saveCustomFocusAudio(file: File): Promise<StoredFocusAudio> {
  const cleanName = file.name.replace(/\.[^/.]+$/, '').replace(/[_-]+/g, ' ').trim() || 'Nhạc của bạn';
  const item: StoredFocusAudio = {
    id: 'default_custom_audio',
    name: cleanName,
    mimeType: file.type || 'audio/mpeg',
    blob: file,
    updatedAt: Date.now(),
  };

  const db = await openDB();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(AUDIO_STORE, 'readwrite');
    tx.objectStore(AUDIO_STORE).put(item);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
  return item;
}

export async function clearCustomFocusAudio(): Promise<void> {
  const db = await openDB();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(AUDIO_STORE, 'readwrite');
    tx.objectStore(AUDIO_STORE).delete('default_custom_audio');
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}
