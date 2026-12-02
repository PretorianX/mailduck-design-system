import { FormEvent, useState } from 'react';
import styled from 'styled-components';
import { media } from '../../tokens/breakpoints';
import { adaptiveColor } from '../../theme/helpers';
import { Alert } from '../Alert';
import { Badge } from '../Badge';
import { Button } from '../Button';
import { Switch } from '../Switch';
import type {
  SieveVacationConfig,
  SieveWeekday,
} from '../WebmailFilters/sieveTypes';

export interface SieveVacationFormProps {
  value: SieveVacationConfig;
  onChange: (next: SieveVacationConfig) => void;
  onSave: () => void;
  savedMessage?: string;
}

const WEEKDAYS: Array<{ id: SieveWeekday; label: string }> = [
  { id: 'mon', label: 'Mon' },
  { id: 'tue', label: 'Tue' },
  { id: 'wed', label: 'Wed' },
  { id: 'thu', label: 'Thu' },
  { id: 'fri', label: 'Fri' },
  { id: 'sat', label: 'Sat' },
  { id: 'sun', label: 'Sun' },
];

const CardForm = styled.form`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.lg};
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.borderRadius.xl};
  padding: ${({ theme }) => theme.spacing.lg};
  font-family: ${({ theme }) => theme.typography.fontFamily.sans};
`;

const Header = styled.div`
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: ${({ theme }) => theme.spacing.md};
  flex-wrap: wrap;
`;

const TitleBlock = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
`;

const TitleRow = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.sm};
`;

const Title = styled.h2`
  margin: 0;
  font-size: ${({ theme }) => theme.typography.fontSize.lg};
  font-weight: ${({ theme }) => theme.typography.fontWeight.bold};
  color: ${({ theme }) => theme.colors.text.primary};
`;

const Subtitle = styled.p`
  margin: 0;
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  color: ${({ theme }) => theme.colors.text.secondary};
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

const Hint = styled.span`
  font-size: ${({ theme }) => theme.typography.fontSize.xs};
  color: ${({ theme }) => theme.colors.text.secondary};
`;

const ErrorText = styled.span`
  font-size: ${({ theme }) => theme.typography.fontSize.xs};
  font-weight: ${({ theme }) => theme.typography.fontWeight.semibold};
  color: ${({ theme }) => theme.colors.error};
`;

const TextInput = styled.input`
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

const BodyTextarea = styled.textarea`
  box-sizing: border-box;
  width: 100%;
  min-height: 112px;
  resize: vertical;
  border-radius: ${({ theme }) => theme.borderRadius.md};
  border: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.background};
  color: ${({ theme }) => theme.colors.text.primary};
  padding: ${({ theme }) => `${theme.spacing.sm} ${theme.spacing.md}`};
  font: inherit;
  font-size: ${({ theme }) => theme.typography.fontSize.md};
`;

const TwoCol = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: ${({ theme }) => theme.spacing.md};

  ${media.mobile} {
    grid-template-columns: 1fr;
  }
`;

const SubCard = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.md};
  padding: ${({ theme }) => theme.spacing.md};
  border-radius: ${({ theme }) => theme.borderRadius.lg};
  border: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) =>
    adaptiveColor(theme, theme.colors.background, 'rgba(255, 255, 255, 0.02)')};
`;

const WeekdayRow = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.xs};
  flex-wrap: wrap;
`;

const DayChip = styled.button<{ $selected: boolean }>`
  min-width: 44px;
  height: 34px;
  padding: 0 ${({ theme }) => theme.spacing.sm};
  border-radius: ${({ theme }) => theme.borderRadius.md};
  border: 1px solid
    ${({ theme, $selected }) =>
      $selected ? theme.colors.primary : theme.colors.border};
  background: ${({ theme, $selected }) =>
    $selected
      ? theme.colors.primaryLight
      : adaptiveColor(theme, theme.colors.surface, 'rgba(255, 255, 255, 0.04)')};
  color: ${({ theme, $selected }) =>
    $selected ? theme.colors.primaryDark : theme.colors.text.secondary};
  font: inherit;
  font-size: ${({ theme }) => theme.typography.fontSize.xs};
  font-weight: ${({ theme }) => theme.typography.fontWeight.semibold};
  cursor: pointer;

  &:focus-visible {
    outline: 3px solid ${({ theme }) => theme.colors.primaryLight};
    outline-offset: 2px;
  }
`;

const Footer = styled.div`
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: ${({ theme }) => theme.spacing.sm};
`;

export function SieveVacationForm({
  value,
  onChange,
  onSave,
  savedMessage,
}: SieveVacationFormProps) {
  const [error, setError] = useState<string | null>(null);

  const patch = (partial: Partial<SieveVacationConfig>) => {
    setError(null);
    onChange({ ...value, ...partial });
  };

  const toggleWeekday = (day: SieveWeekday) => {
    const current = value.weekdays ?? [];
    const next = current.includes(day)
      ? current.filter((d) => d !== day)
      : [...current, day];
    patch({ weekdays: next });
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (value.enabled && !value.body.trim()) {
      setError('Enter an auto-reply message before enabling vacation responses.');
      return;
    }
    if (
      value.enabled &&
      value.scheduleEnabled &&
      value.startDate &&
      value.endDate &&
      value.startDate > value.endDate
    ) {
      setError('End date must be on or after the start date.');
      return;
    }
    if (
      value.enabled &&
      value.weekdaysEnabled &&
      (!value.weekdays || value.weekdays.length === 0)
    ) {
      setError('Select at least one active weekday.');
      return;
    }
    setError(null);
    onSave();
  };

  return (
    <CardForm onSubmit={handleSubmit}>
      <Header>
        <TitleBlock>
          <TitleRow>
            <Title>Auto-reply (Vacation)</Title>
            <Badge size="sm" variant={value.enabled ? 'success' : 'default'}>
              {value.enabled ? 'Active' : 'Off'}
            </Badge>
          </TitleRow>
          <Subtitle>
            Automatically reply to incoming messages using RFC 5230 Sieve vacation loop protection.
          </Subtitle>
        </TitleBlock>
        <Switch
          checked={value.enabled}
          onChange={(enabled) => patch({ enabled })}
          label="Enable automatic replies"
        />
      </Header>

      {savedMessage ? <Alert variant="success">{savedMessage}</Alert> : null}
      {error ? <ErrorText role="alert">{error}</ErrorText> : null}

      <Field>
        <Label>Reply subject</Label>
        <TextInput
          type="text"
          value={value.subject}
          placeholder="Out of office"
          onChange={(event) => patch({ subject: event.target.value })}
        />
        <Hint>Static reply subject line sent with all auto-replies (Sieve :subject).</Hint>
      </Field>

      <Field>
        <Label>Auto-reply message</Label>
        <BodyTextarea
          value={value.body}
          placeholder="Thanks for your email. I am out of the office and will reply upon my return."
          onChange={(event) => patch({ body: event.target.value })}
        />
      </Field>

      <TwoCol>
        <Field>
          <Label>Minimum days between replies to same sender</Label>
          <TextInput
            type="number"
            min={1}
            max={90}
            value={value.responseIntervalDays}
            onChange={(event) =>
              patch({
                responseIntervalDays: Math.max(1, Number(event.target.value) || 1),
              })
            }
          />
          <Hint>Prevents auto-responder mail loops (Sieve :days).</Hint>
        </Field>
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <Switch
            checked={value.runBeforeFilters}
            onChange={(runBeforeFilters) => patch({ runBeforeFilters })}
            label="Send auto-reply before filter rules"
            description="When off, messages discarded or stopped by filters do not receive an auto-reply."
          />
        </div>
      </TwoCol>

      <SubCard>
        <Switch
          checked={value.scheduleEnabled}
          onChange={(scheduleEnabled) => patch({ scheduleEnabled })}
          label="Restrict to date range"
          description="Automatically start and stop replies between specific calendar dates."
        />
        {value.scheduleEnabled ? (
          <TwoCol>
            <Field>
              <Label>Start date</Label>
              <TextInput
                type="date"
                value={value.startDate ?? ''}
                onChange={(event) => patch({ startDate: event.target.value })}
              />
            </Field>
            <Field>
              <Label>End date</Label>
              <TextInput
                type="date"
                value={value.endDate ?? ''}
                onChange={(event) => patch({ endDate: event.target.value })}
              />
            </Field>
          </TwoCol>
        ) : null}

        <Switch
          checked={Boolean(value.hoursEnabled)}
          onChange={(hoursEnabled) =>
            patch({
              hoursEnabled,
              startTime: hoursEnabled && !value.startTime ? '18:00' : value.startTime,
              endTime: hoursEnabled && !value.endTime ? '09:00' : value.endTime,
            })
          }
          label="Restrict to active hours"
          description="Useful for after-hours or evening auto-responses."
        />
        {value.hoursEnabled ? (
          <TwoCol>
            <Field>
              <Label>From time</Label>
              <TextInput
                type="time"
                value={value.startTime ?? '18:00'}
                onChange={(event) => patch({ startTime: event.target.value })}
              />
            </Field>
            <Field>
              <Label>Until time</Label>
              <TextInput
                type="time"
                value={value.endTime ?? '09:00'}
                onChange={(event) => patch({ endTime: event.target.value })}
              />
            </Field>
          </TwoCol>
        ) : null}

        <Switch
          checked={Boolean(value.weekdaysEnabled)}
          onChange={(weekdaysEnabled) => patch({ weekdaysEnabled })}
          label="Active days of week"
        />
        {value.weekdaysEnabled ? (
          <WeekdayRow role="group" aria-label="Active weekdays">
            {WEEKDAYS.map((day) => {
              const selected = (value.weekdays ?? []).includes(day.id);
              return (
                <DayChip
                  key={day.id}
                  type="button"
                  $selected={selected}
                  aria-pressed={selected}
                  onClick={() => toggleWeekday(day.id)}
                >
                  {day.label}
                </DayChip>
              );
            })}
          </WeekdayRow>
        ) : null}
      </SubCard>

      <Footer>
        <Button type="submit" variant="primary">
          Save auto-reply
        </Button>
      </Footer>
    </CardForm>
  );
}
