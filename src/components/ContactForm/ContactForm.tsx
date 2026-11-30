import { FormEvent } from 'react';
import styled from 'styled-components';
import { Button } from '../Button';
import type { ContactValue } from '../WebmailAddressBook/contactTypes';

export interface ContactFormValue {
  displayName: string;
  organization: string;
  emails: ContactValue[];
  phones: ContactValue[];
  notes: string;
}

export interface ContactFormProps {
  value: ContactFormValue;
  /** When true, footer Save/Cancel are omitted (modal host supplies them). */
  hideActions?: boolean;
  onChange: (value: ContactFormValue) => void;
  onSubmit: () => void;
  onCancel: () => void;
}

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

const Select = styled.select`
  box-sizing: border-box;
  border-radius: ${({ theme }) => theme.borderRadius.md};
  border: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.background};
  color: ${({ theme }) => theme.colors.text.primary};
  padding: ${({ theme }) => `${theme.spacing.sm} ${theme.spacing.md}`};
  font: inherit;
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
`;

const SectionTitle = styled.h3`
  margin: ${({ theme }) => `${theme.spacing.sm} 0 0`};
  font-size: ${({ theme }) => theme.typography.fontSize.xs};
  font-weight: ${({ theme }) => theme.typography.fontWeight.semibold};
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: ${({ theme }) => theme.colors.text.secondary};
`;

const ValueRow = styled.div`
  display: grid;
  grid-template-columns: 1fr 120px auto;
  gap: ${({ theme }) => theme.spacing.sm};
  align-items: end;

  @media (max-width: 640px) {
    grid-template-columns: 1fr;
  }
`;

const Actions = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: ${({ theme }) => theme.spacing.sm};
  margin-top: ${({ theme }) => theme.spacing.sm};
`;

function patch(
  value: ContactFormValue,
  next: Partial<ContactFormValue>,
  onChange: (value: ContactFormValue) => void,
) {
  onChange({ ...value, ...next });
}

/** Controlled create/edit contact form. */
export function ContactForm({
  value,
  hideActions = false,
  onChange,
  onSubmit,
  onCancel,
}: ContactFormProps) {
  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    onSubmit();
  }

  function updateEmail(index: number, next: ContactValue) {
    const emails = value.emails.map((item, i) => (i === index ? next : item));
    patch(value, { emails }, onChange);
  }

  function updatePhone(index: number, next: ContactValue) {
    const phones = value.phones.map((item, i) => (i === index ? next : item));
    patch(value, { phones }, onChange);
  }

  return (
    <Form onSubmit={handleSubmit}>
      <Field>
        <Label>Display name</Label>
        <Control
          aria-label="Display name"
          value={value.displayName}
          onChange={(event) =>
            patch(value, { displayName: event.target.value }, onChange)
          }
        />
      </Field>

      <Field>
        <Label>Organization</Label>
        <Control
          aria-label="Organization"
          value={value.organization}
          onChange={(event) =>
            patch(value, { organization: event.target.value }, onChange)
          }
        />
      </Field>

      <SectionTitle>Emails</SectionTitle>
      {value.emails.map((email, index) => (
        <ValueRow key={`email-${index}`}>
          <Field>
            <Label>Email</Label>
            <Control
              aria-label="Email"
              type="email"
              value={email.value}
              onChange={(event) =>
                updateEmail(index, { ...email, value: event.target.value })
              }
            />
          </Field>
          <Field>
            <Label>Type</Label>
            <Select
              aria-label="Email type"
              value={email.type ?? 'work'}
              onChange={(event) =>
                updateEmail(index, { ...email, type: event.target.value })
              }
            >
              <option value="work">Work</option>
              <option value="home">Home</option>
              <option value="other">Other</option>
            </Select>
          </Field>
          {value.emails.length > 1 ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              aria-label={`Remove email ${index + 1}`}
              onClick={() =>
                patch(
                  value,
                  { emails: value.emails.filter((_, i) => i !== index) },
                  onChange,
                )
              }
            >
              Remove
            </Button>
          ) : (
            <span />
          )}
        </ValueRow>
      ))}
      <Button
        type="button"
        variant="secondary"
        size="sm"
        onClick={() =>
          patch(
            value,
            { emails: [...value.emails, { value: '', type: 'work' }] },
            onChange,
          )
        }
      >
        Add email
      </Button>

      <SectionTitle>Phones</SectionTitle>
      {value.phones.map((phone, index) => (
        <ValueRow key={`phone-${index}`}>
          <Field>
            <Label>Phone</Label>
            <Control
              aria-label="Phone"
              type="tel"
              value={phone.value}
              onChange={(event) =>
                updatePhone(index, { ...phone, value: event.target.value })
              }
            />
          </Field>
          <Field>
            <Label>Type</Label>
            <Select
              aria-label="Phone type"
              value={phone.type ?? 'mobile'}
              onChange={(event) =>
                updatePhone(index, { ...phone, type: event.target.value })
              }
            >
              <option value="mobile">Mobile</option>
              <option value="work">Work</option>
              <option value="home">Home</option>
              <option value="other">Other</option>
            </Select>
          </Field>
          {value.phones.length > 1 ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              aria-label={`Remove phone ${index + 1}`}
              onClick={() =>
                patch(
                  value,
                  { phones: value.phones.filter((_, i) => i !== index) },
                  onChange,
                )
              }
            >
              Remove
            </Button>
          ) : (
            <span />
          )}
        </ValueRow>
      ))}
      <Button
        type="button"
        variant="secondary"
        size="sm"
        onClick={() =>
          patch(
            value,
            { phones: [...value.phones, { value: '', type: 'mobile' }] },
            onChange,
          )
        }
      >
        Add phone
      </Button>

      <Field>
        <Label>Notes</Label>
        <TextArea
          aria-label="Notes"
          value={value.notes}
          onChange={(event) =>
            patch(value, { notes: event.target.value }, onChange)
          }
        />
      </Field>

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
