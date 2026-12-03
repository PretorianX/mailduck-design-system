import { hourBandTop, isSameLocalDate, nowLineTop, visibleHour } from './calendarNow';

describe('calendarNow', () => {
  it('places the 10:30 line inside the 10:00 row', () => {
    const now = new Date(2026, 11, 2, 10, 30, 0);

    expect(visibleHour(now)).toBe(10);
    expect(hourBandTop(10)).toBe(96);
    expect(nowLineTop(now)).toBe(120);
  });

  it('places an on-the-hour line at the start of that row', () => {
    const now = new Date(2026, 11, 2, 8, 0, 0);

    expect(visibleHour(now)).toBe(8);
    expect(nowLineTop(now)).toBe(0);
  });

  it('keeps 18:59 inside the last visible row', () => {
    const now = new Date(2026, 11, 2, 18, 59, 0);

    expect(visibleHour(now)).toBe(18);
    expect(nowLineTop(now)).toBe(((18 - 8) * 60 + 59) / 60 * 48);
  });

  it('returns null before 8:00 and from 19:00 onward', () => {
    expect(visibleHour(new Date(2026, 11, 2, 7, 59, 0))).toBeNull();
    expect(nowLineTop(new Date(2026, 11, 2, 7, 59, 0))).toBeNull();
    expect(visibleHour(new Date(2026, 11, 2, 19, 0, 0))).toBeNull();
    expect(nowLineTop(new Date(2026, 11, 2, 19, 0, 0))).toBeNull();
  });

  it('compares local calendar dates and ignores the time of day', () => {
    const morning = new Date(2026, 11, 2, 1, 0, 0);
    const evening = new Date(2026, 11, 2, 23, 15, 0);

    expect(isSameLocalDate(morning, evening)).toBe(true);
    expect(isSameLocalDate(morning, new Date(2026, 11, 3, 0, 0, 0))).toBe(false);
  });
});
