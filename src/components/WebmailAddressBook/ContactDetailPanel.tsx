import styled from 'styled-components';
import { media } from '../../tokens/breakpoints';
import { Avatar } from '../Avatar';
import { ChevronLeftIcon } from '../Icons';
import type { ContactRef, ContactValue } from './contactTypes';

export interface ContactDetailPanelProps {
  contact: ContactRef;
  bookName: string;
  onBack: () => void;
}

const Panel = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.lg};
  padding: ${({ theme }) => theme.spacing.xl};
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

function ValueSection({ title, values }: { title: string; values?: ContactValue[] }) {
  if (!values || values.length === 0) return null;
  return (
    <Section>
      <SectionTitle>{title}</SectionTitle>
      {values.map((item) => (
        <ValueRow key={item.value}>
          <span>{item.value}</span>
          {item.type ? <ValueType>{item.type}</ValueType> : null}
        </ValueRow>
      ))}
    </Section>
  );
}

export function ContactDetailPanel({ contact, bookName, onBack }: ContactDetailPanelProps) {
  const subtitle =
    contact.kind === 'group'
      ? `Distribution list · ${contact.memberCount ?? 0} members`
      : contact.organization;

  return (
    <Panel>
      <BackButton type="button" aria-label="Back to contacts" onClick={onBack}>
        <ChevronLeftIcon size={16} />
        Contacts
      </BackButton>
      <Header>
        <Avatar name={contact.displayName} src={contact.photoUrl} size="lg" />
        <div>
          <Name>{contact.displayName}</Name>
          {subtitle ? <Subtitle>{subtitle}</Subtitle> : null}
          <Subtitle>{bookName}</Subtitle>
        </div>
      </Header>
      <ValueSection title="Email" values={contact.emails} />
      <ValueSection title="Phone" values={contact.phones} />
    </Panel>
  );
}
