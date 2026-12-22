import styled from 'styled-components';
import { Button } from '../Button';
import { formatEventWhen } from '../WebmailCalendar/calendarFormat';
import type { AttendeeRef, CalendarEventRef } from '../WebmailCalendar/calendarTypes';

export type EventRsvpResponse = 'accepted' | 'tentative' | 'declined';
export type EventRsvpStatus = EventRsvpResponse | 'needs-action';

export interface EventDetailsProps {
  event: CalendarEventRef;
  calendarName?: string;
  /** Swatch color of the owning calendar (pass a theme/token value). */
  calendarColor?: string;
  /** Current attendee response; used to mark the active RSVP button. */
  rsvpStatus?: EventRsvpStatus;
  onEdit?: () => void;
  onDelete?: () => void;
  /** Shows Accept / Maybe / Decline buttons when provided. */
  onRsvp?: (response: EventRsvpResponse) => void;
  timeZone?: string;
}

const RSVP_OPTIONS: Array<{ response: EventRsvpResponse; label: string }> = [
  { response: 'accepted', label: 'Accept' },
  { response: 'tentative', label: 'Maybe' },
  { response: 'declined', label: 'Decline' },
];

const Root = styled.section`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.lg};
  font-family: ${({ theme }) => theme.typography.fontFamily.sans};
  color: ${({ theme }) => theme.colors.text.primary};
`;

const Header = styled.div`
  display: flex;
  align-items: flex-start;
  gap: ${({ theme }) => theme.spacing.md};
`;

const Swatch = styled.span<{ $color: string }>`
  flex: 0 0 auto;
  width: 6px;
  align-self: stretch;
  border-radius: ${({ theme }) => theme.borderRadius.sm};
  background: ${({ $color }) => $color};
`;

const Title = styled.h2`
  margin: 0;
  font-size: ${({ theme }) => theme.typography.fontSize.xl};
  font-weight: ${({ theme }) => theme.typography.fontWeight.semibold};
`;

const When = styled.p`
  margin: ${({ theme }) => theme.spacing['2xs']} 0 0;
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  color: ${({ theme }) => theme.colors.text.secondary};
`;

const Section = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.xs};
`;

const SectionTitle = styled.h3`
  margin: 0;
  font-size: ${({ theme }) => theme.typography.fontSize.xs};
  font-weight: ${({ theme }) => theme.typography.fontWeight.semibold};
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: ${({ theme }) => theme.colors.text.secondary};
`;

const Value = styled.p`
  margin: 0;
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  white-space: pre-wrap;
`;

const Guest = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing['2xs']};
`;

const REMINDER_LABEL: Record<'15m' | '1h' | '1d', string> = {
  '15m': '15 minutes before',
  '1h': '1 hour before',
  '1d': '1 day before',
};

function replyLabel(attendee: AttendeeRef): string {
  switch (attendee.reply) {
    case 'accepted':
      return 'Accepted';
    case 'tentative':
      return 'Maybe';
    case 'declined':
      return 'Declined';
    case 'needs-action':
      return 'No reply';
    default:
      break;
  }
  if (attendee.freeBusy === 'busy') return 'Accepted';
  if (attendee.freeBusy === 'tentative') return 'Maybe';
  return 'No reply';
}

const Actions = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.spacing.sm};
`;

function DetailSection({ title, value }: { title: string; value?: string }) {
  if (!value) return null;
  return (
    <Section>
      <SectionTitle>{title}</SectionTitle>
      <Value>{value}</Value>
    </Section>
  );
}

/** Read-only event visualization with optional Edit / Delete / RSVP actions. */
export function EventDetails({
  event,
  calendarName,
  calendarColor,
  rsvpStatus,
  onEdit,
  onDelete,
  onRsvp,
  timeZone,
}: EventDetailsProps) {
  return (
    <Root aria-label="Event details">
      <Header>
        {calendarColor ? <Swatch $color={calendarColor} aria-hidden="true" /> : null}
        <div>
          <Title>{event.title}</Title>
          <When>{formatEventWhen(event, timeZone)}</When>
        </div>
      </Header>
      <DetailSection title="Location" value={event.location} />
      <DetailSection title="Calendar" value={calendarName} />
      <DetailSection title="Organizer" value={event.organizerEmail} />
      <DetailSection
        title="Reminder"
        value={
          event.reminder && event.reminder !== 'none' ? REMINDER_LABEL[event.reminder] : undefined
        }
      />
      <DetailSection title="Repeats" value={event.recurring ? 'Recurring event' : undefined} />
      <DetailSection title="Description" value={event.description} />
      {event.attendees && event.attendees.length > 0 ? (
        <Section>
          <SectionTitle>Guests</SectionTitle>
          {event.attendees.map((attendee) => (
            <Guest key={attendee.id}>
              <Value>{attendee.displayName ?? attendee.email}</Value>
              {attendee.displayName ? <When>{attendee.email}</When> : null}
              <When>{replyLabel(attendee)}</When>
            </Guest>
          ))}
        </Section>
      ) : null}
      {onRsvp ? (
        <Actions role="group" aria-label="Your response">
          {RSVP_OPTIONS.map(({ response, label }) => {
            const active = rsvpStatus === response;
            return (
              <Button
                key={response}
                type="button"
                size="sm"
                variant={active ? 'primary' : 'secondary'}
                aria-pressed={active}
                onClick={() => onRsvp(response)}
              >
                {label}
              </Button>
            );
          })}
        </Actions>
      ) : null}
      {onEdit || onDelete ? (
        <Actions>
          {onEdit ? (
            <Button type="button" size="sm" variant="secondary" onClick={onEdit}>
              Edit
            </Button>
          ) : null}
          {onDelete ? (
            <Button type="button" size="sm" variant="danger" onClick={onDelete}>
              Delete
            </Button>
          ) : null}
        </Actions>
      ) : null}
    </Root>
  );
}
