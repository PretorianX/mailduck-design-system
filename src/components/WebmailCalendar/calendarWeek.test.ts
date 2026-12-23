import {
  addDays,
  dayIndexInWeek,
  eventEndHourOffset,
  formatWeekLabel,
  hourOffset,
  sameLocalDay,
} from './calendarWeek';

describe('calendarWeek helpers', () => {
  const weekStart = new Date(2026, 10, 23); // Mon Nov 23 2026, local

  it('formats a same-month week label', () => {
    expect(formatWeekLabel(weekStart)).toBe('Nov 23 – 29, 2026');
  });

  it('formats a week label that spans two months', () => {
    expect(formatWeekLabel(new Date(2026, 10, 30))).toBe('Nov 30 – Dec 6, 2026');
  });

  it('formats a week label that spans two years', () => {
    expect(formatWeekLabel(new Date(2026, 11, 28))).toBe('Dec 28, 2026 – Jan 3, 2027');
  });

  it('adds days without mutating the input', () => {
    const next = addDays(weekStart, 7);
    expect(next.getDate()).toBe(30);
    expect(weekStart.getDate()).toBe(23);
  });

  it('returns the day index inside the week or -1 when outside', () => {
    expect(dayIndexInWeek('2026-11-23T09:00:00', weekStart)).toBe(0);
    expect(dayIndexInWeek('2026-11-29T09:00:00', weekStart)).toBe(6);
    expect(dayIndexInWeek('2026-11-30T09:00:00', weekStart)).toBe(-1);
    expect(dayIndexInWeek('2026-11-22T23:00:00', weekStart)).toBe(-1);
  });

  it('converts an ISO time into fractional hours', () => {
    expect(hourOffset('2026-11-24T09:30:00')).toBe(9.5);
  });

  it('keeps a grid week start on its local calendar date in America/New_York', () => {
    expect(dayIndexInWeek('2026-11-23T10:00:00', weekStart, 'America/New_York')).toBe(0);
    expect(dayIndexInWeek('2026-11-24T10:00:00', weekStart, 'America/New_York')).toBe(1);
    expect(sameLocalDay('2026-11-23T10:00:00', weekStart, 'America/New_York')).toBe(true);
    expect(sameLocalDay('2026-11-24T10:00:00', weekStart, 'America/New_York')).toBe(false);
  });

  it('places an offset timestamp on the zoned calendar day of a local grid week', () => {
    expect(dayIndexInWeek('2026-11-23T15:00:00Z', weekStart, 'America/New_York')).toBe(0);
    expect(sameLocalDay('2026-11-23T15:00:00Z', weekStart, 'America/New_York')).toBe(true);
  });

  it('clamps a midnight ending to the end of the start day', () => {
    expect(eventEndHourOffset('2026-11-23T22:00:00', '2026-11-24T00:00:00')).toBe(24);
    expect(eventEndHourOffset('2026-11-23T22:00:00Z', '2026-11-24T00:00:00Z', 'UTC')).toBe(24);
    expect(eventEndHourOffset('2026-11-23T22:00:00', '2026-11-23T23:00:00')).toBe(23);
  });
});
