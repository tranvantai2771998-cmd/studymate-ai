// Lightweight IndexedDB store so each user can save their own custom
// Hero background videos/images and custom Focus Audio tracks locally in browser.

const DB_NAME = 'studymate_personal_media_v1';
const DB_VERSION = 1;
const HERO_STORE = 'hero_backgrounds';
const AUDIO_STORE = 'focus_audio';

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
