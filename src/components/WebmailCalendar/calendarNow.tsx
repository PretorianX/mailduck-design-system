import styled from 'styled-components';

/** First hour row in the week and day grids. */
export const GRID_START_HOUR = 8;

/** End of the visible grid. 19:00 is the bottom edge, not its own row. */
export const GRID_END_HOUR = 19;

export const HOUR_ROW_HEIGHT = 48;

export function isSameLocalDate(left: Date, right: Date): boolean {
  return (
    left.getFullYear() === right.getFullYear() &&
    left.getMonth() === right.getMonth() &&
    left.getDate() === right.getDate()
  );
}

/** Clock hour of a visible row, or null when the hour is outside 8–19. */
export function visibleHour(now: Date): number | null {
  const hour = now.getHours();
  if (hour < GRID_START_HOUR || hour >= GRID_END_HOUR) return null;
  return hour;
}

export function hourBandTop(hour: number): number {
  return (hour - GRID_START_HOUR) * HOUR_ROW_HEIGHT;
}

/** Pixel offset of the now line, or null when `now` is outside 8:00–19:00. */
export function nowLineTop(now: Date): number | null {
  const hour = visibleHour(now);
  if (hour === null) return null;
  const minutes = (hour - GRID_START_HOUR) * 60 + now.getMinutes();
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
  background: ${({ theme }) => theme.colors.accentLight};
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
  background: ${({ theme }) => theme.colors.text.secondary};
  pointer-events: none;
  z-index: 2;
`;

export function CurrentHourBand({ hour }: { hour: number }) {
  return <HourBand data-testid="current-hour" $top={hourBandTop(hour)} aria-hidden="true" />;
}

export function CurrentNowLine({ top }: { top: number }) {
  return <NowLine data-testid="now-line" $top={top} aria-hidden="true" />;
}
