const STORAGE_KEY = 'rovasocial-drafts-v1';
const CHANGE_EVENT = 'rovasocial:drafts-changed';
const PLATFORM_IDS = new Set(['instagram', 'facebook', 'x', 'youtube', 'whatsapp']);
const TIMEZONE = 'Asia/Kolkata';

function makeId() {
  return globalThis.crypto?.randomUUID?.() ?? `draft-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function normalizeDraft(value) {
  if (!value || typeof value !== 'object' || typeof value.id !== 'string') return null;
  const text = typeof value.text === 'string' ? value.text : '';
  const platformIds = Array.isArray(value.platformIds) ? [...new Set(value.platformIds.filter((id) => PLATFORM_IDS.has(id)))] : [];
  const mediaIds = Array.isArray(value.mediaIds) ? [...new Set(value.mediaIds.filter((id) => typeof id === 'string'))] : [];
  const now = new Date().toISOString();
  const validDate = (date, fallback) => typeof date === 'string' && Number.isFinite(Date.parse(date)) ? new Date(date).toISOString() : fallback;
  const createdAt = validDate(value.createdAt, now);
  const updatedAt = validDate(value.updatedAt, createdAt);
  const scheduledAtUtc = typeof value.scheduledAtUtc === 'string' && Number.isFinite(Date.parse(value.scheduledAtUtc)) ? new Date(value.scheduledAtUtc).toISOString() : null;
  const scheduled = value.status === 'scheduled' && value.scheduledTimezone === TIMEZONE && scheduledAtUtc;
  return { id: value.id, text, platformIds, mediaIds, createdAt, updatedAt, status: scheduled ? 'scheduled' : 'draft', scheduledAtUtc: scheduled ? scheduledAtUtc : null, scheduledTimezone: scheduled ? TIMEZONE : null };
}

export function getDrafts() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return [];
    const parsed = JSON.parse(saved);
    if (!Array.isArray(parsed)) return [];
    return parsed.map(normalizeDraft).filter(Boolean).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  } catch {
    return [];
  }
}

export function getDraft(id) {
  return getDrafts().find((draft) => draft.id === id) ?? null;
}

function writeDrafts(drafts) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(drafts));
  if (typeof window !== 'undefined') window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function saveDraft({ id, text, platformIds, mediaIds, status = 'draft', scheduledAtUtc = null }) {
  const current = getDrafts();
  const now = new Date().toISOString();
  const previous = id ? current.find((draft) => draft.id === id) : null;
  if (id && !previous) throw new Error('This draft is no longer in browser storage. Return to Content and open it again.');
  const draft = normalizeDraft({
    id: previous?.id ?? makeId(),
    text,
    platformIds,
    mediaIds,
    status,
    scheduledAtUtc,
    scheduledTimezone: status === 'scheduled' ? TIMEZONE : null,
    createdAt: previous?.createdAt ?? now,
    updatedAt: now,
  });
  if (!draft) throw new Error('The draft could not be prepared. Please try again.');
  writeDrafts([draft, ...current.filter((item) => item.id !== draft.id)]);
  return draft;
}

export function cancelSchedule(id) {
  const previous = getDraft(id);
  if (!previous || previous.status !== 'scheduled') return false;
  saveDraft({ ...previous, status: 'draft', scheduledAtUtc: null });
  return true;
}

export function deleteDraft(id) {
  const current = getDrafts();
  const next = current.filter((draft) => draft.id !== id);
  if (next.length === current.length) return false;
  writeDrafts(next);
  return true;
}

export function isMediaUsedByDraft(mediaId) {
  return getDrafts().some((draft) => draft.mediaIds.includes(mediaId));
}

export function subscribeToDrafts(listener) {
  if (typeof window === 'undefined') return () => {};
  window.addEventListener(CHANGE_EVENT, listener);
  window.addEventListener('storage', listener);
  return () => {
    window.removeEventListener(CHANGE_EVENT, listener);
    window.removeEventListener('storage', listener);
  };
}
