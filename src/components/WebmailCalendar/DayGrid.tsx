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
import { formatDateHeading } from './calendarFormat';
import { eventEndHourOffset, hourOffset, sameLocalDay } from './calendarWeek';
import { DEFAULT_WORKING_HOURS, type CalendarWorkingHours } from './calendarTypes';
import { formatEventTime } from './calendarTimezone';
import type { WeekGridEvent } from './WeekGrid';
import {
  AdditionalTimeGutters,
  GRID_HEIGHT,
  GUTTER_WIDTH,
  HOURS,
  HourLabel,
  NonWorkingHours,
  TimeGutter,
  TimeZoneHeaders,
  eventFill,
  formatPrimaryHour,
  resolveAdditionalTimeZones,
  todayColumnBackground,
  todayHeadingBackground,
} from './calendarGridShared';

export interface DayGridProps {
  date: Date;
  events: WeekGridEvent[];
  onSelectEvent?: (id: string) => void;
  timeZone?: string;
  additionalTimeZones?: string[];
  workingHours?: CalendarWorkingHours;
}

const Root = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  font-family: ${({ theme }) => theme.typography.fontFamily.sans};
  color: ${({ theme }) => theme.colors.text.primary};
`;

const StickyTop = styled.div`
  position: sticky;
  top: 0;
  z-index: 3;
  background: ${({ theme }) => theme.colors.surface};
`;

const Header = styled.div<{ $gutterWidth: number }>`
  display: grid;
  grid-template-columns: ${({ $gutterWidth }) => $gutterWidth}px 1fr;
  background: ${({ theme }) => theme.colors.surface};
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
`;

const GutterCorner = styled.div`
  border-right: 1px solid ${({ theme }) => theme.colors.border};
`;

const HeaderGutters = styled.div<{ $count: number }>`
  display: grid;
  grid-template-columns: repeat(${({ $count }) => $count}, ${GUTTER_WIDTH}px);
`;

const DayTitleCell = styled.div<{ $today: boolean }>`
  padding: ${({ theme }) => `${theme.spacing.sm} ${theme.spacing.md}`};
  background: ${({ theme, $today }) => ($today ? todayHeadingBackground(theme) : 'transparent')};
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  font-weight: ${({ theme }) => theme.typography.fontWeight.semibold};
  color: ${({ theme }) => theme.colors.text.primary};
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

const AllDayStrip = styled.div<{ $gutterWidth: number }>`
  display: grid;
  grid-template-columns: ${({ $gutterWidth }) => $gutterWidth}px 1fr;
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
  background: ${({ theme, $color }) => eventFill(theme, $color)};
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

const Body = styled.div<{ $gutters: number }>`
  display: grid;
  grid-template-columns: repeat(${({ $gutters }) => $gutters}, ${GUTTER_WIDTH}px) 1fr;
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
  left: ${({ theme }) => theme.spacing.xs};
  right: ${({ theme }) => theme.spacing.xs};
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

export function DayGrid({
  date,
  events,
  onSelectEvent,
  timeZone,
  additionalTimeZones,
  workingHours = DEFAULT_WORKING_HOURS,
}: DayGridProps) {
  const now = new Date();
  const isToday = isGridDayToday(date, now, timeZone);
  const currentHour = visibleHour(now, timeZone);
  const lineTop = nowLineTop(now, timeZone);
  const dayEvents = events.filter((event) => sameLocalDay(event.start, date, timeZone));
  const allDayEvents = dayEvents.filter((event) => event.allDay);
  const timedEvents = dayEvents.filter((event) => !event.allDay);
  const heading = formatDateHeading(date);
  const dayNumber = String(date.getDate());
  const headingPrefix = heading.endsWith(dayNumber)
    ? heading.slice(0, -dayNumber.length)
    : `${heading} `;
  const extraZones = resolveAdditionalTimeZones(additionalTimeZones, timeZone);
  const gutterCount = extraZones.length + 1;
  const gutterWidth = gutterCount * GUTTER_WIDTH;

  return (
    <Root role="group" aria-label="Day view">
      <StickyTop>
        <Header $gutterWidth={gutterWidth}>
          {extraZones.length > 0 ? (
            <HeaderGutters $count={gutterCount}>
              <TimeZoneHeaders
                additionalTimeZones={additionalTimeZones}
                timeZone={timeZone}
                referenceDay={date}
              />
            </HeaderGutters>
          ) : (
            <GutterCorner />
          )}
          <DayTitleCell $today={isToday} aria-current={isToday ? 'date' : undefined}>
            {headingPrefix}
            <DayNumber $today={isToday}>{dayNumber}</DayNumber>
          </DayTitleCell>
        </Header>

        {allDayEvents.length > 0 ? (
          <AllDayStrip $gutterWidth={gutterWidth}>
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
      </StickyTop>

      <Body $gutters={gutterCount}>
        <AdditionalTimeGutters
          additionalTimeZones={additionalTimeZones}
          timeZone={timeZone}
          referenceDay={date}
        />
        <TimeGutter aria-hidden="true">
          {HOURS.map((hour) => (
            <HourLabel key={hour} style={{ top: (hour - GRID_START_HOUR) * HOUR_ROW_HEIGHT }}>
              {hour === GRID_START_HOUR ? '' : formatPrimaryHour(hour)}
            </HourLabel>
          ))}
        </TimeGutter>
        <DayColumn
          $today={isToday}
          aria-current={isToday ? 'date' : undefined}
          aria-label={`Events on ${heading}`}
        >
          <NonWorkingHours day={date} workingHours={workingHours} timeZone={timeZone} />
          {isToday && currentHour !== null ? <CurrentHourBand hour={currentHour} /> : null}
          {timedEvents.map((event) => {
            const top = Math.max(0, (hourOffset(event.start, timeZone) - GRID_START_HOUR) * HOUR_ROW_HEIGHT);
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
      </Body>
    </Root>
  );
}
