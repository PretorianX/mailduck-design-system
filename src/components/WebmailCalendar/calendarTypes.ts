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

export type FreeBusyStatus = 'free' | 'busy' | 'tentative' | 'unknown';

export interface FreeBusySegment {
  start: string;
  end: string;
  status: FreeBusyStatus;
}

export interface AttendeeRef {
  id: string;
  email: string;
  displayName?: string;
  /** Snapshot status for the event window; used in attendee rows. */
  freeBusy?: FreeBusyStatus;
}
