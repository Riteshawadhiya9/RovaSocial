import { isMediaUsedByDraft } from '../drafts/draftStore.js';

const DB_NAME = 'rovasocial-local-media';
const STORE_NAME = 'assets';
const DB_VERSION = 1;
const CHANGE_EVENT = 'rovasocial:media-changed';

export const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
export const MAX_VIDEO_BYTES = 50 * 1024 * 1024;
const IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif']);
const VIDEO_TYPES = new Set(['video/mp4', 'video/webm']);

export function validateMediaFile(file) {
  if (!file) return 'Choose an image or video file first.';
  const isImage = IMAGE_TYPES.has(file.type);
  const isVideo = VIDEO_TYPES.has(file.type);
  if (!isImage && !isVideo) return 'Choose a JPG, PNG, WebP, GIF, MP4, or WebM file.';
  const maxBytes = isImage ? MAX_IMAGE_BYTES : MAX_VIDEO_BYTES;
  if (file.size > maxBytes) return `${isImage ? 'Images' : 'Videos'} must be ${isImage ? '10 MB' : '50 MB'} or smaller.`;
  if (file.size === 0) return 'This file is empty. Choose another file.';
  return '';
}

function makeId() {
  return globalThis.crypto?.randomUUID?.() ?? `media-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function openDatabase() {
  if (typeof indexedDB === 'undefined') return Promise.reject(new Error('This browser does not support local media storage.'));
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const database = request.result;
      if (!database.objectStoreNames.contains(STORE_NAME)) database.createObjectStore(STORE_NAME, { keyPath: 'id' });
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('Could not open local media storage.'));
    request.onblocked = () => reject(new Error('Local media storage is busy in another tab. Close older RovaSocial tabs and try again.'));
  });
}

function transact(mode, operation) {
  return openDatabase().then((database) => new Promise((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, mode);
    const store = transaction.objectStore(STORE_NAME);
    let result;
    try {
      result = operation(store);
    } catch (error) {
      database.close();
      reject(error);
      return;
    }
    transaction.oncomplete = () => { database.close(); resolve(result?.result); };
    transaction.onerror = () => { database.close(); reject(transaction.error ?? new Error('Local media storage failed.')); };
    transaction.onabort = () => { database.close(); reject(transaction.error ?? new Error('Local media storage was interrupted.')); };
  }));
}

export async function saveLocalMedia(file) {
  const error = validateMediaFile(file);
  if (error) throw new Error(error);
  const record = {
    id: makeId(),
    name: file.name || 'Local media',
    type: file.type,
    size: file.size,
    createdAt: new Date().toISOString(),
    blob: file,
  };
  await transact('readwrite', (store) => store.add(record));
  dispatchMediaChange();
  return toMetadata(record);
}

function toMetadata(record) {
  return { id: record.id, name: record.name, type: record.type, size: record.size, createdAt: record.createdAt };
}

export async function listLocalMedia() {
  const records = await transact('readonly', (store) => store.getAll());
  return (Array.isArray(records) ? records : []).filter((item) => item && typeof item.id === 'string' && item.blob instanceof Blob).map((item) => ({ ...toMetadata(item), blob: item.blob }));
}

export async function getLocalMedia(id) {
  const record = await transact('readonly', (store) => store.get(id));
  return record && record.blob instanceof Blob ? { ...toMetadata(record), blob: record.blob } : null;
}

export async function deleteLocalMedia(id) {
  if (isMediaUsedByDraft(id)) throw new Error('This file is attached to a saved draft. Remove it from that draft first.');
  await transact('readwrite', (store) => store.delete(id));
  dispatchMediaChange();
}

export function formatFileSize(bytes = 0) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function dispatchMediaChange() {
  if (typeof window !== 'undefined') window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function subscribeToMedia(listener) {
  if (typeof window === 'undefined') return () => {};
  window.addEventListener(CHANGE_EVENT, listener);
  return () => window.removeEventListener(CHANGE_EVENT, listener);
}
