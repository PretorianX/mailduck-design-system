import styled from 'styled-components';
import { DAYS_IN_WEEK, addDays, dayIndexInWeek, hourOffset } from './calendarWeek';
import type { CalendarEventRef } from './calendarTypes';

export interface WeekGridEvent extends CalendarEventRef {
  /** Resolved color of the owning calendar. */
  color: string;
}

export interface WeekGridProps {
  weekStart: Date;
  events: WeekGridEvent[];
  onSelectEvent?: (id: string) => void;
}

const START_HOUR = 8;
const END_HOUR = 19;
const ROW_HEIGHT = 48;
const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const HOURS = Array.from({ length: END_HOUR - START_HOUR }, (_, i) => START_HOUR + i);

const Grid = styled.div`
  display: grid;
  grid-template-columns: 56px repeat(${DAYS_IN_WEEK}, minmax(0, 1fr));
  /* Desktop week needs room; mobile uses Agenda instead of this grid. */
  min-width: 640px;
  width: 100%;
  font-family: ${({ theme }) => theme.typography.fontFamily.sans};
  color: ${({ theme }) => theme.colors.text.primary};
`;

const CornerCell = styled.div`
  position: sticky;
  top: 0;
  z-index: 2;
  background: ${({ theme }) => theme.colors.surface};
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
`;

const DayHeading = styled.div`
  position: sticky;
  top: 0;
  z-index: 2;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: ${({ theme }) => `${theme.spacing.sm} 0`};
  background: ${({ theme }) => theme.colors.surface};
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
  border-left: 1px solid ${({ theme }) => theme.colors.border};
  font-size: ${({ theme }) => theme.typography.fontSize.xs};
  color: ${({ theme }) => theme.colors.text.secondary};
`;

const DayNumber = styled.span`
  font-size: ${({ theme }) => theme.typography.fontSize.lg};
  font-weight: ${({ theme }) => theme.typography.fontWeight.semibold};
  color: ${({ theme }) => theme.colors.text.primary};
`;

const TimeGutter = styled.div`
  position: relative;
  height: ${HOURS.length * ROW_HEIGHT}px;
`;

const HourLabel = styled.span`
  position: absolute;
  right: ${({ theme }) => theme.spacing.sm};
  transform: translateY(-50%);
  font-size: ${({ theme }) => theme.typography.fontSize.xs};
  color: ${({ theme }) => theme.colors.text.secondary};
`;

const DayColumn = styled.ul`
  position: relative;
  height: ${HOURS.length * ROW_HEIGHT}px;
  margin: 0;
  padding: 0;
  list-style: none;
  border-left: 1px solid ${({ theme }) => theme.colors.border};
  background-image: repeating-linear-gradient(
    to bottom,
    transparent 0,
    transparent ${ROW_HEIGHT - 1}px,
    ${({ theme }) => theme.colors.border} ${ROW_HEIGHT - 1}px,
    ${({ theme }) => theme.colors.border} ${ROW_HEIGHT}px
  );
`;

const EventBlock = styled.li<{ $color: string; $top: number; $height: number }>`
  position: absolute;
  left: ${({ theme }) => theme.spacing['2xs']};
  right: ${({ theme }) => theme.spacing['2xs']};
  top: ${({ $top }) => $top}px;
  height: ${({ $height }) => $height}px;
  box-sizing: border-box;
  overflow: hidden;
  padding: ${({ theme }) => `${theme.spacing.xs} ${theme.spacing.sm}`};
  border-left: 3px solid ${({ $color }) => $color};
  border-radius: ${({ theme }) => theme.borderRadius.sm};
  background: ${({ $color }) => `color-mix(in srgb, ${$color} 16%, transparent)`};
  color: ${({ theme }) => theme.colors.text.primary};
  font-size: ${({ theme }) => theme.typography.fontSize.xs};
  line-height: 1.3;
`;

const EventTitle = styled.span`
  display: block;
  font-weight: ${({ theme }) => theme.typography.fontWeight.semibold};
`;

const EventButton = styled.button`
  display: block;
  width: 100%;
  height: 100%;
  margin: 0;
  padding: 0;
  border: 0;
  background: transparent;
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.colors.primary};
    outline-offset: -2px;
  }
`;

const EventMeta = styled.span`
  display: block;
  color: ${({ theme }) => theme.colors.text.secondary};
`;

function formatHour(hour: number): string {
  const suffix = hour >= 12 ? 'PM' : 'AM';
  const display = hour % 12 === 0 ? 12 : hour % 12;
  return `${display} ${suffix}`;
}

function formatTime(iso: string): string {
  const date = new Date(iso);
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const hour = date.getHours();
  const suffix = hour >= 12 ? 'PM' : 'AM';
  const display = hour % 12 === 0 ? 12 : hour % 12;
  return `${display}:${minutes} ${suffix}`;
}

export function WeekGrid({ weekStart, events, onSelectEvent }: WeekGridProps) {
  const days = Array.from({ length: DAYS_IN_WEEK }, (_, index) => addDays(weekStart, index));

  return (
    <Grid role="group" aria-label="Week view">
      <CornerCell />
      {days.map((day, index) => (
        <DayHeading key={day.toISOString()}>
          <span>{WEEKDAYS[index]}</span>
          <DayNumber>{day.getDate()}</DayNumber>
        </DayHeading>
      ))}

      <TimeGutter aria-hidden="true">
        {HOURS.map((hour) => (
          <HourLabel key={hour} style={{ top: (hour - START_HOUR) * ROW_HEIGHT }}>
            {hour === START_HOUR ? '' : formatHour(hour)}
          </HourLabel>
        ))}
      </TimeGutter>
      {days.map((day, index) => (
        <DayColumn
          key={day.toISOString()}
          aria-label={`Events on ${WEEKDAYS[index]} ${day.getDate()}`}
        >
          {events
            .filter((event) => dayIndexInWeek(event.start, weekStart) === index)
            .map((event) => {
              const top = (hourOffset(event.start) - START_HOUR) * ROW_HEIGHT;
              const height = Math.max(
                (hourOffset(event.end) - hourOffset(event.start)) * ROW_HEIGHT - 2,
                ROW_HEIGHT / 2,
              );
              return (
                <EventBlock key={event.id} $color={event.color} $top={top} $height={height}>
                  {onSelectEvent ? (
                    <EventButton type="button" onClick={() => onSelectEvent(event.id)}>
                      <EventTitle>{event.title}</EventTitle>
                      <EventMeta>
                        {formatTime(event.start)} – {formatTime(event.end)}
                      </EventMeta>
                    </EventButton>
                  ) : (
                    <>
                      <EventTitle>{event.title}</EventTitle>
                      <EventMeta>
                        {formatTime(event.start)} – {formatTime(event.end)}
                      </EventMeta>
                    </>
                  )}
                </EventBlock>
              );
            })}
        </DayColumn>
      ))}
    </Grid>
  );
}
