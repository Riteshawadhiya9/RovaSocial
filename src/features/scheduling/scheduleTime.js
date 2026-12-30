export const SCHEDULE_TIMEZONE = 'Asia/Kolkata';
const KOLKATA_OFFSET_MS = 330 * 60 * 1000;

export function parseKolkataSchedule(date, time) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^\d{2}:\d{2}$/.test(time)) return null;
  const [year, month, day] = date.split('-').map(Number);
  const [hour, minute] = time.split(':').map(Number);
  if (hour > 23 || minute > 59 || month < 1 || month > 12 || day < 1 || day > 31) return null;
  const utc = Date.UTC(year, month - 1, day, hour, minute) - KOLKATA_OFFSET_MS;
  const check = new Date(utc + KOLKATA_OFFSET_MS);
  if (check.getUTCFullYear() !== year || check.getUTCMonth() + 1 !== month || check.getUTCDate() !== day) return null;
  return new Date(utc).toISOString();
}

export function scheduleParts(iso) {
  if (!iso || !Number.isFinite(Date.parse(iso))) return { date: '', time: '' };
  const local = new Date(Date.parse(iso) + KOLKATA_OFFSET_MS).toISOString();
  return { date: local.slice(0, 10), time: local.slice(11, 16) };
}

export function formatSchedule(iso) {
  if (!iso || !Number.isFinite(Date.parse(iso))) return 'Invalid schedule';
  return new Intl.DateTimeFormat('en-IN', { timeZone: SCHEDULE_TIMEZONE, dateStyle: 'medium', timeStyle: 'short' }).format(new Date(iso)) + ' IST';
}
