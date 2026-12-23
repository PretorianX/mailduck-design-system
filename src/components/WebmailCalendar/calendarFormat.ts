import type { CalendarEventRef } from './calendarTypes';
import { getEventParts } from './calendarTimezone';

type EventSpan = Pick<CalendarEventRef, 'start' | 'end' | 'allDay'>;

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const pad = (value: number) => String(value).padStart(2, '0');

function formatTime(iso: string, timeZone?: string): string {
  const parts = getEventParts(iso, timeZone);
  return `${pad(parts.hour)}:${pad(parts.minute)}`;
}

function formatDayFromParts(parts: { weekday: number; month: number; day: number }): string {
  return `${WEEKDAYS[parts.weekday]}, ${MONTHS[parts.month]} ${parts.day}`;
}

function formatFullDayFromParts(parts: {
  weekday: number;
  month: number;
  day: number;
  year: number;
}): string {
  return `${formatDayFromParts(parts)}, ${parts.year}`;
}

function sameDayParts(
  a: { year: number; month: number; day: number },
  b: { year: number; month: number; day: number },
): boolean {
  return a.year === b.year && a.month === b.month && a.day === b.day;
}

/** Day label like "Mon, Nov 23". */
export function formatDayHeading(iso: string, timeZone?: string): string {
  return formatDayFromParts(getEventParts(iso, timeZone));
}

/** Time label for a list row: "09:00 – 10:30" or "All day". */
export function formatTimeRange({ start, end, allDay }: EventSpan, timeZone?: string): string {
  if (allDay) return 'All day';
  return `${formatTime(start, timeZone)} – ${formatTime(end, timeZone)}`;
}

/** Full "when" line for event details. */
export function formatEventWhen(
  { start, end, allDay }: EventSpan,
  timeZone?: string,
): string {
  const startParts = getEventParts(start, timeZone);
  const endParts = getEventParts(end, timeZone);
  if (sameDayParts(startParts, endParts)) {
    const time = allDay ? 'All day' : formatTimeRange({ start, end }, timeZone);
    return `${formatFullDayFromParts(startParts)} · ${time}`;
  }
  if (allDay) return `${formatFullDayFromParts(startParts)} – ${formatFullDayFromParts(endParts)}`;
  return `${formatFullDayFromParts(startParts)}, ${formatTime(start, timeZone)} – ${formatFullDayFromParts(endParts)}, ${formatTime(end, timeZone)}`;
}

export function formatDateHeading(date: Date): string {
  return formatDayFromParts({
    weekday: date.getDay(),
    month: date.getMonth(),
    day: date.getDate(),
  });
}
