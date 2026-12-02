import { useMemo, useState } from 'react';
import styled from 'styled-components';
import { breakpoints, media } from '../../tokens/breakpoints';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import { ALL_CONTACTS_ID, AddressBookSidebar } from '../AddressBookSidebar';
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
  /** When false, omit the built-in NavRail (app shell provides module navigation). Default true. */
  showNavRail?: boolean;
  /** Active module id when `showNavRail` is true. Defaults to `contacts`. */
  activeModuleId?: string;
  /** Called when a NavRail item is selected. */
  onModuleSelect?: (id: string) => void;
  /** Opens create-contact UI (Storybook / app host). */
  onCreateContact?: () => void;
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
  height: 100dvh;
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

const HeaderRow = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.md};
  width: 100%;
  min-width: 0;
`;

const LogoRow = styled.div`
  flex-shrink: 0;
  font-weight: ${({ theme }) => theme.typography.fontWeight.bold};
`;

const HeaderSearchRegion = styled.div`
  flex: 1 1 auto;
  min-width: 0;
  display: flex;
  justify-content: center;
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

function bookNameOf(bookId: string): string {
  return FIXTURE_BOOKS.find((book) => book.id === bookId)?.name ?? '';
}

function isWritable(bookId: string): boolean {
  return FIXTURE_BOOKS.find((book) => book.id === bookId)?.writable !== false;
}

function primaryEmail(contact: ContactRef): string | undefined {
  const emails = contact.emails ?? [];
  return (emails.find((email) => email.preferred) ?? emails[0])?.value;
}

function secondaryLine(contact: ContactRef, showBook: boolean): string | undefined {
  const base =
    contact.kind === 'group'
      ? `${contact.memberCount ?? 0} members`
      : (primaryEmail(contact) ?? contact.organization);
  if (!showBook) return base;
  const book = bookNameOf(contact.bookId);
  return base ? `${base} · ${book}` : book;
}

function matchesQuery(contact: ContactRef, query: string): boolean {
  if (!query) return true;
  const haystack = [
    contact.displayName,
    contact.organization ?? '',
    ...(contact.emails ?? []).map((email) => email.value),
  ]
    .join(' ')
    .toLowerCase();
  return haystack.includes(query);
}

/**
 * Composed webmail address book shell for Storybook demos (P0/P1).
 * NavRail + WebmailLayout with AddressBookSidebar, a contact list and a detail pane.
 */
export function WebmailAddressBook({
  empty = false,
  initialBookId = DEFAULT_BOOK_ID,
  showNavRail = true,
  activeModuleId = 'contacts',
  onModuleSelect,
  onCreateContact,
}: WebmailAddressBookProps) {
  const isMobile = useMediaQuery(`(max-width: ${breakpoints.lg})`);
  const [bookId, setBookId] = useState(initialBookId);
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [booksOpen, setBooksOpen] = useState(false);

  const bookContacts = useMemo(() => {
    if (empty) return [];
    return FIXTURE_CONTACTS.filter(
      (contact) => bookId === ALL_CONTACTS_ID || contact.bookId === bookId,
    );
  }, [bookId, empty]);

  const visibleContacts = useMemo(() => {
    const query = search.trim().toLowerCase();
    return bookContacts.filter((contact) => matchesQuery(contact, query));
  }, [bookContacts, search]);

  const selectedContact = visibleContacts.find((contact) => contact.id === selectedId);
  const showBookLabel = bookId === ALL_CONTACTS_ID;
  const activeBook = FIXTURE_BOOKS.find((book) => book.id === bookId);
  const showReadOnlyBanner = Boolean(activeBook) && !isWritable(bookId);
  const canModifySelected = selectedContact ? isWritable(selectedContact.bookId) : false;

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
            secondary={secondaryLine(contact, showBookLabel)}
            photoUrl={contact.photoUrl}
            isGroup={contact.kind === 'group'}
            selected={contact.id === selectedContact?.id}
            onSelect={setSelectedId}
          />
        ))}
      </div>
    );
  }

  const selectBook = (id: string) => {
    setBookId(id);
    setSelectedId(null);
    setBooksOpen(false);
  };

  const sidebar = (
    <AddressBookSidebar
      books={FIXTURE_BOOKS}
      activeBookId={bookId}
      onSelectBook={selectBook}
      onCreateContact={onCreateContact ?? (() => undefined)}
      onCreateBook={() => undefined}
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
            <HeaderRow>
              <LogoRow>Duckmail</LogoRow>
              <HeaderSearchRegion>
                <WebmailSearchBar
                  value={search}
                  onChange={setSearch}
                  inputProps={{ placeholder: 'Search contacts', 'aria-label': 'Search contacts' }}
                />
              </HeaderSearchRegion>
              <WebmailProfileMenu
                activeProfileName="Personal"
                activeProfileId="personal"
                profiles={PROFILES}
              />
            </HeaderRow>
          }
          sidebar={sidebar}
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
                <WebmailProfileMenu
                  activeProfileName="Personal"
                  activeProfileId="personal"
                  profiles={PROFILES}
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
                  memberCount={selectedContact.memberCount}
                  bookName={bookNameOf(selectedContact.bookId)}
                  onBack={() => setSelectedId(null)}
                  onCompose={() => undefined}
                  onEdit={canModifySelected ? () => undefined : undefined}
                  onDelete={canModifySelected ? () => undefined : undefined}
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
