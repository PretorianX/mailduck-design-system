import { ReactNode, useMemo, useState } from 'react';
import styled from 'styled-components';
import { breakpoints, media } from '../../tokens/breakpoints';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import { ALL_CONTACTS_ID, AddressBookSidebar } from '../AddressBookSidebar';
import type { AddressBookSidebarItem } from '../AddressBookSidebar';
import { Button } from '../Button';
import { ContactDetails } from '../ContactDetails';
import { ContactListItem } from '../ContactListItem';
import { EmptyState } from '../EmptyState';
import { BrandIcon } from '../Header';
import { CalendarIcon, ContactsIcon, FilterIcon, MailIcon } from '../Icons';
import { MobileMenu } from '../MobileMenu';
import { ModuleBottomNav } from '../ModuleBottomNav';
import { NavRail } from '../NavRail';
import { ReadOnlyBanner } from '../ReadOnlyBanner';
import type { NavRailItem } from '../NavRail';
import { WebmailLayout } from '../WebmailLayout';
import { WebmailProfileMenu } from '../WebmailProfileMenu';
import { WebmailSearchBar } from '../WebmailSearchBar';
import { WebmailHeaderEnd, WebmailModuleHeader } from '../WebmailModuleHeader';
import { WebmailSidebarStack } from '../WebmailSidebarStack';
import {
  DEFAULT_BOOK_ID,
  FIXTURE_BOOKS,
  FIXTURE_CONTACTS,
} from './WebmailAddressBook.fixtures';
import type { ContactRef } from './contactTypes';

export interface WebmailAddressBookProps {
  /** When true, the book renders as empty regardless of contacts. */
  empty?: boolean;
  /** Initially selected book id (`all` for All Contacts). Defaults to the personal book. */
  initialBookId?: string;
  /** Controlled active book id. When omitted, component manages selection internally. */
  activeBookId?: string;
  /** Called when the user selects a book in the sidebar. */
  onSelectBook?: (id: string) => void;
  /** Address books to display (defaults to Storybook fixtures). */
  books?: AddressBookSidebarItem[];
  /** Contacts to display (defaults to Storybook fixtures). */
  contacts?: ContactRef[];
  /** Controlled selected contact id. When omitted, component manages selection internally. */
  selectedContactId?: string | null;
  /** Called when a contact row is selected or cleared (`null`). */
  onSelectContact?: (id: string | null) => void;
  /** Brand title rendered in the top bar. Defaults to "Duckmail". */
  brandTitle?: string;
  /** Optional trailing header slot (e.g. host ProfileMenu). Defaults to fixture profile menu. */
  headerTrailing?: ReactNode;
  /** Signed-in address shown before the profile control. Omit to hide the chip. */
  accountEmail?: string;
  /** Called when the account chip is activated. */
  onAccountEmail?: () => void;
  /** Host block pinned under the sidebar, such as an ad slot. */
  sidebarExtra?: ReactNode;
  /** When false, omit the built-in NavRail (app shell provides module navigation). Default true. */
  showNavRail?: boolean;
  /** Active module id when `showNavRail` is true. Defaults to `contacts`. */
  activeModuleId?: string;
  /** Called when a NavRail item is selected. */
  onModuleSelect?: (id: string) => void;
  /** Opens create-contact UI (Storybook / app host). */
  onCreateContact?: () => void;
  /** Opens create-address-book UI (Storybook / app host). */
  onCreateBook?: () => void;
  /** Opens edit-contact UI for the selected contact. */
  onEditContact?: (contact: ContactRef) => void;
  /** Triggers delete confirmation for the selected contact. */
  onDeleteContact?: (contact: ContactRef) => void;
  /** Triggers compose action from contact details. */
  onComposeToContact?: (emails: string[], contact: ContactRef) => void;
}

const NAV_ITEMS: NavRailItem[] = [
  { id: 'mail', label: 'Mail', icon: <MailIcon size={20} /> },
  { id: 'calendar', label: 'Calendar', icon: <CalendarIcon size={20} /> },
  { id: 'contacts', label: 'Contacts', icon: <ContactsIcon size={20} /> },
  { id: 'filters', label: 'Filters', icon: <FilterIcon size={20} /> },
];

const PROFILES = [
  { id: 'personal', name: 'Personal', signedIn: true },
  { id: 'work', name: 'Work', signedIn: false },
];

const Frame = styled.div`
  display: flex;
  flex-direction: row;
  flex: 1 1 0;
  min-height: 0;
  height: 100%;
  max-height: 100dvh;
  overflow: hidden;
  background: ${({ theme }) => theme.colors.background};

  ${media.mobile} {
    flex-direction: column;
  }
`;

const RailSlot = styled.div`
  flex: 0 0 auto;
  height: 100%;

  ${media.mobile} {
    display: none;
  }
`;

const Main = styled.div`
  flex: 1 1 0;
  min-width: 0;
  min-height: 0;
  overflow: hidden;
  display: flex;
  flex-direction: column;
`;

const MobileTopRow = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.sm};
  width: 100%;
  min-width: 0;
`;

const MobileSearch = styled.div`
  flex: 1 1 auto;
  min-width: 0;
`;

const Split = styled.div`
  display: flex;
  min-height: 100%;
  font-family: ${({ theme }) => theme.typography.fontFamily.sans};
  color: ${({ theme }) => theme.colors.text.primary};
`;

const ListPane = styled.div<{ $hiddenOnMobile: boolean }>`
  flex: 0 0 40%;
  min-width: 0;
  border-right: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.surface};

  ${media.mobile} {
    flex-basis: 100%;
    border-right: 0;
    display: ${({ $hiddenOnMobile }) => ($hiddenOnMobile ? 'none' : 'block')};
  }
`;

const DetailPane = styled.section<{ $hiddenOnMobile: boolean }>`
  flex: 1 1 60%;
  min-width: 0;

  ${media.mobile} {
    display: ${({ $hiddenOnMobile }) => ($hiddenOnMobile ? 'none' : 'block')};
  }
`;

function primaryEmail(contact: ContactRef): string | undefined {
  const emails = contact.emails ?? [];
  return (emails.find((email) => email.preferred) ?? emails[0])?.value;
}

function secondaryLine(
  contact: ContactRef,
  showBook: boolean,
  getBookName: (id: string) => string,
): string | undefined {
  const base =
    contact.kind === 'group'
      ? `${contact.memberCount ?? 0} members`
      : (primaryEmail(contact) ?? contact.organization);
  if (!showBook) return base;
  const book = getBookName(contact.bookId);
  return base ? `${base} · ${book}` : book;
}

function matchesQuery(contact: ContactRef, query: string): boolean {
  if (!query) return true;
  const haystack = [
    contact.displayName,
    contact.organization ?? '',
    contact.notes ?? '',
    ...(contact.emails ?? []).map((email) => email.value),
    ...(contact.phones ?? []).map((phone) => phone.value),
  ]
    .join(' ')
    .toLowerCase();
  return haystack.includes(query);
}

/**
 * Composed webmail address book shell for Storybook demos and host apps.
 * NavRail + WebmailLayout with AddressBookSidebar, a contact list and a detail pane.
 */
export function WebmailAddressBook({
  empty = false,
  initialBookId = DEFAULT_BOOK_ID,
  activeBookId,
  onSelectBook,
  books,
  contacts,
  selectedContactId,
  onSelectContact,
  brandTitle = 'Duckmail',
  headerTrailing,
  accountEmail,
  onAccountEmail,
  sidebarExtra,
  showNavRail = true,
  activeModuleId = 'contacts',
  onModuleSelect,
  onCreateContact,
  onCreateBook,
  onEditContact,
  onDeleteContact,
  onComposeToContact,
}: WebmailAddressBookProps) {
  const isMobile = useMediaQuery(`(max-width: ${breakpoints.lg})`);
  const resolvedBooks = books ?? FIXTURE_BOOKS;
  const resolvedContacts = contacts ?? FIXTURE_CONTACTS;

  const [internalBookId, setInternalBookId] = useState(initialBookId);
  const [search, setSearch] = useState('');
  const [internalSelectedId, setInternalSelectedId] = useState<string | null>(null);
  const [booksOpen, setBooksOpen] = useState(false);

  const bookId = activeBookId ?? internalBookId;
  const currentSelectedId =
    selectedContactId !== undefined ? selectedContactId : internalSelectedId;

  const setSelectedContact = (nextId: string | null) => {
    if (selectedContactId === undefined) {
      setInternalSelectedId(nextId);
    }
    onSelectContact?.(nextId);
  };

  const bookNameOf = (id: string) =>
    resolvedBooks.find((book) => book.id === id)?.name ?? '';

  const isWritableBook = (id: string) =>
    resolvedBooks.find((book) => book.id === id)?.writable !== false;

  const bookContacts = useMemo(() => {
    if (empty) return [];
    return resolvedContacts.filter(
      (contact) => bookId === ALL_CONTACTS_ID || contact.bookId === bookId,
    );
  }, [bookId, empty, resolvedContacts]);

  const visibleContacts = useMemo(() => {
    const query = search.trim().toLowerCase();
    return bookContacts.filter((contact) => matchesQuery(contact, query));
  }, [bookContacts, search]);

  const selectedContact = visibleContacts.find(
    (contact) => contact.id === currentSelectedId,
  );
  const showBookLabel = bookId === ALL_CONTACTS_ID;
  const activeBook = resolvedBooks.find((book) => book.id === bookId);
  const showReadOnlyBanner = Boolean(activeBook) && !isWritableBook(bookId);
  const canModifySelected = selectedContact
    ? isWritableBook(selectedContact.bookId)
    : false;

  const resolvedTrailing = headerTrailing ?? (
    <WebmailProfileMenu
      activeProfileName="Personal"
      activeProfileId="personal"
      profiles={PROFILES}
    />
  );

  let listBody;
  if (bookContacts.length === 0) {
    listBody = (
      <EmptyState
        icon={<ContactsIcon size={32} />}
        title="This address book is empty"
        description="Contacts you add here will show up in this list."
      />
    );
  } else if (visibleContacts.length === 0) {
    listBody = (
      <EmptyState
        icon={<ContactsIcon size={32} />}
        title="No matching contacts"
        description="Try a different search or clear it."
      />
    );
  } else {
    listBody = (
      <div role="listbox" aria-label="Contacts">
        {visibleContacts.map((contact) => (
          <ContactListItem
            key={contact.id}
            id={contact.id}
            displayName={contact.displayName}
            secondary={secondaryLine(contact, showBookLabel, bookNameOf)}
            photoUrl={contact.photoUrl}
            isGroup={contact.kind === 'group'}
            selected={contact.id === selectedContact?.id}
            onSelect={setSelectedContact}
          />
        ))}
      </div>
    );
  }

  const selectBook = (id: string) => {
    if (activeBookId === undefined) {
      setInternalBookId(id);
    }
    onSelectBook?.(id);
    setSelectedContact(null);
    setBooksOpen(false);
  };

  const sidebar = (
    <AddressBookSidebar
      books={resolvedBooks}
      activeBookId={bookId}
      onSelectBook={selectBook}
      onCreateContact={onCreateContact ?? (() => undefined)}
      onCreateBook={onCreateBook ?? (() => undefined)}
    />
  );

  return (
    <Frame>
      {showNavRail ? (
        <RailSlot>
          <NavRail
            items={NAV_ITEMS}
            activeId={activeModuleId}
            onSelect={(id) => onModuleSelect?.(id)}
            logo={<BrandIcon src="/favicon-32x32.png" alt="" style={{ width: 32, height: 32 }} />}
          />
        </RailSlot>
      ) : null}
      <Main>
        <WebmailLayout
          header={
            <WebmailModuleHeader
              brand={<span>{brandTitle}</span>}
              search={
                <WebmailSearchBar
                  value={search}
                  onChange={setSearch}
                  inputProps={{ placeholder: 'Search contacts', 'aria-label': 'Search contacts' }}
                />
              }
              accountEmail={accountEmail}
              onAccountEmail={onAccountEmail}
              trailing={resolvedTrailing}
            />
          }
          sidebar={<WebmailSidebarStack extra={sidebarExtra}>{sidebar}</WebmailSidebarStack>}
          mobileTopbar={
            isMobile ? (
              <MobileTopRow>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  aria-haspopup="dialog"
                  aria-expanded={booksOpen}
                  onClick={() => setBooksOpen(true)}
                >
                  Books
                </Button>
                <MobileSearch>
                  <WebmailSearchBar
                    value={search}
                    onChange={setSearch}
                    inputProps={{ placeholder: 'Search', 'aria-label': 'Search contacts' }}
                  />
                </MobileSearch>
                <WebmailHeaderEnd
                  accountEmail={accountEmail}
                  onAccountEmail={onAccountEmail}
                  trailing={resolvedTrailing}
                />
              </MobileTopRow>
            ) : undefined
          }
        >
          <Split>
            <ListPane $hiddenOnMobile={Boolean(selectedContact)}>
              {showReadOnlyBanner ? <ReadOnlyBanner bookName={activeBook?.name} /> : null}
              {listBody}
            </ListPane>
            <DetailPane aria-label="Contact details" $hiddenOnMobile={!selectedContact}>
              {selectedContact ? (
                <ContactDetails
                  displayName={selectedContact.displayName}
                  kind={selectedContact.kind}
                  organization={selectedContact.organization}
                  emails={selectedContact.emails}
                  phones={selectedContact.phones}
                  photoUrl={selectedContact.photoUrl}
                  notes={selectedContact.notes}
                  memberCount={selectedContact.memberCount}
                  bookName={bookNameOf(selectedContact.bookId)}
                  onBack={() => setSelectedContact(null)}
                  onCompose={
                    onComposeToContact
                      ? (emails) => onComposeToContact(emails, selectedContact)
                      : () => undefined
                  }
                  onEdit={
                    canModifySelected
                      ? () => onEditContact?.(selectedContact)
                      : undefined
                  }
                  onDelete={
                    canModifySelected
                      ? () => onDeleteContact?.(selectedContact)
                      : undefined
                  }
                />
              ) : (
                <EmptyState
                  icon={<ContactsIcon size={32} />}
                  title="Select a contact"
                  description="Details appear here."
                />
              )}
            </DetailPane>
          </Split>
        </WebmailLayout>
      </Main>
      {showNavRail && isMobile ? (
        <ModuleBottomNav
          items={NAV_ITEMS}
          activeId={activeModuleId}
          onSelect={(id) => onModuleSelect?.(id)}
        />
      ) : null}
      <MobileMenu open={booksOpen} onClose={() => setBooksOpen(false)} title="Address books">
        {sidebar}
      </MobileMenu>
    </Frame>
  );
}
