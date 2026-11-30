import type { CalendarEventRef } from './calendarTypes';

type EventSpan = Pick<CalendarEventRef, 'start' | 'end' | 'allDay'>;

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const pad = (value: number) => String(value).padStart(2, '0');

function formatTime(date: Date): string {
  return `${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function formatDay(date: Date): string {
  return `${WEEKDAYS[date.getDay()]}, ${MONTHS[date.getMonth()]} ${date.getDate()}`;
}

function formatFullDay(date: Date): string {
  return `${formatDay(date)}, ${date.getFullYear()}`;
}

function sameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

/** Day label like "Mon, Nov 23". */
export function formatDayHeading(iso: string): string {
  return formatDay(new Date(iso));
}

/** Time label for a list row: "09:00 – 10:30" or "All day". */
export function formatTimeRange({ start, end, allDay }: EventSpan): string {
  if (allDay) return 'All day';
  return `${formatTime(new Date(start))} – ${formatTime(new Date(end))}`;
}

/** Full "when" line for event details. */
export function formatEventWhen({ start, end, allDay }: EventSpan): string {
  const startDate = new Date(start);
  const endDate = new Date(end);
  if (sameDay(startDate, endDate)) {
    const time = allDay ? 'All day' : formatTimeRange({ start, end });
    return `${formatFullDay(startDate)} · ${time}`;
  }
  if (allDay) return `${formatFullDay(startDate)} – ${formatFullDay(endDate)}`;
  return `${formatFullDay(startDate)}, ${formatTime(startDate)} – ${formatFullDay(endDate)}, ${formatTime(endDate)}`;
}
