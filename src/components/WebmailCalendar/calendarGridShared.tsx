import styled from 'styled-components';
import { adaptiveColor } from '../../theme/helpers';
import {
  DEFAULT_WORKING_HOURS,
  type CalendarWorkingHours,
} from './calendarTypes';
import { GRID_END_HOUR, GRID_START_HOUR, HOUR_ROW_HEIGHT } from './calendarNow';
import {
  formatGutterHourInZone,
  formatTimeZoneBadge,
  getZonedDateParts,
  resolveAdditionalTimeZones,
} from './calendarTimezone';

export const GUTTER_WIDTH = 56;
export const GRID_HEIGHT = (GRID_END_HOUR - GRID_START_HOUR) * HOUR_ROW_HEIGHT;

export const HOURS = Array.from(
  { length: GRID_END_HOUR - GRID_START_HOUR },
  (_, i) => GRID_START_HOUR + i,
);

export function todayHeadingBackground(theme: {
  mode: string;
  colors: { primaryLight: string; primary: string; surface: string };
}): string {
  return adaptiveColor(
    theme,
    theme.colors.primaryLight,
    `color-mix(in srgb, ${theme.colors.primary} 14%, ${theme.colors.surface})`,
  );
}

export function todayColumnBackground(theme: {
  mode: string;
  colors: { primaryLight: string; primary: string };
}): string {
  return adaptiveColor(
    theme,
    theme.colors.primaryLight,
    `color-mix(in srgb, ${theme.colors.primary} 10%, transparent)`,
  );
}

export function eventFill(theme: { mode: string; colors: { surface: string } }, color: string): string {
  return adaptiveColor(
    theme,
    `color-mix(in srgb, ${color} 16%, ${theme.colors.surface})`,
    `color-mix(in srgb, ${color} 26%, ${theme.colors.surface})`,
  );
}

export function gutterColumns(additionalCount: number): string {
  return `repeat(${additionalCount + 1}, ${GUTTER_WIDTH}px)`;
}

export function formatPrimaryHour(hour: number): string {
  const suffix = hour >= 12 ? 'PM' : 'AM';
  const display = hour % 12 === 0 ? 12 : hour % 12;
  return `${display} ${suffix}`;
}

export const TimeGutter = styled.div`
  position: relative;
  height: ${GRID_HEIGHT}px;
`;

export const HourLabel = styled.span`
  position: absolute;
  right: ${({ theme }) => theme.spacing.sm};
  transform: translateY(-50%);
  font-size: ${({ theme }) => theme.typography.fontSize.xs};
  color: ${({ theme }) => theme.colors.text.secondary};
`;

export const TimeZoneHeader = styled.div`
  position: sticky;
  top: 0;
  z-index: 2;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  padding: ${({ theme }) => `${theme.spacing.xs} 2px`};
  background: ${({ theme }) => theme.colors.surface};
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
  border-left: 1px solid ${({ theme }) => theme.colors.border};
  font-size: ${({ theme }) => theme.typography.fontSize.xs};
  color: ${({ theme }) => theme.colors.text.secondary};
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

const NonWorkingBand = styled.div<{ $top: number; $height: number }>`
  position: absolute;
  left: 0;
  right: 0;
  top: ${({ $top }) => $top}px;
  height: ${({ $height }) => $height}px;
  z-index: 0;
  pointer-events: none;
  background: ${({ theme }) =>
    adaptiveColor(theme, 'rgba(43, 47, 52, 0.045)', 'rgba(0, 0, 0, 0.28)')};
`;

export function NonWorkingHours({
  day,
  workingHours = DEFAULT_WORKING_HOURS,
  timeZone,
}: {
  day: Date;
  workingHours?: CalendarWorkingHours;
  timeZone?: string;
}) {
  if (!workingHours.enabled) return null;
  const weekday = getZonedDateParts(day, timeZone).weekday;
  if (!workingHours.days.includes(weekday)) {
    return (
      <NonWorkingBand
        data-testid="non-working-hours"
        aria-hidden="true"
        $top={0}
        $height={GRID_HEIGHT}
      />
    );
  }

  return (
    <>
      {workingHours.startHour > 0 ? (
        <NonWorkingBand
          data-testid="non-working-hours"
          aria-hidden="true"
          $top={0}
          $height={workingHours.startHour * HOUR_ROW_HEIGHT}
        />
      ) : null}
      {workingHours.endHour < 24 ? (
        <NonWorkingBand
          data-testid="non-working-hours"
          aria-hidden="true"
          $top={workingHours.endHour * HOUR_ROW_HEIGHT}
          $height={(24 - workingHours.endHour) * HOUR_ROW_HEIGHT}
        />
      ) : null}
    </>
  );
}

export function AdditionalTimeGutters({
  additionalTimeZones,
  timeZone,
  referenceDay,
}: {
  additionalTimeZones?: string[];
  timeZone?: string;
  referenceDay: Date;
}) {
  const extra = resolveAdditionalTimeZones(additionalTimeZones, timeZone);
  if (extra.length === 0) return null;
  return (
    <>
      {extra.map((tz) => (
        <TimeGutter key={tz} aria-hidden="true" data-testid={`tz-gutter-${tz}`}>
          {HOURS.map((hour) => (
            <HourLabel key={hour} style={{ top: (hour - GRID_START_HOUR) * HOUR_ROW_HEIGHT }}>
              {formatGutterHourInZone(referenceDay, hour, tz, timeZone)}
            </HourLabel>
          ))}
        </TimeGutter>
      ))}
    </>
  );
}

export function TimeZoneHeaders({
  additionalTimeZones,
  timeZone,
  referenceDay,
}: {
  additionalTimeZones?: string[];
  timeZone?: string;
  referenceDay: Date;
}) {
  const extra = resolveAdditionalTimeZones(additionalTimeZones, timeZone);
  if (extra.length === 0) return null;
  const primary = timeZone || Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
  return (
    <>
      {extra.map((tz) => (
        <TimeZoneHeader key={tz} title={tz}>
          {formatTimeZoneBadge(tz, referenceDay)}
        </TimeZoneHeader>
      ))}
      <TimeZoneHeader title={primary}>{formatTimeZoneBadge(primary, referenceDay)}</TimeZoneHeader>
    </>
  );
}

export { resolveAdditionalTimeZones };
