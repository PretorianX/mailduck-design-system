export interface CalendarEventRef {
  id: string;
  calendarId: string;
  title: string;
  /** Local ISO date-time without offset, e.g. "2026-11-24T09:00:00". */
  start: string;
  end: string;
  allDay?: boolean;
  location?: string;
  description?: string;
  recurring?: boolean;
}
