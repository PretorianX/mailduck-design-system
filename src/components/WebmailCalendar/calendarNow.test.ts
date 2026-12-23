import { hourBandTop, isGridDayToday, isSameLocalDate, nowLineTop, visibleHour } from './calendarNow';

describe('calendarNow', () => {
  it('places the 10:30 line inside the 10:00 row', () => {
    const now = new Date(2026, 11, 2, 10, 30, 0);

    expect(visibleHour(now)).toBe(10);
    expect(hourBandTop(10)).toBe(480);
    expect(nowLineTop(now)).toBe(504);
  });

  it('places an on-the-hour line at the start of that row', () => {
    const now = new Date(2026, 11, 2, 8, 0, 0);

    expect(visibleHour(now)).toBe(8);
    expect(nowLineTop(now)).toBe(384);
  });

  it('keeps 18:59 inside the 18:00 row', () => {
    const now = new Date(2026, 11, 2, 18, 59, 0);

    expect(visibleHour(now)).toBe(18);
    expect(nowLineTop(now)).toBe(((18 * 60 + 59) / 60) * 48);
  });

  it('covers the full 24-hour range including 00:30 and 23:15', () => {
    expect(visibleHour(new Date(2026, 11, 2, 0, 30, 0))).toBe(0);
    expect(nowLineTop(new Date(2026, 11, 2, 0, 30, 0))).toBe(24);
    expect(visibleHour(new Date(2026, 11, 2, 23, 15, 0))).toBe(23);
    expect(nowLineTop(new Date(2026, 11, 2, 23, 15, 0))).toBe(((23 * 60 + 15) / 60) * 48);
    expect(visibleHour(new Date(2026, 11, 2, 7, 59, 0))).toBe(7);
    expect(visibleHour(new Date(2026, 11, 2, 19, 0, 0))).toBe(19);
  });

  it('reads the hour in the given time zone', () => {
    const now = new Date('2026-12-02T10:30:00Z');
    expect(visibleHour(now, 'UTC')).toBe(10);
    expect(visibleHour(now, 'Asia/Kolkata')).toBe(16);
  });

  it('compares local calendar dates and ignores the time of day', () => {
    const morning = new Date(2026, 11, 2, 1, 0, 0);
    const evening = new Date(2026, 11, 2, 23, 15, 0);

    expect(isSameLocalDate(morning, evening)).toBe(true);
    expect(isSameLocalDate(morning, new Date(2026, 11, 3, 0, 0, 0))).toBe(false);
  });

  it('marks a local grid day as today from the zoned date of now', () => {
    const now = new Date('2026-12-02T01:00:00Z');
    expect(isGridDayToday(new Date(2026, 11, 1), now, 'America/New_York')).toBe(true);
    expect(isGridDayToday(new Date(2026, 11, 2), now, 'America/New_York')).toBe(false);
    expect(isGridDayToday(new Date(2026, 11, 2), now, 'UTC')).toBe(true);
  });
});
