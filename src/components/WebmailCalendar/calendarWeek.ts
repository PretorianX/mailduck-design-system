const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export const DAYS_IN_WEEK = 7;

export function addDays(date: Date, days: number): Date {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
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
  return `${startMonth} ${weekStart.getDate()} – ${end.getDate()}, ${end.getFullYear()}`;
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
