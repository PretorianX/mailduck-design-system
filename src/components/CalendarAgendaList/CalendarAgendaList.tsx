import { useId } from 'react';
import styled, { css } from 'styled-components';
import { formatDayHeading, formatTimeRange } from '../WebmailCalendar/calendarFormat';
import { getEventParts } from '../WebmailCalendar/calendarTimezone';
import type { CalendarEventRef } from '../WebmailCalendar/calendarTypes';

export interface CalendarAgendaItem extends CalendarEventRef {
  /** Swatch color of the owning calendar (pass a theme/token value). */
  color: string;
}

export interface CalendarAgendaListProps {
  events: CalendarAgendaItem[];
  /** When set, rows become buttons that report the event id. */
  onSelectEvent?: (id: string) => void;
  timeZone?: string;
}

const Root = styled.section`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.lg};
  padding: ${({ theme }) => theme.spacing.lg};
  font-family: ${({ theme }) => theme.typography.fontFamily.sans};
  color: ${({ theme }) => theme.colors.text.primary};
`;

const DayHeading = styled.h3`
  margin: 0 0 ${({ theme }) => theme.spacing.xs};
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  font-weight: ${({ theme }) => theme.typography.fontWeight.semibold};
  color: ${({ theme }) => theme.colors.text.secondary};
`;

const Rows = styled.ul`
  margin: 0;
  padding: 0;
  list-style: none;
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.borderRadius.lg};
  overflow: hidden;

  & > li + li {
    border-top: 1px solid ${({ theme }) => theme.colors.border};
  }
`;

const rowStyles = css`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.md};
  width: 100%;
  box-sizing: border-box;
  text-align: left;
`;

const StaticRow = styled.div`
  ${rowStyles}
  padding: ${({ theme }) => `${theme.spacing.sm} ${theme.spacing.lg}`};
`;

const ButtonRow = styled.button`
  ${rowStyles}
  padding: ${({ theme }) => `${theme.spacing.sm} ${theme.spacing.lg}`};
  border: 0;
  background: transparent;
  color: inherit;
  font-family: inherit;
  cursor: pointer;

  &:hover {
    background: ${({ theme }) => theme.colors.surfaceHover};
  }

  &:focus-visible {
    outline: 3px solid ${({ theme }) => theme.colors.primaryLight};
    outline-offset: -3px;
  }
`;

const Swatch = styled.span<{ $color: string }>`
  flex: 0 0 auto;
  width: 4px;
  align-self: stretch;
  border-radius: ${({ theme }) => theme.borderRadius.sm};
  background: ${({ $color }) => $color};
`;

const Time = styled.span`
  flex: 0 0 auto;
  min-width: 108px;
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  color: ${({ theme }) => theme.colors.text.secondary};
`;

const Text = styled.span`
  display: flex;
  flex-direction: column;
  min-width: 0;
`;

const Title = styled.span`
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  font-weight: ${({ theme }) => theme.typography.fontWeight.semibold};
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

const Location = styled.span`
  font-size: ${({ theme }) => theme.typography.fontSize.xs};
  color: ${({ theme }) => theme.colors.text.secondary};
`;

interface DayGroup {
  key: string;
  heading: string;
  events: CalendarAgendaItem[];
}

function pad(value: number): string {
  return String(value).padStart(2, '0');
}

function dayKey(iso: string, timeZone?: string): string {
  const parts = getEventParts(iso, timeZone);
  return `${parts.year}-${pad(parts.month + 1)}-${pad(parts.day)}`;
}

function sortKey(iso: string, timeZone?: string): string {
  const parts = getEventParts(iso, timeZone);
  return `${dayKey(iso, timeZone)}T${pad(parts.hour)}:${pad(parts.minute)}`;
}

/** Groups events by start day; all-day events first, then by start time. */
function groupByDay(events: CalendarAgendaItem[], timeZone?: string): DayGroup[] {
  const sorted = [...events].sort((a, b) => {
    const dayOrder = dayKey(a.start, timeZone).localeCompare(dayKey(b.start, timeZone));
    if (dayOrder !== 0) return dayOrder;
    if (Boolean(a.allDay) !== Boolean(b.allDay)) return a.allDay ? -1 : 1;
    return sortKey(a.start, timeZone).localeCompare(sortKey(b.start, timeZone));
  });
  const groups: DayGroup[] = [];
  sorted.forEach((event) => {
    const key = dayKey(event.start, timeZone);
    const last = groups[groups.length - 1];
    if (last && last.key === key) {
      last.events.push(event);
    } else {
      groups.push({ key, heading: formatDayHeading(event.start, timeZone), events: [event] });
    }
  });
  return groups;
}

function RowContent({ event, timeZone }: { event: CalendarAgendaItem; timeZone?: string }) {
  return (
    <>
      <Swatch $color={event.color} aria-hidden="true" />
      <Time>{formatTimeRange(event, timeZone)}</Time>
      <Text>
        <Title>{event.title}</Title>
        {event.location ? <Location>{event.location}</Location> : null}
      </Text>
    </>
  );
}

/** Schedule list of events grouped by day, for the calendar agenda view. */
export function CalendarAgendaList({ events, onSelectEvent, timeZone }: CalendarAgendaListProps) {
  const baseId = useId();
  return (
    <Root aria-label="Agenda">
      {groupByDay(events, timeZone).map((group) => {
        const headingId = `${baseId}-${group.key}`;
        return (
          <div key={group.key}>
            <DayHeading id={headingId}>{group.heading}</DayHeading>
            <Rows aria-labelledby={headingId}>
              {group.events.map((event) => (
                <li key={event.id}>
                  {onSelectEvent ? (
                    <ButtonRow type="button" onClick={() => onSelectEvent(event.id)}>
                      <RowContent event={event} timeZone={timeZone} />
                    </ButtonRow>
                  ) : (
                    <StaticRow>
                      <RowContent event={event} timeZone={timeZone} />
                    </StaticRow>
                  )}
                </li>
              ))}
            </Rows>
          </div>
        );
      })}
    </Root>
  );
}
