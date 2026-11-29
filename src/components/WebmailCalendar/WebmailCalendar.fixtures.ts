import { colors } from '../../tokens/colors';
import type { CalendarSidebarItem } from '../CalendarSidebar';
import type { CalendarEventRef } from './calendarTypes';

/** Monday of the demo week (local time): Nov 23, 2026. */
export const FIXTURE_WEEK_START = new Date(2026, 10, 23);

export const FIXTURE_CALENDARS: CalendarSidebarItem[] = [
  { id: 'home', name: 'Home', color: colors.primary, kind: 'personal', writable: true },
  { id: 'work', name: 'Work', color: colors.info, kind: 'personal', writable: true },
  { id: 'team', name: 'Design team', color: colors.success, kind: 'shared', writable: true },
  {
    id: 'holidays',
    name: 'Public holidays',
    color: colors.accentDark,
    kind: 'subscription',
    writable: false,
  },
];

export const FIXTURE_EVENTS: CalendarEventRef[] = [
  {
    id: 'e1',
    calendarId: 'work',
    title: 'Weekly planning',
    start: '2026-11-23T10:00:00',
    end: '2026-11-23T11:00:00',
    location: 'Room 4',
  },
  {
    id: 'e2',
    calendarId: 'work',
    title: 'Design review',
    start: '2026-11-24T13:00:00',
    end: '2026-11-24T14:30:00',
  },
  {
    id: 'e3',
    calendarId: 'holidays',
    title: 'Design systems webinar',
    start: '2026-11-25T09:00:00',
    end: '2026-11-25T10:00:00',
  },
  {
    id: 'e4',
    calendarId: 'home',
    title: 'Dentist appointment',
    start: '2026-11-25T14:30:00',
    end: '2026-11-25T15:30:00',
  },
  {
    id: 'e5',
    calendarId: 'work',
    title: 'Sprint demo',
    start: '2026-11-26T16:00:00',
    end: '2026-11-26T17:00:00',
  },
  {
    id: 'e6',
    calendarId: 'team',
    title: 'Team lunch',
    start: '2026-11-27T12:00:00',
    end: '2026-11-27T13:00:00',
    location: 'Harbor Cafe',
  },
  {
    id: 'e7',
    calendarId: 'home',
    title: 'Morning yoga',
    start: '2026-11-28T09:00:00',
    end: '2026-11-28T10:00:00',
  },
];
