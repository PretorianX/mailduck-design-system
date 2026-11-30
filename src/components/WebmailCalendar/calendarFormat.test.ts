import { formatDayHeading, formatEventWhen, formatTimeRange } from './calendarFormat';

describe('calendarFormat', () => {
  it('formats a day heading', () => {
    expect(formatDayHeading('2026-11-23T10:00:00')).toBe('Mon, Nov 23');
  });

  it('formats a timed range on one day', () => {
    expect(formatTimeRange({ start: '2026-11-23T09:05:00', end: '2026-11-23T14:30:00' })).toBe(
      '09:05 – 14:30',
    );
  });

  it('labels all-day events', () => {
    expect(
      formatTimeRange({ start: '2026-11-23T00:00:00', end: '2026-11-24T00:00:00', allDay: true }),
    ).toBe('All day');
  });

  it('formats a full "when" line for a timed event', () => {
    expect(formatEventWhen({ start: '2026-11-23T10:00:00', end: '2026-11-23T11:00:00' })).toBe(
      'Mon, Nov 23, 2026 · 10:00 – 11:00',
    );
  });

  it('formats a full "when" line for an all-day event', () => {
    expect(
      formatEventWhen({ start: '2026-11-23T00:00:00', end: '2026-11-23T23:59:00', allDay: true }),
    ).toBe('Mon, Nov 23, 2026 · All day');
  });

  it('formats a "when" line spanning days', () => {
    expect(formatEventWhen({ start: '2026-11-23T22:00:00', end: '2026-11-24T02:00:00' })).toBe(
      'Mon, Nov 23, 2026, 22:00 – Tue, Nov 24, 2026, 02:00',
    );
  });
});
