import { FormEvent, KeyboardEvent, useState } from 'react';
import styled from 'styled-components';
import { adaptiveColor } from '../../theme/helpers';
import { Alert } from '../Alert';
import { Badge } from '../Badge';
import { Button } from '../Button';
import { CloseIcon } from '../Icons';
import { Switch } from '../Switch';
import type { SieveForwardConfig } from '../WebmailFilters/sieveTypes';
import {
  isValidEmailAddress,
  MAX_FORWARD_ADDRESSES,
} from '../WebmailFilters/sieveUtils';

export interface SieveForwardFormProps {
  value: SieveForwardConfig;
  onChange: (next: SieveForwardConfig) => void;
  onSave: () => void;
  savedMessage?: string;
}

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

const FieldGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.xs};
`;

const Label = styled.label`
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  font-weight: ${({ theme }) => theme.typography.fontWeight.semibold};
  color: ${({ theme }) => theme.colors.text.secondary};
`;

const AddRow = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.sm};
`;

const EmailInput = styled.input`
  flex: 1 1 auto;
  min-width: 0;
  box-sizing: border-box;
  border-radius: ${({ theme }) => theme.borderRadius.md};
  border: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.background};
  color: ${({ theme }) => theme.colors.text.primary};
  padding: ${({ theme }) => `${theme.spacing.sm} ${theme.spacing.md}`};
  font: inherit;
  font-size: ${({ theme }) => theme.typography.fontSize.md};
`;

const ChipsList = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.xs};
  flex-wrap: wrap;
`;

const Chip = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 10px;
  border-radius: ${({ theme }) => theme.borderRadius.full};
  border: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) =>
    adaptiveColor(theme, theme.colors.primaryLight, 'rgba(220, 122, 42, 0.18)')};
  color: ${({ theme }) =>
    adaptiveColor(theme, theme.colors.primaryDark, theme.colors.text.primary)};
  font-size: ${({ theme }) => theme.typography.fontSize.xs};
  font-weight: ${({ theme }) => theme.typography.fontWeight.semibold};
`;

const ChipRemove = styled.button`
  border: 0;
  background: transparent;
  color: inherit;
  padding: 2px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  border-radius: ${({ theme }) => theme.borderRadius.full};

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.colors.primary};
  }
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

const ToggleStack = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.md};
  padding: ${({ theme }) => theme.spacing.md};
  border-radius: ${({ theme }) => theme.borderRadius.lg};
  border: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) =>
    adaptiveColor(theme, theme.colors.background, 'rgba(255, 255, 255, 0.02)')};
`;

const Footer = styled.div`
  display: flex;
  align-items: center;
  justify-content: flex-end;
`;

export function SieveForwardForm({
  value,
  onChange,
  onSave,
  savedMessage,
}: SieveForwardFormProps) {
  const [draft, setDraft] = useState('');
  const [error, setError] = useState<string | null>(null);

  const commitAddresses = (raw: string) => {
    const tokens = raw
      .split(/[,;\s]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    if (tokens.length === 0) return;

    const invalid = tokens.find((addr) => !isValidEmailAddress(addr));
    if (invalid) {
      setError(`"${invalid}" is not a valid email address.`);
      return;
    }

    const merged = Array.from(new Set([...value.addresses, ...tokens]));
    if (merged.length > MAX_FORWARD_ADDRESSES) {
      setError(`You can forward to at most ${MAX_FORWARD_ADDRESSES} addresses.`);
      return;
    }

    setError(null);
    setDraft('');
    onChange({ ...value, addresses: merged });
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter' || event.key === ',' || event.key === ';') {
      if (draft.trim()) {
        event.preventDefault();
        commitAddresses(draft);
      }
    }
  };

  const removeAddress = (addr: string) => {
    setError(null);
    onChange({
      ...value,
      addresses: value.addresses.filter((item) => item !== addr),
    });
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    
    let finalAddresses = value.addresses;
    if (draft.trim()) {
      const tokens = draft
        .split(/[,;\s]+/)
        .map((s) => s.trim())
        .filter(Boolean);
      if (tokens.length > 0) {
        const invalid = tokens.find((addr) => !isValidEmailAddress(addr));
        if (invalid) {
          setError(`"${invalid}" is not a valid email address.`);
          return;
        }
        const merged = Array.from(new Set([...value.addresses, ...tokens]));
        if (merged.length > MAX_FORWARD_ADDRESSES) {
          setError(`You can forward to at most ${MAX_FORWARD_ADDRESSES} addresses.`);
          return;
        }
        finalAddresses = merged;
        onChange({ ...value, addresses: merged });
        setDraft('');
      }
    }
    
    if (value.enabled && finalAddresses.length === 0) {
      setError('Add at least one recipient email address when forwarding is enabled.');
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
            <Title>Mail forwarding</Title>
            <Badge size="sm" variant={value.enabled ? 'success' : 'default'}>
              {value.enabled ? 'Active' : 'Off'}
            </Badge>
          </TitleRow>
          <Subtitle>
            Redirect incoming mail to up to {MAX_FORWARD_ADDRESSES} external or backup addresses via Sieve redirect.
          </Subtitle>
        </TitleBlock>
        <Switch
          checked={value.enabled}
          onChange={(enabled) => {
            setError(null);
            onChange({ ...value, enabled });
          }}
          label="Enable mail forwarding"
        />
      </Header>

      {savedMessage ? <Alert variant="success">{savedMessage}</Alert> : null}
      {value.enabled && !value.keepCopy ? (
        <Alert variant="warning">
          Messages will not be kept in your Inbox — all incoming mail will be redirected exclusively to the forwarding addresses below.
        </Alert>
      ) : null}
      {error ? <ErrorText role="alert">{error}</ErrorText> : null}

      <FieldGroup>
        <Label htmlFor="sieve-forward-address-input">
          Add forwarding address ({value.addresses.length}/{MAX_FORWARD_ADDRESSES})
        </Label>
        <AddRow>
          <EmailInput
            id="sieve-forward-address-input"
            type="email"
            value={draft}
            placeholder="team@atelier.studio"
            onChange={(event) => {
              setError(null);
              setDraft(event.target.value);
            }}
            onKeyDown={handleKeyDown}
          />
          <Button
            type="button"
            variant="secondary"
            size="sm"
            disabled={value.addresses.length >= MAX_FORWARD_ADDRESSES}
            onClick={() => commitAddresses(draft)}
          >
            Add address
          </Button>
        </AddRow>
        <Hint>Press Enter or comma to add multiple addresses.</Hint>
      </FieldGroup>

      {value.addresses.length > 0 ? (
        <ChipsList aria-label="Forwarding recipients">
          {value.addresses.map((addr) => (
            <Chip key={addr}>
              <span>{addr}</span>
              <ChipRemove
                type="button"
                aria-label={`Remove ${addr}`}
                onClick={() => removeAddress(addr)}
              >
                <CloseIcon size={12} />
              </ChipRemove>
            </Chip>
          ))}
        </ChipsList>
      ) : null}

      <ToggleStack>
        <Switch
          checked={value.keepCopy}
          onChange={(keepCopy) => onChange({ ...value, keepCopy })}
          label="Keep a copy in this Inbox"
          description="Uses Sieve :copy (RFC 3894) so forwarded mail still continues through your mailbox."
        />
        <Switch
          checked={value.runBeforeFilters}
          onChange={(runBeforeFilters) => onChange({ ...value, runBeforeFilters })}
          label="Forward before filter rules run"
          description="When enabled, mail is forwarded even if a filter rule later moves, stops, or discards it."
        />
      </ToggleStack>

      <Footer>
        <Button type="submit" variant="primary">
          Save forwarding
        </Button>
      </Footer>
    </CardForm>
  );
}
