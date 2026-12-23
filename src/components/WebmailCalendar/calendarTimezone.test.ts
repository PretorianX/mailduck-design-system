import {
  formatEventTime,
  formatGutterHourInZone,
  formatTimeZoneBadge,
  getEventParts,
  getZonedDateParts,
  hasExplicitOffset,
  isSameDateInZone,
  resolveAdditionalTimeZones,
} from './calendarTimezone';

describe('calendarTimezone', () => {
  it('reads local parts when timeZone is omitted', () => {
    const date = new Date(2026, 10, 24, 9, 15, 0);
    expect(getZonedDateParts(date)).toEqual({
      year: 2026,
      month: 10,
      day: 24,
      hour: 9,
      minute: 15,
      weekday: 2,
    });
  });

  it('falls back to local parts when timeZone is invalid', () => {
    const date = new Date(2026, 10, 24, 9, 15, 0);
    expect(getZonedDateParts(date, 'Not/AZone')).toEqual(getZonedDateParts(date));
  });

  it('converts a UTC instant into Asia/Kolkata', () => {
    const date = new Date('2026-11-24T09:00:00Z');
    expect(getZonedDateParts(date, 'Asia/Kolkata')).toMatchObject({
      year: 2026,
      month: 10,
      day: 24,
      hour: 14,
      minute: 30,
    });
  });

  it('detects explicit offsets', () => {
    expect(hasExplicitOffset('2026-11-24T09:00:00Z')).toBe(true);
    expect(hasExplicitOffset('2026-11-24T09:00:00+02:00')).toBe(true);
    expect(hasExplicitOffset('2026-11-24T09:00:00+0200')).toBe(true);
    expect(hasExplicitOffset('2026-11-24T09:00:00')).toBe(false);
    expect(hasExplicitOffset('2026-11-24')).toBe(false);
  });

  it('keeps floating ISO as wall-clock time', () => {
    expect(getEventParts('2026-11-24T09:00:00', 'America/New_York')).toEqual({
      year: 2026,
      month: 10,
      day: 24,
      hour: 9,
      minute: 0,
      weekday: 2,
    });
    expect(getEventParts('2026-11-24')).toMatchObject({
      year: 2026,
      month: 10,
      day: 24,
      hour: 0,
      minute: 0,
    });
  });

  it('converts offset ISO into the target zone', () => {
    expect(getEventParts('2026-11-24T09:00:00Z', 'Asia/Kolkata')).toMatchObject({
      hour: 14,
      minute: 30,
    });
  });

  it('compares calendar dates in a zone', () => {
    const morning = new Date('2026-11-24T01:00:00Z');
    const evening = new Date('2026-11-24T22:00:00Z');
    expect(isSameDateInZone(morning, evening, 'UTC')).toBe(true);
    expect(isSameDateInZone(morning, new Date('2026-11-25T01:00:00Z'), 'UTC')).toBe(false);
  });

  it('formats whole-hour and half-hour gutter labels', () => {
    const day = new Date(Date.UTC(2026, 10, 24, 12, 0, 0));
    expect(formatGutterHourInZone(day, 9, 'UTC', 'UTC')).toBe('9 AM');
    expect(formatGutterHourInZone(day, 0, 'UTC', 'UTC')).toBe('12 AM');
    expect(formatGutterHourInZone(day, 12, 'UTC', 'UTC')).toBe('12 PM');
    expect(formatGutterHourInZone(day, 9, 'Asia/Kolkata', 'UTC')).toBe('2:30 PM');
  });

  it('uses the local calendar date of a grid day for gutter conversion', () => {
    const gridDay = new Date(2026, 10, 1);
    expect(formatGutterHourInZone(gridDay, 12, 'UTC', 'America/New_York')).toBe('5 PM');
  });

  it('formats a compact timezone badge', () => {
    const winter = new Date('2026-01-15T12:00:00Z');
    expect(formatTimeZoneBadge('UTC', winter)).toMatch(/UTC|GMT/);
    expect(formatTimeZoneBadge('America/New_York', winter)).toMatch(/EST|GMT-5/);
    expect(formatTimeZoneBadge('Asia/Kolkata', winter)).toMatch(/IST|GMT\+5:30/);
  });

  it('formats event times in 12-hour clock', () => {
    expect(formatEventTime('2026-11-24T09:00:00')).toBe('9:00 AM');
    expect(formatEventTime('2026-11-24T00:30:00')).toBe('12:30 AM');
    expect(formatEventTime('2026-11-24T12:00:00')).toBe('12:00 PM');
  });

  it('deduplicates additional time zones and drops the primary zone', () => {
    expect(
      resolveAdditionalTimeZones(
        ['UTC', 'Asia/Kolkata', 'UTC', '', 'Nope/Zone', 'America/New_York'],
        'UTC',
      ),
    ).toEqual(['Asia/Kolkata', 'America/New_York']);
  });

  it('deduplicates the runtime zone when the primary zone is omitted', () => {
    const runtime = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const other = runtime === 'Asia/Kolkata' ? 'Europe/London' : 'Asia/Kolkata';
    expect(resolveAdditionalTimeZones([runtime, other, runtime])).toEqual([other]);
  });
});
