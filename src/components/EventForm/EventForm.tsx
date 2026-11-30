import { FormEvent, useState } from 'react';
import styled from 'styled-components';
import { Button } from '../Button';
import { FreeBusyStrip } from '../FreeBusyStrip';
import type {
  AttendeeRef,
  FreeBusySegment,
  FreeBusyStatus,
} from '../WebmailCalendar/calendarTypes';

export type EventReminder = 'none' | '15m' | '1h' | '1d';
export type EventRecurrence = 'none' | 'daily' | 'weekly' | 'monthly';

export interface EventFormValue {
  calendarId: string;
  title: string;
  allDay: boolean;
  start: string;
  end: string;
  location: string;
  description: string;
  attendees: AttendeeRef[];
  reminder: EventReminder;
  recurrence: EventRecurrence;
}

export interface EventCalendarOption {
  id: string;
  name: string;
}

export interface EventFormProps {
  value: EventFormValue;
  calendarOptions: EventCalendarOption[];
  freeBusySegments?: FreeBusySegment[];
  /** When true, footer Save/Cancel are omitted (modal host supplies them). */
  hideActions?: boolean;
  onChange: (value: EventFormValue) => void;
  onSubmit: () => void;
  onCancel: () => void;
}

const STATUS_LABEL: Record<FreeBusyStatus, string> = {
  free: 'Free',
  busy: 'Busy',
  tentative: 'Tentative',
  unknown: 'Unknown',
};

const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.md};
  font-family: ${({ theme }) => theme.typography.fontFamily.sans};
`;

const Field = styled.label`
  display: flex;
  flex-direction: column;
  gap: 6px;
`;

const Label = styled.span`
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  font-weight: ${({ theme }) => theme.typography.fontWeight.semibold};
  color: ${({ theme }) => theme.colors.text.secondary};
`;

const Control = styled.input`
  box-sizing: border-box;
  width: 100%;
  border-radius: ${({ theme }) => theme.borderRadius.md};
  border: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.background};
  color: ${({ theme }) => theme.colors.text.primary};
  padding: ${({ theme }) => `${theme.spacing.sm} ${theme.spacing.md}`};
  font: inherit;
  font-size: ${({ theme }) => theme.typography.fontSize.md};
`;

const Select = styled.select`
  box-sizing: border-box;
  width: 100%;
  border-radius: ${({ theme }) => theme.borderRadius.md};
  border: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.background};
  color: ${({ theme }) => theme.colors.text.primary};
  padding: ${({ theme }) => `${theme.spacing.sm} ${theme.spacing.md}`};
  font: inherit;
  font-size: ${({ theme }) => theme.typography.fontSize.md};
`;

const TextArea = styled.textarea`
  box-sizing: border-box;
  width: 100%;
  min-height: 88px;
  resize: vertical;
  border-radius: ${({ theme }) => theme.borderRadius.md};
  border: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.background};
  color: ${({ theme }) => theme.colors.text.primary};
  padding: ${({ theme }) => `${theme.spacing.sm} ${theme.spacing.md}`};
  font: inherit;
  font-size: ${({ theme }) => theme.typography.fontSize.md};
`;

const Row = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: ${({ theme }) => theme.spacing.md};

  @media (max-width: 640px) {
    grid-template-columns: 1fr;
  }
`;

const CheckRow = styled.label`
  display: inline-flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.sm};
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  color: ${({ theme }) => theme.colors.text.primary};
`;

const SectionTitle = styled.h3`
  margin: ${({ theme }) => `${theme.spacing.sm} 0 0`};
  font-size: ${({ theme }) => theme.typography.fontSize.xs};
  font-weight: ${({ theme }) => theme.typography.fontWeight.semibold};
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: ${({ theme }) => theme.colors.text.secondary};
`;

const AttendeeList = styled.ul`
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.xs};
`;

const AttendeeRow = styled.li`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: ${({ theme }) => theme.spacing.sm};
  padding: ${({ theme }) => `${theme.spacing.xs} ${theme.spacing.sm}`};
  border-radius: ${({ theme }) => theme.borderRadius.md};
  border: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.surface};
`;

const AttendeeMeta = styled.div`
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
`;

const AttendeeName = styled.span`
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  font-weight: ${({ theme }) => theme.typography.fontWeight.semibold};
  color: ${({ theme }) => theme.colors.text.primary};
`;

const AttendeeEmail = styled.span`
  font-size: ${({ theme }) => theme.typography.fontSize.xs};
  color: ${({ theme }) => theme.colors.text.secondary};
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

const StatusBadge = styled.span<{ $status: FreeBusyStatus }>`
  flex: 0 0 auto;
  font-size: ${({ theme }) => theme.typography.fontSize.xs};
  font-weight: ${({ theme }) => theme.typography.fontWeight.semibold};
  color: ${({ theme, $status }) => {
    if ($status === 'busy') return theme.colors.error;
    if ($status === 'tentative') return theme.colors.warning;
    if ($status === 'free') return theme.colors.success;
    return theme.colors.text.secondary;
  }};
`;

const InviteRow = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.spacing.sm};
  align-items: flex-end;
`;

const InviteField = styled(Field)`
  flex: 1;
`;

const Actions = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: ${({ theme }) => theme.spacing.sm};
  margin-top: ${({ theme }) => theme.spacing.sm};
`;

function patchValue(
  value: EventFormValue,
  patch: Partial<EventFormValue>,
  onChange: (next: EventFormValue) => void,
) {
  onChange({ ...value, ...patch });
}

function nextAttendeeId(email: string): string {
  return `att-${email.toLowerCase()}`;
}

/** Controlled create/edit event form with invitees and free/busy strip. */
export function EventForm({
  value,
  calendarOptions,
  freeBusySegments = [],
  hideActions = false,
  onChange,
  onSubmit,
  onCancel,
}: EventFormProps) {
  const [inviteDraft, setInviteDraft] = useState('');

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    onSubmit();
  }

  function addAttendee() {
    const email = inviteDraft.trim();
    if (!email) return;
    if (value.attendees.some((item) => item.email.toLowerCase() === email.toLowerCase())) {
      setInviteDraft('');
      return;
    }
    const attendee: AttendeeRef = {
      id: nextAttendeeId(email),
      email,
      freeBusy: 'unknown',
    };
    patchValue(value, { attendees: [...value.attendees, attendee] }, onChange);
    setInviteDraft('');
  }

  function removeAttendee(id: string) {
    patchValue(
      value,
      { attendees: value.attendees.filter((item) => item.id !== id) },
      onChange,
    );
  }

  const showFreeBusy = value.attendees.length > 0;

  return (
    <Form onSubmit={handleSubmit}>
      <Field>
        <Label>Calendar</Label>
        <Select
          aria-label="Calendar"
          value={value.calendarId}
          onChange={(event) =>
            patchValue(value, { calendarId: event.target.value }, onChange)
          }
        >
          {calendarOptions.map((option) => (
            <option key={option.id} value={option.id}>
              {option.name}
            </option>
          ))}
        </Select>
      </Field>

      <Field>
        <Label>Title</Label>
        <Control
          aria-label="Title"
          value={value.title}
          onChange={(event) =>
            patchValue(value, { title: event.target.value }, onChange)
          }
        />
      </Field>

      <CheckRow>
        <input
          type="checkbox"
          checked={value.allDay}
          aria-label="All day"
          onChange={(event) =>
            patchValue(value, { allDay: event.target.checked }, onChange)
          }
        />
        All day
      </CheckRow>

      <Row>
        <Field>
          <Label>Starts</Label>
          <Control
            aria-label="Starts"
            type={value.allDay ? 'date' : 'datetime-local'}
            value={value.allDay ? value.start.slice(0, 10) : value.start.slice(0, 16)}
            onChange={(event) => {
              const next = value.allDay
                ? `${event.target.value}T00:00:00`
                : `${event.target.value}:00`;
              patchValue(value, { start: next }, onChange);
            }}
          />
        </Field>
        <Field>
          <Label>Ends</Label>
          <Control
            aria-label="Ends"
            type={value.allDay ? 'date' : 'datetime-local'}
            value={value.allDay ? value.end.slice(0, 10) : value.end.slice(0, 16)}
            onChange={(event) => {
              const next = value.allDay
                ? `${event.target.value}T23:59:00`
                : `${event.target.value}:00`;
              patchValue(value, { end: next }, onChange);
            }}
          />
        </Field>
      </Row>

      <Field>
        <Label>Location</Label>
        <Control
          aria-label="Location"
          value={value.location}
          onChange={(event) =>
            patchValue(value, { location: event.target.value }, onChange)
          }
        />
      </Field>

      <Field>
        <Label>Description</Label>
        <TextArea
          aria-label="Description"
          value={value.description}
          onChange={(event) =>
            patchValue(value, { description: event.target.value }, onChange)
          }
        />
      </Field>

      <SectionTitle>Guests</SectionTitle>
      {value.attendees.length > 0 ? (
        <AttendeeList>
          {value.attendees.map((attendee) => {
            const status = attendee.freeBusy ?? 'unknown';
            const label = attendee.displayName ?? attendee.email;
            return (
              <AttendeeRow key={attendee.id}>
                <AttendeeMeta>
                  <AttendeeName>{label}</AttendeeName>
                  <AttendeeEmail>{attendee.email}</AttendeeEmail>
                </AttendeeMeta>
                <StatusBadge $status={status}>{STATUS_LABEL[status]}</StatusBadge>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  aria-label={`Remove ${label}`}
                  onClick={() => removeAttendee(attendee.id)}
                >
                  Remove
                </Button>
              </AttendeeRow>
            );
          })}
        </AttendeeList>
      ) : null}

      <InviteRow>
        <InviteField>
          <Label>Add attendee</Label>
          <Control
            aria-label="Add attendee"
            type="email"
            value={inviteDraft}
            placeholder="name@example.com"
            onChange={(event) => setInviteDraft(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                event.preventDefault();
                addAttendee();
              }
            }}
          />
        </InviteField>
        <Button type="button" variant="secondary" size="sm" onClick={addAttendee}>
          Add
        </Button>
      </InviteRow>

      {showFreeBusy ? (
        <>
          <SectionTitle>Availability</SectionTitle>
          <FreeBusyStrip
            windowStart={value.start}
            windowEnd={value.end}
            segments={freeBusySegments}
          />
        </>
      ) : null}

      <Row>
        <Field>
          <Label>Reminder</Label>
          <Select
            aria-label="Reminder"
            value={value.reminder}
            onChange={(event) =>
              patchValue(
                value,
                { reminder: event.target.value as EventReminder },
                onChange,
              )
            }
          >
            <option value="none">None</option>
            <option value="15m">15 minutes before</option>
            <option value="1h">1 hour before</option>
            <option value="1d">1 day before</option>
          </Select>
        </Field>
        <Field>
          <Label>Repeat</Label>
          <Select
            aria-label="Repeat"
            value={value.recurrence}
            onChange={(event) =>
              patchValue(
                value,
                { recurrence: event.target.value as EventRecurrence },
                onChange,
              )
            }
          >
            <option value="none">Does not repeat</option>
            <option value="daily">Daily</option>
            <option value="weekly">Weekly</option>
            <option value="monthly">Monthly</option>
          </Select>
        </Field>
      </Row>

      {!hideActions ? (
        <Actions>
          <Button type="button" variant="ghost" onClick={onCancel}>
            Cancel
          </Button>
          <Button type="submit" variant="primary">
            Save
          </Button>
        </Actions>
      ) : null}
    </Form>
  );
}
