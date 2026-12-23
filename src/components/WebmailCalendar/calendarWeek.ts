import { getEventParts } from './calendarTimezone';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const FULL_MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export const DAYS_IN_WEEK = 7;

export function addDays(date: Date, days: number): Date {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

export function addMonths(date: Date, months: number): Date {
  const dayOfMonth = date.getDate();
  const next = new Date(date.getFullYear(), date.getMonth() + months, 1);
  const lastDayOfTarget = new Date(next.getFullYear(), next.getMonth() + 1, 0).getDate();
  next.setDate(Math.min(dayOfMonth, lastDayOfTarget));
  return next;
}

function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

/** Local Monday (00:00:00) of the week containing `date`. */
export function startOfWeekMonday(date: Date): Date {
  const d = startOfDay(date);
  const diffToMonday = (d.getDay() + 6) % 7;
  return addDays(d, -diffToMonday);
}

/** Label like "Nov 23 – 29, 2026", "Nov 30 – Dec 6, 2026" or "Dec 28, 2026 – Jan 3, 2027". */
export function formatWeekLabel(weekStart: Date): string {
  const end = addDays(weekStart, DAYS_IN_WEEK - 1);
  const startMonth = MONTHS[weekStart.getMonth()];
  const endMonth = MONTHS[end.getMonth()];
  if (weekStart.getFullYear() !== end.getFullYear()) {
    return `${startMonth} ${weekStart.getDate()}, ${weekStart.getFullYear()} – ${endMonth} ${end.getDate()}, ${end.getFullYear()}`;
  }
  if (weekStart.getMonth() !== end.getMonth()) {
    return `${startMonth} ${weekStart.getDate()} – ${endMonth} ${end.getDate()}, ${end.getFullYear()}`;
  }
  return `${startMonth} ${weekStart.getDate()} – ${end.getDate()}, ${weekStart.getFullYear()}`;
}

/** Label like "Mon, Nov 23, 2026". */
export function formatDayLabel(date: Date): string {
  return `${WEEKDAYS[date.getDay()]}, ${MONTHS[date.getMonth()]} ${date.getDate()}, ${date.getFullYear()}`;
}

/** Label like "November 2026". */
export function formatMonthLabel(date: Date): string {
  return `${FULL_MONTHS[date.getMonth()]} ${date.getFullYear()}`;
}

export function ymdKey(year: number, month: number, day: number): number {
  return Date.UTC(year, month, day);
}

export function gridDayKey(date: Date): number {
  return ymdKey(date.getFullYear(), date.getMonth(), date.getDate());
}

/** Whether an ISO string falls on the same calendar day as a local grid `date`. */
export function sameLocalDay(iso: string, date: Date, timeZone?: string): boolean {
  const event = getEventParts(iso, timeZone);
  return (
    event.year === date.getFullYear() &&
    event.month === date.getMonth() &&
    event.day === date.getDate()
  );
}

/** Returns 35 or 42 Monday-start local dates covering `anchor`'s month. */
export function buildMonthGridDays(anchor: Date): Date[] {
  const firstOfMonth = new Date(anchor.getFullYear(), anchor.getMonth(), 1);
  const lastOfMonth = new Date(anchor.getFullYear(), anchor.getMonth() + 1, 0);
  const gridStart = startOfWeekMonday(firstOfMonth);
  const gridEndWeekStart = startOfWeekMonday(lastOfMonth);
  const gridEnd = addDays(gridEndWeekStart, 6);
  const totalDays =
    Math.round((gridEnd.getTime() - gridStart.getTime()) / (24 * 60 * 60 * 1000)) + 1;
  return Array.from({ length: totalDays }, (_, idx) => addDays(gridStart, idx));
}

/** Day index (0 = week start) of an ISO date-time inside the week, or -1 when outside. */
export function dayIndexInWeek(iso: string, weekStart: Date, timeZone?: string): number {
  const event = getEventParts(iso, timeZone);
  const diffDays = Math.round(
    (ymdKey(event.year, event.month, event.day) - gridDayKey(weekStart)) / (24 * 60 * 60 * 1000),
  );
  return diffDays >= 0 && diffDays < DAYS_IN_WEEK ? diffDays : -1;
}

/** Fractional hours of an ISO date-time (09:30 → 9.5). */
export function hourOffset(iso: string, timeZone?: string): number {
  const parts = getEventParts(iso, timeZone);
  return parts.hour + parts.minute / 60;
}

/**
 * End hour for a timed block. Events that finish on a later calendar day,
 * including midnight, clamp to 24 so the block reaches the bottom of the column.
 */
export function eventEndHourOffset(startIso: string, endIso: string, timeZone?: string): number {
  const start = getEventParts(startIso, timeZone);
  const end = getEventParts(endIso, timeZone);
  const startHour = start.hour + start.minute / 60;
  const endHour = end.hour + end.minute / 60;
  const endsOnLaterDay =
    ymdKey(end.year, end.month, end.day) > ymdKey(start.year, start.month, start.day);
  if (
    endsOnLaterDay ||
    (endHour <= startHour && new Date(endIso).getTime() > new Date(startIso).getTime())
  ) {
    return 24;
  }
  return endHour;
}
