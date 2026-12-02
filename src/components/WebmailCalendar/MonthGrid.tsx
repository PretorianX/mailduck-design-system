import styled from 'styled-components';
import { buildMonthGridDays, sameLocalDay } from './calendarWeek';
import type { WeekGridEvent } from './WeekGrid';

export interface MonthGridProps {
  anchorDate: Date;
  events: WeekGridEvent[];
  onSelectEvent?: (id: string) => void;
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

const DayCell = styled.div<{ $muted: boolean }>`
  min-height: 92px;
  padding: ${({ theme }) => theme.spacing.xs};
  background: ${({ theme, $muted }) =>
    $muted ? theme.colors.background : theme.colors.surface};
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

const DayNumber = styled.span<{ $muted: boolean }>`
  font-size: ${({ theme }) => theme.typography.fontSize.xs};
  font-weight: ${({ theme }) => theme.typography.fontWeight.semibold};
  color: ${({ theme, $muted }) =>
    $muted ? theme.colors.text.secondary : theme.colors.text.primary};
  margin-bottom: 2px;
`;

const EventPill = styled.button<{ $color: string }>`
  appearance: none;
  display: block;
  width: 100%;
  border: 0;
  border-left: 3px solid ${({ $color }) => $color};
  border-radius: ${({ theme }) => theme.borderRadius.sm};
  background: ${({ $color }) => `color-mix(in srgb, ${$color} 16%, transparent)`};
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
    background: ${({ $color }) => `color-mix(in srgb, ${$color} 24%, transparent)`};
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

export function MonthGrid({ anchorDate, events, onSelectEvent }: MonthGridProps) {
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
        const dayEvents = events.filter((event) => sameLocalDay(event.start, day));
        const visible = dayEvents.slice(0, MAX_EVENTS_PER_CELL);
        const overflow = dayEvents.length - visible.length;

        return (
          <DayCell key={day.toISOString()} role="gridcell" $muted={isOutside}>
            <DayNumber $muted={isOutside}>{day.getDate()}</DayNumber>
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
