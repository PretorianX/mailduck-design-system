import styled from 'styled-components';
import { adaptiveColor } from '../../theme/helpers';
import { isGridDayToday } from './calendarNow';
import { buildMonthGridDays, sameLocalDay } from './calendarWeek';
import { eventFill, todayHeadingBackground } from './calendarGridShared';
import type { WeekGridEvent } from './WeekGrid';

export interface MonthGridProps {
  anchorDate: Date;
  events: WeekGridEvent[];
  onSelectEvent?: (id: string) => void;
  timeZone?: string;
}

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const MAX_EVENTS_PER_CELL = 3;

const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  width: 100%;
  font-family: ${({ theme }) => theme.typography.fontFamily.sans};
  color: ${({ theme }) => theme.colors.text.primary};
  border-top: 1px solid ${({ theme }) => theme.colors.border};
`;

const WeekdayHeader = styled.div`
  padding: ${({ theme }) => `${theme.spacing.xs} ${theme.spacing.sm}`};
  background: ${({ theme }) => theme.colors.surface};
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
  border-right: 1px solid ${({ theme }) => theme.colors.border};
  font-size: ${({ theme }) => theme.typography.fontSize.xs};
  font-weight: ${({ theme }) => theme.typography.fontWeight.semibold};
  color: ${({ theme }) => theme.colors.text.secondary};
  text-align: center;

  &:nth-child(7n) {
    border-right: 0;
  }
`;

const DayCell = styled.div<{ $muted: boolean; $today: boolean }>`
  min-height: 92px;
  padding: ${({ theme }) => theme.spacing.xs};
  background: ${({ theme, $muted, $today }) => {
    if ($today) return todayHeadingBackground(theme);
    return $muted ? theme.colors.background : theme.colors.surface;
  }};
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
  border-right: 1px solid ${({ theme }) => theme.colors.border};
  display: flex;
  flex-direction: column;
  gap: 3px;
  min-width: 0;

  &:nth-child(7n) {
    border-right: 0;
  }
`;

const DayNumber = styled.span<{ $muted: boolean; $today: boolean }>`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  align-self: flex-start;
  box-sizing: border-box;
  min-width: ${({ $today }) => ($today ? '22px' : 'auto')};
  height: ${({ $today }) => ($today ? '22px' : 'auto')};
  padding: ${({ $today }) => ($today ? '0 4px' : '0')};
  border-radius: ${({ theme, $today }) => ($today ? theme.borderRadius.full : '0')};
  font-size: ${({ theme }) => theme.typography.fontSize.xs};
  font-weight: ${({ theme }) => theme.typography.fontWeight.semibold};
  line-height: 1;
  color: ${({ theme, $muted, $today }) => {
    if ($today) return theme.colors.onPrimary;
    return $muted ? theme.colors.text.secondary : theme.colors.text.primary;
  }};
  background: ${({ theme, $today }) => ($today ? theme.colors.primary : 'transparent')};
  margin-bottom: 2px;
`;

const EventPill = styled.button<{ $color: string }>`
  appearance: none;
  display: block;
  width: 100%;
  border: 0;
  border-left: 3px solid ${({ $color }) => $color};
  border-radius: ${({ theme }) => theme.borderRadius.sm};
  background: ${({ theme, $color }) => eventFill(theme, $color)};
  color: ${({ theme }) => theme.colors.text.primary};
  padding: 2px 6px;
  font: inherit;
  font-size: ${({ theme }) => theme.typography.fontSize.xs};
  text-align: left;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  cursor: pointer;

  &:hover {
    background: ${({ theme, $color }) =>
      adaptiveColor(
        theme,
        `color-mix(in srgb, ${$color} 24%, ${theme.colors.surface})`,
        `color-mix(in srgb, ${$color} 36%, ${theme.colors.surface})`,
      )};
  }

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.colors.primary};
    outline-offset: 1px;
  }
`;

const MoreLabel = styled.span`
  font-size: ${({ theme }) => theme.typography.fontSize.xs};
  color: ${({ theme }) => theme.colors.text.secondary};
  padding: 0 4px;
`;

export function MonthGrid({ anchorDate, events, onSelectEvent, timeZone }: MonthGridProps) {
  const now = new Date();
  const days = buildMonthGridDays(anchorDate);
  const currentMonth = anchorDate.getMonth();

  return (
    <Grid role="grid" aria-label="Month view">
      {WEEKDAYS.map((day) => (
        <WeekdayHeader key={day} role="columnheader">
          {day}
        </WeekdayHeader>
      ))}
      {days.map((day) => {
        const isOutside = day.getMonth() !== currentMonth;
        const isToday = isGridDayToday(day, now, timeZone);
        const dayEvents = events.filter((event) => sameLocalDay(event.start, day, timeZone));
        const visible = dayEvents.slice(0, MAX_EVENTS_PER_CELL);
        const overflow = dayEvents.length - visible.length;

        return (
          <DayCell
            key={day.toISOString()}
            role="gridcell"
            $muted={isOutside}
            $today={isToday}
            aria-current={isToday ? 'date' : undefined}
          >
            <DayNumber $muted={isOutside} $today={isToday}>
              {day.getDate()}
            </DayNumber>
            {visible.map((event) => (
              <EventPill
                key={event.id}
                type="button"
                $color={event.color}
                onClick={() => onSelectEvent?.(event.id)}
              >
                {event.title}
              </EventPill>
            ))}
            {overflow > 0 ? <MoreLabel>+{overflow} more</MoreLabel> : null}
          </DayCell>
        );
      })}
    </Grid>
  );
}
