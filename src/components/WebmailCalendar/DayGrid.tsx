import styled from 'styled-components';
import { formatDayHeading } from './calendarFormat';
import { hourOffset, sameLocalDay } from './calendarWeek';
import type { WeekGridEvent } from './WeekGrid';

export interface DayGridProps {
  date: Date;
  events: WeekGridEvent[];
  onSelectEvent?: (id: string) => void;
}

const START_HOUR = 8;
const END_HOUR = 19;
const ROW_HEIGHT = 48;
const HOURS = Array.from({ length: END_HOUR - START_HOUR }, (_, i) => START_HOUR + i);

const Root = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  font-family: ${({ theme }) => theme.typography.fontFamily.sans};
  color: ${({ theme }) => theme.colors.text.primary};
`;

const Header = styled.div`
  display: grid;
  grid-template-columns: 56px 1fr;
  background: ${({ theme }) => theme.colors.surface};
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
`;

const GutterCorner = styled.div`
  border-right: 1px solid ${({ theme }) => theme.colors.border};
`;

const DayTitleCell = styled.div`
  padding: ${({ theme }) => `${theme.spacing.sm} ${theme.spacing.md}`};
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  font-weight: ${({ theme }) => theme.typography.fontWeight.semibold};
  color: ${({ theme }) => theme.colors.text.primary};
`;

const AllDayStrip = styled.div`
  display: grid;
  grid-template-columns: 56px 1fr;
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.surface};
`;

const AllDayLabel = styled.div`
  padding: ${({ theme }) => theme.spacing.xs};
  font-size: ${({ theme }) => theme.typography.fontSize.xs};
  color: ${({ theme }) => theme.colors.text.secondary};
  text-align: right;
  border-right: 1px solid ${({ theme }) => theme.colors.border};
`;

const AllDayList = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.spacing.xs};
  padding: ${({ theme }) => `${theme.spacing.xs} ${theme.spacing.sm}`};
`;

const AllDayChip = styled.button<{ $color: string }>`
  appearance: none;
  border: 0;
  border-left: 3px solid ${({ $color }) => $color};
  border-radius: ${({ theme }) => theme.borderRadius.sm};
  background: ${({ $color }) => `color-mix(in srgb, ${$color} 16%, transparent)`};
  color: ${({ theme }) => theme.colors.text.primary};
  padding: ${({ theme }) => `${theme.spacing['2xs']} ${theme.spacing.sm}`};
  font: inherit;
  font-size: ${({ theme }) => theme.typography.fontSize.xs};
  font-weight: ${({ theme }) => theme.typography.fontWeight.semibold};
  cursor: pointer;

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.colors.primary};
    outline-offset: 1px;
  }
`;

const Body = styled.div`
  display: grid;
  grid-template-columns: 56px 1fr;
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
  left: ${({ theme }) => theme.spacing.xs};
  right: ${({ theme }) => theme.spacing.xs};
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

const EventTitle = styled.span`
  display: block;
  font-weight: ${({ theme }) => theme.typography.fontWeight.semibold};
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

export function DayGrid({ date, events, onSelectEvent }: DayGridProps) {
  const dayEvents = events.filter((event) => sameLocalDay(event.start, date));
  const allDayEvents = dayEvents.filter((event) => event.allDay);
  const timedEvents = dayEvents.filter((event) => !event.allDay);

  return (
    <Root role="group" aria-label="Day view">
      <Header>
        <GutterCorner />
        <DayTitleCell>{formatDayHeading(date.toISOString())}</DayTitleCell>
      </Header>

      {allDayEvents.length > 0 ? (
        <AllDayStrip>
          <AllDayLabel>All day</AllDayLabel>
          <AllDayList>
            {allDayEvents.map((event) => (
              <AllDayChip
                key={event.id}
                type="button"
                $color={event.color}
                onClick={() => onSelectEvent?.(event.id)}
              >
                {event.title}
              </AllDayChip>
            ))}
          </AllDayList>
        </AllDayStrip>
      ) : null}

      <Body>
        <TimeGutter aria-hidden="true">
          {HOURS.map((hour) => (
            <HourLabel key={hour} style={{ top: (hour - START_HOUR) * ROW_HEIGHT }}>
              {hour === START_HOUR ? '' : formatHour(hour)}
            </HourLabel>
          ))}
        </TimeGutter>
        <DayColumn aria-label={`Events on ${formatDayHeading(date.toISOString())}`}>
          {timedEvents.map((event) => {
            const top = Math.max(0, (hourOffset(event.start) - START_HOUR) * ROW_HEIGHT);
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
      </Body>
    </Root>
  );
}
