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

/** Whether an ISO string falls on the same local calendar day as `date`. */
export function sameLocalDay(iso: string, date: Date): boolean {
  const d = new Date(iso);
  return (
    d.getFullYear() === date.getFullYear() &&
    d.getMonth() === date.getMonth() &&
    d.getDate() === date.getDate()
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
export function dayIndexInWeek(iso: string, weekStart: Date): number {
  const diffMs = startOfDay(new Date(iso)).getTime() - startOfDay(weekStart).getTime();
  const index = Math.round(diffMs / (24 * 60 * 60 * 1000));
  return index >= 0 && index < DAYS_IN_WEEK ? index : -1;
}

/** Fractional local hours of an ISO date-time (09:30 → 9.5). */
export function hourOffset(iso: string): number {
  const date = new Date(iso);
  return date.getHours() + date.getMinutes() / 60;
}
