import { ReactNode, useId, useMemo, useState } from 'react';
import type { KeyboardEvent } from 'react';
import styled from 'styled-components';
import { adaptiveColor } from '../../theme/helpers';
import { ContactsIcon } from '../Icons';
import {
  activeRecipientQuery,
  addressBookChoices,
  appendRecipient,
  replaceActiveRecipient,
  suggestRecipients,
  type ComposeContact,
} from './recipientSuggest';

export interface ComposeRecipientFieldProps {
  id: string;
  label: string;
  value: string;
  placeholder: string;
  disabled?: boolean;
  contacts?: ComposeContact[];
  onChange?: (value: string) => void;
  headerExtra?: ReactNode;
}

const Root = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
  position: relative;
`;

const Header = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: ${({ theme }) => theme.spacing.sm};
`;

const Actions = styled.div`
  display: inline-flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.xs};
`;

const FieldLabel = styled.label`
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  font-weight: ${({ theme }) => theme.typography.fontWeight.semibold};
  color: ${({ theme }) => theme.colors.text.secondary};
`;

const FieldInput = styled.input`
  box-sizing: border-box;
  width: 100%;
  padding: ${({ theme }) => `${theme.spacing.sm} ${theme.spacing.md}`};
  border-radius: ${({ theme }) => theme.borderRadius.md};
  border: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.surface};
  color: ${({ theme }) => theme.colors.text.primary};
  font-family: inherit;
  font-size: ${({ theme }) => theme.typography.fontSize.md};

  &:focus {
    outline: none;
    border-color: ${({ theme }) => theme.colors.primary};
    box-shadow: 0 0 0 3px ${({ theme }) => theme.colors.primaryLight};
  }
`;

const BookButton = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border-radius: ${({ theme }) => theme.borderRadius.full};
  border: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.surface};
  color: ${({ theme }) => theme.colors.text.secondary};
  cursor: pointer;

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
`;

const List = styled.ul`
  position: absolute;
  z-index: 2;
  left: 0;
  right: 0;
  top: 100%;
  margin: 4px 0 0;
  padding: ${({ theme }) => theme.spacing.xs};
  list-style: none;
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.borderRadius.md};
  box-shadow: ${({ theme }) => theme.shadows.md};
  max-height: 180px;
  overflow-y: auto;
`;

const Option = styled.button<{ $active?: boolean }>`
  display: flex;
  width: 100%;
  text-align: left;
  gap: ${({ theme }) => theme.spacing.sm};
  border: 0;
  border-radius: ${({ theme }) => theme.borderRadius.sm};
  background: ${({ theme, $active }) =>
    $active ? adaptiveColor(theme, theme.colors.primaryLight, 'rgba(255,255,255,0.08)') : 'transparent'};
  color: ${({ theme }) => theme.colors.text.primary};
  font: inherit;
  padding: ${({ theme }) => `${theme.spacing.xs} ${theme.spacing.sm}`};
  cursor: pointer;
`;

export function ComposeRecipientField({
  id,
  label,
  value,
  placeholder,
  disabled = false,
  contacts = [],
  onChange,
  headerExtra,
}: ComposeRecipientFieldProps) {
  const listId = useId();
  const pickerId = useId();
  const [activeIndex, setActiveIndex] = useState(0);
  const [closedQuery, setClosedQuery] = useState<string | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const query = activeRecipientQuery(value);
  const matches = useMemo(() => suggestRecipients(contacts, value), [contacts, value]);
  const choices = useMemo(() => addressBookChoices(contacts, value), [contacts, value]);
  const listOpen = !disabled && !pickerOpen && matches.length > 0 && closedQuery !== query;
  const selectedIndex = matches.length === 0 ? 0 : Math.min(activeIndex, matches.length - 1);
  const showBook = contacts.length > 0;

  const chooseSuggestion = (email: string) => {
    setClosedQuery(activeRecipientQuery(replaceActiveRecipient(value, email)));
    setActiveIndex(0);
    onChange?.(replaceActiveRecipient(value, email));
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Escape') {
      if (!listOpen && !pickerOpen) return;
      event.preventDefault();
      setClosedQuery(query);
      setPickerOpen(false);
      return;
    }
    if (!listOpen) return;
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActiveIndex(Math.min(selectedIndex + 1, matches.length - 1));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveIndex(Math.max(selectedIndex - 1, 0));
    } else if (event.key === 'Enter') {
      const match = matches[selectedIndex];
      if (!match) return;
      event.preventDefault();
      chooseSuggestion(match.email);
    }
  };

  return (
    <Root>
      <Header>
        <FieldLabel htmlFor={id}>{label}</FieldLabel>
        <Actions>
          {headerExtra}
          {showBook ? (
            <BookButton
              type="button"
              aria-label={`Address book for ${label}`}
              aria-expanded={pickerOpen}
              aria-controls={pickerOpen ? pickerId : undefined}
              disabled={disabled}
              onClick={() => setPickerOpen((open) => !open)}
            >
              <ContactsIcon size={16} />
            </BookButton>
          ) : null}
        </Actions>
      </Header>
      <FieldInput
        id={id}
        type="text"
        value={value}
        placeholder={placeholder}
        disabled={disabled}
        autoComplete="off"
        aria-autocomplete={showBook ? 'list' : undefined}
        aria-expanded={listOpen}
        aria-controls={listOpen ? listId : undefined}
        onChange={(event) => {
          setClosedQuery(null);
          setActiveIndex(0);
          setPickerOpen(false);
          onChange?.(event.target.value);
        }}
        onKeyDown={onKeyDown}
      />
      {listOpen ? (
        <List id={listId} role="listbox" aria-label={`${label} suggestions`}>
          {matches.map((match, index) => (
            <li key={`${match.contactId}-${match.email}`}>
              <Option
                type="button"
                role="option"
                aria-selected={index === selectedIndex}
                $active={index === selectedIndex}
                onClick={() => chooseSuggestion(match.email)}
              >
                <span>{match.displayName}</span>
                <span>{match.email}</span>
              </Option>
            </li>
          ))}
        </List>
      ) : null}
      {pickerOpen ? (
        <List id={pickerId} role="listbox" aria-label={`Address book for ${label}`}>
          {choices.map((choice) => (
            <li key={`${choice.contactId}-${choice.email}`}>
              <Option
                type="button"
                role="option"
                onClick={() => {
                  onChange?.(appendRecipient(value, choice.email));
                  setPickerOpen(false);
                }}
              >
                <span>{choice.displayName}</span>
                <span>{choice.email}</span>
              </Option>
            </li>
          ))}
        </List>
      ) : null}
    </Root>
  );
}
