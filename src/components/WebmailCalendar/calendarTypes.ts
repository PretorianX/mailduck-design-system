export interface AttendeeRef {
  id: string;
  email: string;
  displayName?: string;
  /** Snapshot status for the event window; used in attendee rows. */
  freeBusy?: FreeBusyStatus;
  /** Reply to the invitation. */
  reply?: 'accepted' | 'tentative' | 'declined' | 'needs-action';
}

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
  attendees?: AttendeeRef[];
  /** Address of the person who owns the meeting. */
  organizerEmail?: string;
  /** Stable iCalendar uid. The host sends this back on later saves. */
  uid?: string;
  reminder?: 'none' | '15m' | '1h' | '1d';
  recurrence?: 'none' | 'daily' | 'weekly' | 'monthly';
  rsvpStatus?: 'accepted' | 'tentative' | 'declined' | 'needs-action';
}

export type FreeBusyStatus = 'free' | 'busy' | 'tentative' | 'unknown';

export interface FreeBusySegment {
  start: string;
  end: string;
  status: FreeBusyStatus;
}
