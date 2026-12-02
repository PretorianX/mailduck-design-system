import styled from 'styled-components';
import { media } from '../../tokens/breakpoints';
import { Avatar } from '../Avatar';
import { Badge } from '../Badge';
import { Button } from '../Button';
import { ChevronLeftIcon } from '../Icons';
import type { ContactValue } from '../WebmailAddressBook/contactTypes';

export type ContactDetailsKind = 'individual' | 'org' | 'group';

export interface ContactDetailsProps {
  displayName: string;
  kind?: ContactDetailsKind;
  organization?: string;
  emails?: ContactValue[];
  phones?: ContactValue[];
  photoUrl?: string;
  notes?: string;
  /** Distribution lists only. */
  memberCount?: number;
  /** Name of the book the contact belongs to. */
  bookName?: string;
  /** Mobile "back to list" control; hidden on desktop. Rendered only when provided. */
  onBack?: () => void;
  /** Omit for read-only contacts. */
  onEdit?: () => void;
  /** Omit for read-only contacts. */
  onDelete?: () => void;
  /** Receives the preferred (or first) email. Rendered only when the contact has an email. */
  onCompose?: (emails: string[]) => void;
}

const Panel = styled.section`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.lg};
  padding: ${({ theme }) => theme.spacing.xl};
  font-family: ${({ theme }) => theme.typography.fontFamily.sans};
  color: ${({ theme }) => theme.colors.text.primary};
`;

const BackButton = styled.button`
  display: none;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.xs};
  align-self: flex-start;
  padding: ${({ theme }) => `${theme.spacing.xs} ${theme.spacing.sm}`};
  border: 0;
  border-radius: ${({ theme }) => theme.borderRadius.md};
  background: transparent;
  color: ${({ theme }) => theme.colors.text.secondary};
  font-family: ${({ theme }) => theme.typography.fontFamily.sans};
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  cursor: pointer;

  ${media.mobile} {
    display: inline-flex;
  }

  &:focus-visible {
    outline: 3px solid ${({ theme }) => theme.colors.primaryLight};
    outline-offset: 2px;
  }
`;

const Header = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.lg};
`;

const Name = styled.h2`
  margin: 0;
  font-size: ${({ theme }) => theme.typography.fontSize.xl};
  font-weight: ${({ theme }) => theme.typography.fontWeight.semibold};
  color: ${({ theme }) => theme.colors.text.primary};
`;

const Subtitle = styled.p`
  margin: ${({ theme }) => theme.spacing['2xs']} 0 0;
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  color: ${({ theme }) => theme.colors.text.secondary};
`;

const Actions = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.spacing.sm};
`;

const Section = styled.section`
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

const ValueRow = styled.div`
  display: flex;
  align-items: baseline;
  gap: ${({ theme }) => theme.spacing.sm};
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  color: ${({ theme }) => theme.colors.text.primary};
`;

const ValueType = styled.span`
  font-size: ${({ theme }) => theme.typography.fontSize.xs};
  color: ${({ theme }) => theme.colors.text.secondary};
`;

const NotesText = styled.p`
  margin: 0;
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  color: ${({ theme }) => theme.colors.text.primary};
  white-space: pre-wrap;
`;

function ValueSection({ title, values }: { title: string; values?: ContactValue[] }) {
  if (!values || values.length === 0) return null;
  return (
    <Section>
      <SectionTitle>{title}</SectionTitle>
      {values.map((item) => (
        <ValueRow key={item.value}>
          <span>{item.value}</span>
          {item.type ? <ValueType>{item.type}</ValueType> : null}
          {item.preferred ? <Badge size="sm">Preferred</Badge> : null}
        </ValueRow>
      ))}
    </Section>
  );
}

function composeTarget(emails?: ContactValue[]): string | undefined {
  if (!emails || emails.length === 0) return undefined;
  return (emails.find((email) => email.preferred) ?? emails[0]).value;
}

/** Read-only contact visualization with optional Write message / Edit / Delete actions. */
export function ContactDetails({
  displayName,
  kind = 'individual',
  organization,
  emails,
  phones,
  photoUrl,
  notes,
  memberCount,
  bookName,
  onBack,
  onEdit,
  onDelete,
  onCompose,
}: ContactDetailsProps) {
  const subtitle =
    kind === 'group' ? `Distribution list · ${memberCount ?? 0} members` : organization;
  const target = composeTarget(emails);
  const showCompose = Boolean(onCompose && target);
  const hasActions = showCompose || Boolean(onEdit) || Boolean(onDelete);

  return (
    <Panel aria-label={`Details for ${displayName}`}>
      {onBack ? (
        <BackButton type="button" aria-label="Back to contacts" onClick={onBack}>
          <ChevronLeftIcon size={16} />
          Contacts
        </BackButton>
      ) : null}
      <Header>
        <Avatar name={displayName} src={photoUrl} size="lg" />
        <div>
          <Name>{displayName}</Name>
          {subtitle ? <Subtitle>{subtitle}</Subtitle> : null}
          {bookName ? <Subtitle>{bookName}</Subtitle> : null}
        </div>
      </Header>
      {hasActions ? (
        <Actions>
          {showCompose && target ? (
            <Button
              type="button"
              size="sm"
              variant="primary"
              onClick={() => onCompose?.([target])}
            >
              Write message
            </Button>
          ) : null}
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
      <ValueSection title="Email" values={emails} />
      <ValueSection title="Phone" values={phones} />
      {notes ? (
        <Section>
          <SectionTitle>Notes</SectionTitle>
          <NotesText>{notes}</NotesText>
        </Section>
      ) : null}
    </Panel>
  );
}
