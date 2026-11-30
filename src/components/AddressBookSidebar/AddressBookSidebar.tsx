import { useId } from 'react';
import styled from 'styled-components';
import { Button } from '../Button';
import { PlusIcon } from '../Icons';

export type AddressBookKind = 'personal' | 'shared' | 'subscription' | 'global';

export interface AddressBookSidebarItem {
  id: string;
  name: string;
  kind: AddressBookKind;
  isDefault?: boolean;
  /** Whether contacts can be changed. Subscriptions and global books are usually read-only. */
  writable?: boolean;
}

export interface AddressBookSidebarProps {
  books: AddressBookSidebarItem[];
  activeBookId: string;
  onSelectBook: (id: string) => void;
  onCreateContact?: () => void;
  onCreateBook?: () => void;
  /** Adds the synthetic "All Contacts" row (id `all`). Defaults to true. */
  includeAllContacts?: boolean;
}

export const ALL_CONTACTS_ID = 'all';

const GROUPS: Array<{ kind: AddressBookKind; title: string }> = [
  { kind: 'personal', title: 'Personal' },
  { kind: 'shared', title: 'Shared' },
  { kind: 'subscription', title: 'Subscriptions' },
  { kind: 'global', title: 'Global' },
];

const Root = styled.nav`
  display: flex;
  flex-direction: column;
  flex: 1 1 auto;
  min-height: 0;
  font-family: ${({ theme }) => theme.typography.fontFamily.sans};
  color: ${({ theme }) => theme.colors.text.primary};
`;

const Scroll = styled.div`
  flex: 1 1 auto;
  min-height: 0;
  overflow-y: auto;
  padding: ${({ theme }) => theme.spacing.md};
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.lg};
`;

const Group = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.xs};
`;

const GroupTitle = styled.h3`
  margin: 0;
  padding: ${({ theme }) => `0 ${theme.spacing.sm}`};
  font-size: ${({ theme }) => theme.typography.fontSize.xs};
  font-weight: ${({ theme }) => theme.typography.fontWeight.semibold};
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: ${({ theme }) => theme.colors.text.secondary};
`;

const BookButton = styled.button<{ $active: boolean }>`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: ${({ theme }) => theme.spacing.sm};
  width: 100%;
  box-sizing: border-box;
  padding: ${({ theme }) => `${theme.spacing.sm} ${theme.spacing.sm}`};
  border: 0;
  border-radius: ${({ theme }) => theme.borderRadius.md};
  background: ${({ theme, $active }) => ($active ? theme.colors.primaryLight : 'transparent')};
  color: ${({ theme, $active }) =>
    $active ? theme.colors.primaryDark : theme.colors.text.primary};
  font-family: ${({ theme }) => theme.typography.fontFamily.sans};
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  font-weight: ${({ theme, $active }) =>
    $active ? theme.typography.fontWeight.semibold : theme.typography.fontWeight.regular};
  text-align: left;
  cursor: pointer;

  &:hover {
    background: ${({ theme, $active }) =>
      $active ? theme.colors.primaryLight : theme.colors.gray[100]};
  }

  &:focus-visible {
    outline: 3px solid ${({ theme }) => theme.colors.primaryLight};
    outline-offset: 2px;
  }
`;

const DefaultTag = styled.span`
  flex-shrink: 0;
  font-size: ${({ theme }) => theme.typography.fontSize.xs};
  color: ${({ theme }) => theme.colors.text.secondary};
`;

const Footer = styled.div`
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.sm};
  padding: ${({ theme }) => theme.spacing.md};
  border-top: 1px solid ${({ theme }) => theme.colors.border};
`;

const FooterButton = styled(Button)`
  width: 100%;
`;

function BookGroup({
  title,
  books,
  activeBookId,
  onSelectBook,
}: {
  title: string;
  books: AddressBookSidebarItem[];
  activeBookId: string;
  onSelectBook: (id: string) => void;
}) {
  const titleId = useId();
  return (
    <Group role="group" aria-labelledby={titleId}>
      <GroupTitle id={titleId}>{title}</GroupTitle>
      {books.map((book) => {
        const active = book.id === activeBookId;
        return (
          <BookButton
            key={book.id}
            type="button"
            $active={active}
            aria-current={active ? 'true' : undefined}
            onClick={() => onSelectBook(book.id)}
          >
            <span>{book.name}</span>
            {book.isDefault ? <DefaultTag>Default</DefaultTag> : null}
          </BookButton>
        );
      })}
    </Group>
  );
}

export function AddressBookSidebar({
  books,
  activeBookId,
  onSelectBook,
  onCreateContact,
  onCreateBook,
  includeAllContacts = true,
}: AddressBookSidebarProps) {
  const allActive = activeBookId === ALL_CONTACTS_ID;
  return (
    <Root aria-label="Address books">
      <Scroll>
        {includeAllContacts ? (
          <BookButton
            type="button"
            $active={allActive}
            aria-current={allActive ? 'true' : undefined}
            onClick={() => onSelectBook(ALL_CONTACTS_ID)}
          >
            <span>All Contacts</span>
          </BookButton>
        ) : null}
        {GROUPS.map(({ kind, title }) => {
          const items = books.filter((book) => book.kind === kind);
          if (items.length === 0) return null;
          return (
            <BookGroup
              key={kind}
              title={title}
              books={items}
              activeBookId={activeBookId}
              onSelectBook={onSelectBook}
            />
          );
        })}
      </Scroll>
      {onCreateContact || onCreateBook ? (
        <Footer>
          {onCreateContact ? (
            <FooterButton type="button" variant="primary" onClick={onCreateContact}>
              <PlusIcon size={16} />
              Create contact
            </FooterButton>
          ) : null}
          {onCreateBook ? (
            <FooterButton type="button" variant="secondary" size="sm" onClick={onCreateBook}>
              Add address book
            </FooterButton>
          ) : null}
        </Footer>
      ) : null}
    </Root>
  );
}
