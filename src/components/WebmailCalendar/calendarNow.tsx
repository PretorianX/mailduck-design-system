import styled from 'styled-components';
import { adaptiveColor } from '../../theme/helpers';
import { getZonedDateParts, isSameDateInZone } from './calendarTimezone';

/** First hour row in the week and day grids. */
export const GRID_START_HOUR = 0;

/** End of the visible grid. 24:00 is the bottom edge, not its own row. */
export const GRID_END_HOUR = 24;

export const HOUR_ROW_HEIGHT = 48;

export function isSameLocalDate(left: Date, right: Date, timeZone?: string): boolean {
  return isSameDateInZone(left, right, timeZone);
}

/** True when a local grid day matches the calendar date of `now` in `timeZone`. */
export function isGridDayToday(gridDay: Date, now: Date, timeZone?: string): boolean {
  const today = getZonedDateParts(now, timeZone);
  return (
    gridDay.getFullYear() === today.year &&
    gridDay.getMonth() === today.month &&
    gridDay.getDate() === today.day
  );
}

/** Clock hour of a visible row, or null when the hour is outside 0–24. */
export function visibleHour(now: Date, timeZone?: string): number | null {
  const hour = getZonedDateParts(now, timeZone).hour;
  if (hour < GRID_START_HOUR || hour >= GRID_END_HOUR) return null;
  return hour;
}

export function hourBandTop(hour: number): number {
  return (hour - GRID_START_HOUR) * HOUR_ROW_HEIGHT;
}

/** Pixel offset of the now line, or null when `now` is outside 0:00–24:00. */
export function nowLineTop(now: Date, timeZone?: string): number | null {
  const hour = visibleHour(now, timeZone);
  if (hour === null) return null;
  const minutes = (hour - GRID_START_HOUR) * 60 + getZonedDateParts(now, timeZone).minute;
  return (minutes / 60) * HOUR_ROW_HEIGHT;
}

const HourBand = styled.li<{ $top: number }>`
  position: absolute;
  left: 0;
  right: 0;
  top: ${({ $top }) => $top}px;
  height: ${HOUR_ROW_HEIGHT}px;
  margin: 0;
  padding: 0;
  list-style: none;
  background: ${({ theme }) =>
    adaptiveColor(
      theme,
      theme.colors.accentLight,
      `color-mix(in srgb, ${theme.colors.accent} 20%, transparent)`,
    )};
  pointer-events: none;
  z-index: 0;
`;

const NowLine = styled.li<{ $top: number }>`
  position: absolute;
  left: 0;
  right: 0;
  top: ${({ $top }) => $top}px;
  height: 1px;
  margin: 0;
  padding: 0;
  list-style: none;
  background: ${({ theme }) =>
    adaptiveColor(theme, theme.colors.text.secondary, theme.colors.primary)};
  pointer-events: none;
  z-index: 2;
`;

export function CurrentHourBand({ hour }: { hour: number }) {
  return <HourBand data-testid="current-hour" $top={hourBandTop(hour)} aria-hidden="true" />;
}

export function CurrentNowLine({ top }: { top: number }) {
  return <NowLine data-testid="now-line" $top={top} aria-hidden="true" />;
}
