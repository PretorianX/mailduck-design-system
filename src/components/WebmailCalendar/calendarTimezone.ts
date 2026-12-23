export interface ZonedDateParts {
  year: number;
  /** 0-indexed, matching `Date.getMonth()`. */
  month: number;
  day: number;
  hour: number;
  minute: number;
  /** 0=Sun..6=Sat, matching `Date.getDay()`. */
  weekday: number;
}

const WEEKDAY_INDEX: Record<string, number> = {
  Sun: 0,
  Mon: 1,
  Tue: 2,
  Wed: 3,
  Thu: 4,
  Fri: 5,
  Sat: 6,
};

const FLOATING_ISO =
  /^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2})(?::(\d{2})(?:\.\d+)?)?)?$/;

export function isValidTimeZone(timeZone: string): boolean {
  if (!timeZone) return false;
  try {
    Intl.DateTimeFormat('en-US', { timeZone }).format(new Date());
    return true;
  } catch {
    return false;
  }
}

function localParts(date: Date): ZonedDateParts {
  return {
    year: date.getFullYear(),
    month: date.getMonth(),
    day: date.getDate(),
    hour: date.getHours(),
    minute: date.getMinutes(),
    weekday: date.getDay(),
  };
}

function partNumber(parts: Intl.DateTimeFormatPart[], type: Intl.DateTimeFormatPartTypes): number {
  const value = parts.find((part) => part.type === type)?.value ?? '0';
  return Number(value);
}

/**
 * Calendar parts of `date` in `timeZone`.
 * `month` is 0-indexed. Falls back to local `Date` methods when `timeZone` is omitted or invalid.
 */
export function getZonedDateParts(date: Date, timeZone?: string): ZonedDateParts {
  if (!timeZone || !isValidTimeZone(timeZone)) return localParts(date);

  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone,
    weekday: 'short',
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: 'numeric',
    minute: 'numeric',
    hourCycle: 'h23',
  });
  const parts = formatter.formatToParts(date);
  const weekdayName = parts.find((part) => part.type === 'weekday')?.value ?? 'Sun';
  let hour = partNumber(parts, 'hour');
  if (hour === 24) hour = 0;

  return {
    year: partNumber(parts, 'year'),
    month: partNumber(parts, 'month') - 1,
    day: partNumber(parts, 'day'),
    hour,
    minute: partNumber(parts, 'minute'),
    weekday: WEEKDAY_INDEX[weekdayName] ?? 0,
  };
}

export function hasExplicitOffset(iso: string): boolean {
  return /(?:Z|[+-]\d{2}:?\d{2})$/i.test(iso.trim());
}

function weekdayFromYmd(year: number, month: number, day: number): number {
  return new Date(Date.UTC(year, month, day)).getUTCDay();
}

function parseFloatingIso(iso: string): ZonedDateParts | null {
  const match = FLOATING_ISO.exec(iso.trim());
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  const day = Number(match[3]);
  const hour = match[4] === undefined ? 0 : Number(match[4]);
  const minute = match[5] === undefined ? 0 : Number(match[5]);
  return {
    year,
    month,
    day,
    hour,
    minute,
    weekday: weekdayFromYmd(year, month, day),
  };
}

/**
 * Event wall-clock parts in `timeZone`.
 * Offset timestamps convert from the UTC instant. Floating ISO stays wall-clock.
 */
export function getEventParts(iso: string, timeZone?: string): ZonedDateParts {
  if (hasExplicitOffset(iso)) {
    return getZonedDateParts(new Date(iso), timeZone);
  }
  const floating = parseFloatingIso(iso);
  if (floating) return floating;
  return getZonedDateParts(new Date(iso), timeZone);
}

export function isSameDateInZone(a: Date, b: Date, timeZone?: string): boolean {
  const left = getZonedDateParts(a, timeZone);
  const right = getZonedDateParts(b, timeZone);
  return left.year === right.year && left.month === right.month && left.day === right.day;
}

function zoneOffsetMs(instant: Date, timeZone: string): number {
  const parts = getZonedDateParts(instant, timeZone);
  const asUtc = Date.UTC(parts.year, parts.month, parts.day, parts.hour, parts.minute, 0);
  return asUtc - instant.getTime();
}

/** UTC instant of a wall-clock time in `timeZone`, with a DST recompute. */
export function zonedWallTimeToUtc(
  year: number,
  month: number,
  day: number,
  hour: number,
  minute: number,
  timeZone?: string,
): Date {
  if (!timeZone || !isValidTimeZone(timeZone)) {
    return new Date(year, month, day, hour, minute, 0, 0);
  }
  const utcGuess = Date.UTC(year, month, day, hour, minute, 0);
  let instant = utcGuess - zoneOffsetMs(new Date(utcGuess), timeZone);
  instant = utcGuess - zoneOffsetMs(new Date(instant), timeZone);
  return new Date(instant);
}

function formatHourMinute(hour: number, minute: number): string {
  const suffix = hour >= 12 ? 'PM' : 'AM';
  const display = hour % 12 === 0 ? 12 : hour % 12;
  if (minute === 0) return `${display} ${suffix}`;
  return `${display}:${String(minute).padStart(2, '0')} ${suffix}`;
}

/**
 * Wall-clock label in `targetTimeZone` for `primaryHour:00` on `referenceDay`
 * in `primaryTimeZone`.
 */
export function formatGutterHourInZone(
  referenceDay: Date,
  primaryHour: number,
  targetTimeZone: string,
  primaryTimeZone?: string,
): string {
  const instant = zonedWallTimeToUtc(
    referenceDay.getFullYear(),
    referenceDay.getMonth(),
    referenceDay.getDate(),
    primaryHour,
    0,
    primaryTimeZone,
  );
  const target = getZonedDateParts(instant, targetTimeZone);
  return formatHourMinute(target.hour, target.minute);
}

export function formatTimeZoneBadge(timeZone: string, referenceDate: Date): string {
  const zone = isValidTimeZone(timeZone) ? timeZone : 'UTC';
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: zone,
    timeZoneName: 'short',
  }).formatToParts(referenceDate);
  return parts.find((part) => part.type === 'timeZoneName')?.value ?? zone;
}

/** Event time label like "10:00 AM". */
export function formatEventTime(iso: string, timeZone?: string): string {
  const parts = getEventParts(iso, timeZone);
  const minutes = String(parts.minute).padStart(2, '0');
  const suffix = parts.hour >= 12 ? 'PM' : 'AM';
  const display = parts.hour % 12 === 0 ? 12 : parts.hour % 12;
  return `${display}:${minutes} ${suffix}`;
}

export function resolveAdditionalTimeZones(
  additionalTimeZones: string[] | undefined,
  primaryTimeZone?: string,
): string[] {
  if (!additionalTimeZones?.length) return [];
  const primary = primaryTimeZone ?? Intl.DateTimeFormat().resolvedOptions().timeZone;
  const seen = new Set<string>();
  const resolved: string[] = [];
  additionalTimeZones.forEach((entry) => {
    const tz = entry.trim();
    if (!tz || !isValidTimeZone(tz) || tz === primary || seen.has(tz)) return;
    seen.add(tz);
    resolved.push(tz);
  });
  return resolved;
}
