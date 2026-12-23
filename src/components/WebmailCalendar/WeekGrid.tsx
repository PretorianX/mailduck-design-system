import styled from 'styled-components';
import {
  CurrentHourBand,
  CurrentNowLine,
  GRID_START_HOUR,
  HOUR_ROW_HEIGHT,
  isGridDayToday,
  nowLineTop,
  visibleHour,
} from './calendarNow';
import { DAYS_IN_WEEK, addDays, dayIndexInWeek, eventEndHourOffset, hourOffset } from './calendarWeek';
import {
  DEFAULT_WORKING_HOURS,
  type CalendarEventRef,
  type CalendarWorkingHours,
} from './calendarTypes';
import { formatEventTime } from './calendarTimezone';
import {
  AdditionalTimeGutters,
  GRID_HEIGHT,
  HOURS,
  HourLabel,
  NonWorkingHours,
  TimeGutter,
  TimeZoneHeaders,
  eventFill,
  formatPrimaryHour,
  gutterColumns,
  resolveAdditionalTimeZones,
  todayColumnBackground,
  todayHeadingBackground,
} from './calendarGridShared';

export interface WeekGridEvent extends CalendarEventRef {
  /** Resolved color of the owning calendar. */
  color: string;
}

export interface WeekGridProps {
  weekStart: Date;
  events: WeekGridEvent[];
  onSelectEvent?: (id: string) => void;
  timeZone?: string;
  additionalTimeZones?: string[];
  workingHours?: CalendarWorkingHours;
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const Grid = styled.div<{ $gutters: number }>`
  display: grid;
  grid-template-columns: ${({ $gutters }) => gutterColumns($gutters)} repeat(${DAYS_IN_WEEK}, minmax(0, 1fr));
  /* Desktop week needs room; mobile uses Agenda instead of this grid. */
  min-width: 640px;
  width: 100%;
  font-family: ${({ theme }) => theme.typography.fontFamily.sans};
  color: ${({ theme }) => theme.colors.text.primary};
`;

const StickyTop = styled.div<{ $gutters: number }>`
  grid-column: 1 / -1;
  position: sticky;
  top: 0;
  z-index: 3;
  display: grid;
  grid-template-columns: ${({ $gutters }) => gutterColumns($gutters)} repeat(${DAYS_IN_WEEK}, minmax(0, 1fr));
  background: ${({ theme }) => theme.colors.surface};
`;

const CornerCell = styled.div`
  position: sticky;
  top: 0;
  z-index: 2;
  background: ${({ theme }) => theme.colors.surface};
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
`;

const DayHeading = styled.div<{ $today: boolean }>`
  position: sticky;
  top: 0;
  z-index: 2;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: ${({ theme }) => `${theme.spacing.sm} 0`};
  background: ${({ theme, $today }) =>
    $today ? todayHeadingBackground(theme) : theme.colors.surface};
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
  border-left: 1px solid ${({ theme }) => theme.colors.border};
  font-size: ${({ theme }) => theme.typography.fontSize.xs};
  color: ${({ theme }) => theme.colors.text.secondary};
`;

const DayNumber = styled.span<{ $today: boolean }>`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  min-width: ${({ $today }) => ($today ? '28px' : 'auto')};
  height: ${({ $today }) => ($today ? '28px' : 'auto')};
  padding: ${({ $today }) => ($today ? '0 6px' : '0')};
  border-radius: ${({ theme, $today }) => ($today ? theme.borderRadius.full : '0')};
  font-size: ${({ theme }) => theme.typography.fontSize.lg};
  font-weight: ${({ theme }) => theme.typography.fontWeight.semibold};
  line-height: 1;
  color: ${({ theme, $today }) => ($today ? theme.colors.onPrimary : theme.colors.text.primary)};
  background: ${({ theme, $today }) => ($today ? theme.colors.primary : 'transparent')};
`;

const DayColumn = styled.ul<{ $today: boolean }>`
  position: relative;
  height: ${GRID_HEIGHT}px;
  margin: 0;
  padding: 0;
  list-style: none;
  border-left: 1px solid ${({ theme }) => theme.colors.border};
  background-color: ${({ theme, $today }) =>
    $today ? todayColumnBackground(theme) : 'transparent'};
  background-image: repeating-linear-gradient(
    to bottom,
    transparent 0,
    transparent ${HOUR_ROW_HEIGHT - 1}px,
    ${({ theme }) => theme.colors.border} ${HOUR_ROW_HEIGHT - 1}px,
    ${({ theme }) => theme.colors.border} ${HOUR_ROW_HEIGHT}px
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
  z-index: 1;
  border-radius: ${({ theme }) => theme.borderRadius.sm};
  background: ${({ theme, $color }) => eventFill(theme, $color)};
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

const AllDayGutter = styled.div<{ $span: number }>`
  grid-column: 1 / span ${({ $span }) => $span};
  padding: ${({ theme }) => theme.spacing.xs};
  font-size: ${({ theme }) => theme.typography.fontSize.xs};
  color: ${({ theme }) => theme.colors.text.secondary};
  text-align: right;
  background: ${({ theme }) => theme.colors.surface};
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
`;

const AllDayCell = styled.div<{ $today: boolean }>`
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: ${({ theme }) => theme.spacing['2xs']};
  border-left: 1px solid ${({ theme }) => theme.colors.border};
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
  background-color: ${({ theme, $today }) => ($today ? todayColumnBackground(theme) : 'transparent')};
`;

const AllDayChip = styled.button<{ $color: string }>`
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
  font-weight: ${({ theme }) => theme.typography.fontWeight.semibold};
  text-align: left;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  cursor: pointer;

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.colors.primary};
    outline-offset: 1px;
  }
`;

export function WeekGrid({
  weekStart,
  events,
  onSelectEvent,
  timeZone,
  additionalTimeZones,
  workingHours = DEFAULT_WORKING_HOURS,
}: WeekGridProps) {
  const now = new Date();
  const currentHour = visibleHour(now, timeZone);
  const lineTop = nowLineTop(now, timeZone);
  const days = Array.from({ length: DAYS_IN_WEEK }, (_, index) => addDays(weekStart, index));
  const extraZones = resolveAdditionalTimeZones(additionalTimeZones, timeZone);
  const showZoneHeaders = extraZones.length > 0;
  const allDayEvents = events.filter((event) => event.allDay);
  const hasAllDay = allDayEvents.length > 0;

  return (
    <Grid role="group" aria-label="Week view" $gutters={extraZones.length}>
      <StickyTop $gutters={extraZones.length}>
        {showZoneHeaders ? (
          <TimeZoneHeaders
            additionalTimeZones={additionalTimeZones}
            timeZone={timeZone}
            referenceDay={weekStart}
          />
        ) : (
          <CornerCell />
        )}
        {days.map((day) => {
          const isToday = isGridDayToday(day, now, timeZone);
          return (
            <DayHeading
              key={day.toISOString()}
              $today={isToday}
              aria-current={isToday ? 'date' : undefined}
            >
              <span>{WEEKDAYS[day.getDay()]}</span>
              <DayNumber $today={isToday}>{day.getDate()}</DayNumber>
            </DayHeading>
          );
        })}
        {hasAllDay ? (
          <>
            <AllDayGutter $span={extraZones.length + 1}>All day</AllDayGutter>
            {days.map((day, index) => {
              const isToday = isGridDayToday(day, now, timeZone);
              const dayAllDay = allDayEvents.filter(
                (event) => dayIndexInWeek(event.start, weekStart, timeZone) === index,
              );
              return (
                <AllDayCell key={`allday-${day.toISOString()}`} $today={isToday}>
                  {dayAllDay.map((event) => (
                    <AllDayChip
                      key={event.id}
                      type="button"
                      $color={event.color}
                      onClick={() => onSelectEvent?.(event.id)}
                    >
                      {event.title}
                    </AllDayChip>
                  ))}
                </AllDayCell>
              );
            })}
          </>
        ) : null}
      </StickyTop>

      <AdditionalTimeGutters
        additionalTimeZones={additionalTimeZones}
        timeZone={timeZone}
        referenceDay={weekStart}
      />
      <TimeGutter aria-hidden="true">
        {HOURS.map((hour) => (
          <HourLabel key={hour} style={{ top: (hour - GRID_START_HOUR) * HOUR_ROW_HEIGHT }}>
            {hour === GRID_START_HOUR ? '' : formatPrimaryHour(hour)}
          </HourLabel>
        ))}
      </TimeGutter>
      {days.map((day, index) => {
        const isToday = isGridDayToday(day, now, timeZone);
        return (
          <DayColumn
            key={day.toISOString()}
            $today={isToday}
            aria-current={isToday ? 'date' : undefined}
            aria-label={`Events on ${WEEKDAYS[day.getDay()]} ${day.getDate()}`}
          >
            <NonWorkingHours day={day} workingHours={workingHours} timeZone={timeZone} />
            {isToday && currentHour !== null ? <CurrentHourBand hour={currentHour} /> : null}
            {events
              .filter(
                (event) =>
                  !event.allDay && dayIndexInWeek(event.start, weekStart, timeZone) === index,
              )
              .map((event) => {
                const top = (hourOffset(event.start, timeZone) - GRID_START_HOUR) * HOUR_ROW_HEIGHT;
                const height = Math.max(
                  (eventEndHourOffset(event.start, event.end, timeZone) -
                    hourOffset(event.start, timeZone)) *
                    HOUR_ROW_HEIGHT -
                    2,
                  HOUR_ROW_HEIGHT / 2,
                );
                return (
                  <EventBlock key={event.id} $color={event.color} $top={top} $height={height}>
                    {onSelectEvent ? (
                      <EventButton type="button" onClick={() => onSelectEvent(event.id)}>
                        <EventTitle>{event.title}</EventTitle>
                        <EventMeta>
                          {formatEventTime(event.start, timeZone)} – {formatEventTime(event.end, timeZone)}
                        </EventMeta>
                      </EventButton>
                    ) : (
                      <>
                        <EventTitle>{event.title}</EventTitle>
                        <EventMeta>
                          {formatEventTime(event.start, timeZone)} – {formatEventTime(event.end, timeZone)}
                        </EventMeta>
                      </>
                    )}
                  </EventBlock>
                );
              })}
            {isToday && lineTop !== null ? <CurrentNowLine top={lineTop} /> : null}
          </DayColumn>
        );
      })}
    </Grid>
  );
}
