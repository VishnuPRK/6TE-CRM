// Dates are stored as local "YYYY-MM-DD" strings so they never shift with time zones.

const DAY_MS = 86400000;
const pad = (n) => String(n).padStart(2, '0');

export function toISO(date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function parseISO(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d || 1);
}

export function todayISO() {
  return toISO(new Date());
}

export function addDays(iso, days) {
  const date = parseISO(iso);
  date.setDate(date.getDate() + days);
  return toISO(date);
}

/** Whole days from `from` to `to` (positive when `to` is later). */
export function diffDays(from, to) {
  return Math.round((parseISO(to) - parseISO(from)) / DAY_MS);
}

export function isSunday(iso) {
  return parseISO(iso).getDay() === 0;
}

const fmt = (options) => new Intl.DateTimeFormat('en-GB', options);
const weekdayLong = fmt({ weekday: 'long' });
const weekdayShortFmt = fmt({ weekday: 'short' });
const monthLong = fmt({ month: 'long' });
const monthShort = fmt({ month: 'short' });

/** "Tuesday, 22 December 2026" (or without the year) */
export function formatLong(iso, { year = true } = {}) {
  const d = parseISO(iso);
  const text = `${weekdayLong.format(d)}, ${d.getDate()} ${monthLong.format(d)}`;
  return year ? `${text} ${d.getFullYear()}` : text;
}

/** "22 Dec" */
export function formatDay(iso) {
  const d = parseISO(iso);
  return `${d.getDate()} ${monthShort.format(d)}`;
}

/** "22 Dec 2026" */
export function formatDate(iso) {
  const d = parseISO(iso);
  return `${d.getDate()} ${monthShort.format(d)} ${d.getFullYear()}`;
}

/** "Wed" */
export function weekdayShort(iso) {
  return weekdayShortFmt.format(parseISO(iso));
}

/** "8 Dec – 20 Jan" */
export function formatSpan(from, to) {
  return `${formatDay(from)} – ${formatDay(to)}`;
}

/** "16 – 22 December 2026", "1 May – 22 December 2026", or a single day. */
export function formatRange(from, to) {
  const a = parseISO(from);
  const b = parseISO(to);
  const full = (d) => `${d.getDate()} ${monthLong.format(d)} ${d.getFullYear()}`;
  if (from === to) return full(b);
  if (a.getFullYear() !== b.getFullYear()) return `${full(a)} – ${full(b)}`;
  if (a.getMonth() === b.getMonth()) return `${a.getDate()} – ${full(b)}`;
  return `${a.getDate()} ${monthLong.format(a)} – ${full(b)}`;
}

// ---- Months ("YYYY-MM") ----

export function monthKey(iso) {
  return iso.slice(0, 7);
}

export function monthLabel(key) {
  const d = parseISO(`${key}-01`);
  return `${monthLong.format(d)} ${d.getFullYear()}`;
}

export function daysInMonth(key) {
  const [y, m] = key.split('-').map(Number);
  return new Date(y, m, 0).getDate();
}

export function monthBounds(key) {
  return { start: `${key}-01`, end: `${key}-${pad(daysInMonth(key))}` };
}

/** Working days in a month (Monday to Saturday). Used to split monthly salaries. */
export function workingDaysInMonth(key) {
  let count = 0;
  for (let day = 1; day <= daysInMonth(key); day += 1) {
    if (!isSunday(`${key}-${pad(day)}`)) count += 1;
  }
  return count;
}

/** The current month and the `count - 1` months before it, newest first. */
export function recentMonths(count = 6, from = todayISO()) {
  const d = parseISO(from);
  return Array.from({ length: count }, (_, i) => {
    const m = new Date(d.getFullYear(), d.getMonth() - i, 1);
    return `${m.getFullYear()}-${pad(m.getMonth() + 1)}`;
  });
}
