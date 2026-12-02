import { useMemo, useState } from 'react';
import styled from 'styled-components';
import { breakpoints, media } from '../../tokens/breakpoints';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import { Alert } from '../Alert';
import { BrandIcon } from '../Header';
import { ModuleBottomNav } from '../ModuleBottomNav';
import { NavRail } from '../NavRail';
import type { NavRailItem } from '../NavRail';
import { SieveFilterFormModal } from '../SieveFilterForm';
import { WebmailLayout } from '../WebmailLayout';
import { MailFolderTree } from '../MailFolderTree';
import type { MailFolderTreeItem } from '../MailFolderTree';
import { MailMessageList } from '../MailMessageList';
import type { MailMessageListItem } from '../MailMessageList';
import { WebmailSearchBar } from '../WebmailSearchBar';
import { WebmailProfileMenu } from '../WebmailProfileMenu';
import { MessageActionsSheet } from '../MessageActionsSheet';
import { ComposeEmailModal } from '../ComposeEmailModal';
import { Button } from '../Button';
import { MobileMenu } from '../MobileMenu';
import {
  ArchiveIcon,
  CalendarIcon,
  ChevronDownIcon,
  ContactsIcon,
  DraftIcon,
  FilterIcon,
  InboxIcon,
  MailIcon,
  PencilIcon,
  SendIcon,
  TrashIcon,
} from '../Icons';
import type { SieveFilterRule } from '../WebmailFilters/sieveTypes';
import {
  createEmptyFilterRule,
  createFilterSeedFromMessage,
} from '../WebmailFilters/sieveUtils';
import {
  FIXTURE_SIEVE_FOLDERS,
  FIXTURE_SIEVE_LABELS,
} from '../WebmailFilters/WebmailFilters.fixtures';

export interface WebmailInboxProps {
  /** When true, the message list renders empty regardless of folder. */
  empty?: boolean;
  /** Initially selected folder id. */
  initialFolderId?: string;
  /** When false, omit the built-in module NavRail / ModuleBottomNav (app shell provides it). Default true. */
  showNavRail?: boolean;
  /** Active module id when `showNavRail` is true. Defaults to `mail`. */
  activeModuleId?: string;
  /** Called when a module nav item (`mail | calendar | contacts | filters`) is selected. */
  onModuleSelect?: (id: string) => void;
  /** Optional callback fired when the user creates a Sieve rule via "Filter messages like this…". */
  onCreateFilterRule?: (rule: SieveFilterRule) => void;
}

const NAV_ITEMS: NavRailItem[] = [
  { id: 'mail', label: 'Mail', icon: <MailIcon size={20} /> },
  { id: 'calendar', label: 'Calendar', icon: <CalendarIcon size={20} /> },
  { id: 'contacts', label: 'Contacts', icon: <ContactsIcon size={20} /> },
  { id: 'filters', label: 'Filters', icon: <FilterIcon size={20} /> },
];

type MockMessage = MailMessageListItem & {
  folderId: string;
  unread?: boolean;
  starred?: boolean;
};

const FOLDERS: Array<{
  id: string;
  name: string;
  unread?: number;
  Icon: typeof InboxIcon;
}> = [
  { id: 'inbox', name: 'Inbox', unread: 5, Icon: InboxIcon },
  { id: 'sent', name: 'Sent', Icon: SendIcon },
  { id: 'drafts', name: 'Drafts', unread: 2, Icon: DraftIcon },
  { id: 'archive', name: 'Archive', Icon: ArchiveIcon },
  { id: 'trash', name: 'Trash', unread: 1, Icon: TrashIcon },
];

const PROFILES = [
  { id: 'personal', name: 'Personal', signedIn: true },
  { id: 'work', name: 'Work', signedIn: false },
];

const MOCK_MESSAGES: MockMessage[] = [
  {
    id: 'm1',
    folderId: 'inbox',
    sender: 'Maya Chen',
    senderEmail: 'maya@atelier.studio',
    subject: 'Saturday market plan',
    preview: 'I grabbed the last two jars of honey — want me to save one for you?',
    dateLabel: 'Today',
    receivedDateLabel: 'Today, 9:14 AM',
    recipient: 'you@mailduck.io',
    unread: true,
    starred: true,
    bodyPreview:
      'Morning!\n\nI grabbed the last two jars of honey from the stall near the fountain. Want me to save one for you, or should I leave both for the kitchen?\n\nAlso — are we still meeting at 11 by the flower stand?\n\nMaya',
  },
  {
    id: 'm2',
    folderId: 'inbox',
    sender: 'Bank of Harbor',
    senderEmail: 'alerts@bankofharbor.com',
    subject: 'Your statement is ready',
    preview: 'February statement for account ending 4821 is available.',
    dateLabel: 'Today',
    receivedDateLabel: 'Today, 7:02 AM',
    recipient: 'you@mailduck.io',
    unread: true,
    hasAttachments: true,
    attachments: [{ id: 'stmt', name: 'statement-feb.pdf', size: '214 KB' }],
    bodyPreview:
      'Your February statement for account ending 4821 is ready to view.\n\nNo action is required unless you notice something unexpected.',
  },
  {
    id: 'm3',
    folderId: 'inbox',
    sender: 'Noah Patel',
    senderEmail: 'noah.patel@gmail.com',
    subject: 'Photos from the cabin',
    preview: 'Finally sorted the weekend shots — link inside.',
    dateLabel: 'Yesterday',
    receivedDateLabel: 'Yesterday, 8:41 PM',
    recipient: 'you@mailduck.io',
    unread: true,
    hasAttachments: true,
    attachments: [{ id: 'zip', name: 'cabin-weekend.zip', size: '18 MB' }],
    bodyPreview:
      'Took me a week, but the cabin photos are sorted.\n\nShared album link is in the zip too if you want the originals.\n\nNoah',
  },
  {
    id: 'm4',
    folderId: 'inbox',
    sender: 'Lena Ortiz',
    senderEmail: 'lena@ortiz.family',
    subject: 'Mom’s birthday brunch',
    preview: 'Can you bring the lemon cake again?',
    dateLabel: 'Yesterday',
    receivedDateLabel: 'Yesterday, 1:20 PM',
    recipient: 'you@mailduck.io',
    unread: true,
    starred: true,
    bodyPreview:
      'Hey — brunch is Sunday at 11 at Mom’s.\n\nIf you can bring the lemon cake again that would be perfect. I’ll handle fruit and coffee.\n\nLove, Lena',
  },
  {
    id: 'm5',
    folderId: 'inbox',
    sender: 'City Library',
    senderEmail: 'holds@citylibrary.gov',
    subject: 'Hold ready: The Midnight Library',
    preview: 'Your hold is ready for pickup through Thursday.',
    dateLabel: 'Mon',
    receivedDateLabel: 'Mon, 4:05 PM',
    recipient: 'you@mailduck.io',
    unread: true,
    bodyPreview:
      'Good news — The Midnight Library is ready at the Main Branch holds shelf.\n\nPickup deadline: Thursday at closing.',
  },
  {
    id: 'm6',
    folderId: 'inbox',
    sender: 'Chris Alvarez',
    senderEmail: 'chris.alvarez@proton.me',
    subject: 'Re: climbing gym Friday',
    preview: 'I’m free after 6 — does 6:30 still work?',
    dateLabel: 'Mon',
    receivedDateLabel: 'Mon, 11:48 AM',
    recipient: 'you@mailduck.io',
    bodyPreview:
      'Yep, still on for Friday.\n\nI’m free after 6 — does 6:30 still work? I’ll bring the chalk bag this time.',
  },
  {
    id: 'm7',
    folderId: 'inbox',
    sender: 'Spotify',
    senderEmail: 'no-reply@spotify.com',
    subject: 'Your Discover Weekly is ready',
    preview: 'Twelve new tracks based on what you played last week.',
    dateLabel: 'Sun',
    receivedDateLabel: 'Sun, 6:00 AM',
    recipient: 'you@mailduck.io',
    imagesBlocked: true,
    bodyPreview:
      'Your Discover Weekly playlist is ready.\n\nOpen Spotify to listen — we think you’ll like tracks 3 and 9 especially.',
  },
  {
    id: 'm8',
    folderId: 'inbox',
    sender: 'Dr. Rivera’s office',
    senderEmail: 'front@riveradental.com',
    subject: 'Appointment confirmation',
    preview: 'Cleaning on March 4 at 2:30 PM.',
    dateLabel: 'Sat',
    receivedDateLabel: 'Sat, 3:12 PM',
    recipient: 'you@mailduck.io',
    bodyPreview:
      'This confirms your cleaning appointment on March 4 at 2:30 PM.\n\nPlease arrive 10 minutes early with your insurance card.',
  },
  {
    id: 'm9',
    folderId: 'sent',
    sender: 'You',
    senderEmail: 'you@mailduck.io',
    subject: 'Recipe for the stew',
    preview: 'Here’s the version with smoked paprika…',
    dateLabel: 'Yesterday',
    receivedDateLabel: 'Yesterday, 6:55 PM',
    recipient: 'maya@atelier.studio',
    bodyPreview:
      'Here’s the stew recipe with smoked paprika — same as last winter.\n\nLet me know if you want the bread dough notes too.',
  },
  {
    id: 'm10',
    folderId: 'sent',
    sender: 'You',
    senderEmail: 'you@mailduck.io',
    subject: 'Thanks for the cabin invite',
    preview: 'Had a great time — next one’s on me.',
    dateLabel: 'Sun',
    receivedDateLabel: 'Sun, 9:30 AM',
    recipient: 'noah.patel@gmail.com',
    bodyPreview: 'Had a great time at the cabin. Next weekend trip’s on me.',
  },
  {
    id: 'm11',
    folderId: 'drafts',
    sender: 'You',
    senderEmail: 'you@mailduck.io',
    subject: 'Trip packing list',
    preview: '(Draft) Boots, rain jacket, spare charger…',
    dateLabel: 'Today',
    receivedDateLabel: 'Today, 8:01 AM',
    recipient: 'you@mailduck.io',
    unread: true,
    bodyPreview: 'Boots\nRain jacket\nSpare charger\nTrail snacks\nHeadlamp',
  },
  {
    id: 'm12',
    folderId: 'drafts',
    sender: 'You',
    senderEmail: 'you@mailduck.io',
    subject: 'Reply: climbing gym Friday',
    preview: '(Draft) 6:30 works — see you there.',
    dateLabel: 'Mon',
    receivedDateLabel: 'Mon, 12:02 PM',
    recipient: 'chris.alvarez@proton.me',
    unread: true,
    bodyPreview: '6:30 works — see you there.',
  },
  {
    id: 'm13',
    folderId: 'archive',
    sender: 'Landlord',
    senderEmail: 'ops@harborflats.com',
    subject: 'Lease renewal packet',
    preview: 'Attached are the renewal terms for review.',
    dateLabel: 'Feb 12',
    receivedDateLabel: 'Feb 12, 10:00 AM',
    recipient: 'you@mailduck.io',
    hasAttachments: true,
    attachments: [{ id: 'lease', name: 'renewal-2026.pdf', size: '640 KB' }],
    bodyPreview: 'Attached are the renewal terms. Please reply by March 1.',
  },
  {
    id: 'm14',
    folderId: 'trash',
    sender: 'Newsletter Weekly',
    senderEmail: 'digest@newsletters.example',
    subject: '10 gadgets you don’t need',
    preview: 'Sponsored picks this week…',
    dateLabel: 'Feb 8',
    receivedDateLabel: 'Feb 8, 7:00 AM',
    recipient: 'you@mailduck.io',
    unread: true,
    bodyPreview: 'Sponsored picks this week. Unsubscribe at the bottom.',
  },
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

const NoticeBannerWrap = styled.div`
  padding: ${({ theme }) => `${theme.spacing.sm} ${theme.spacing.md} 0`};
`;

const NoticeRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: ${({ theme }) => theme.spacing.sm};
  flex-wrap: wrap;
`;

const LogoRow = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.sm};
  font-weight: ${({ theme }) => theme.typography.fontWeight.bold};
  letter-spacing: 0.2px;
  flex-shrink: 0;
`;

const HeaderRow = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.md};
  width: 100%;
  min-width: 0;
`;

const HeaderSearchRegion = styled.div`
  flex: 1 1 auto;
  min-width: 0;
  display: flex;
  justify-content: center;
`;

const HeaderRight = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.sm};
  flex-shrink: 0;
  margin-left: auto;
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  color: ${({ theme }) => theme.colors.text.secondary};
`;

const EmailChip = styled.span`
  border: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.surface};
  border-radius: ${({ theme }) => theme.borderRadius.full};
  padding: ${({ theme }) => `${theme.spacing.xs} ${theme.spacing.sm}`};
  font-size: ${({ theme }) => theme.typography.fontSize.xs};
  color: ${({ theme }) => theme.colors.text.secondary};
  max-width: 200px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

const FolderNav = styled.nav`
  display: flex;
  flex-direction: column;
  flex: 1 1 auto;
  min-height: 0;
  overflow: hidden;
`;

const FolderScroll = styled.div`
  flex: 1 1 auto;
  min-height: 0;
  overflow-y: auto;
  -webkit-overflow-scrolling: touch;
`;

const SidebarFooter = styled.div`
  flex-shrink: 0;
  padding: ${({ theme }) => theme.spacing.md};
  border-top: 1px solid ${({ theme }) => theme.colors.border};
`;

const ComposeButton = styled(Button)`
  width: 100%;
`;

const MobileBar = styled.button`
  appearance: none;
  border: none;
  background: transparent;
  display: inline-flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.sm};
  flex: 0 1 auto;
  min-width: 0;
  padding: ${({ theme }) => `${theme.spacing.xs} ${theme.spacing.sm}`};
  border-radius: ${({ theme }) => theme.borderRadius.full};
  font-weight: ${({ theme }) => theme.typography.fontWeight.bold};
  font-family: ${({ theme }) => theme.typography.fontFamily.sans};
  font-size: ${({ theme }) => theme.typography.fontSize.md};
  color: ${({ theme }) => theme.colors.text.primary};
  cursor: pointer;

  &:hover {
    background: ${({ theme }) => theme.colors.gray[100]};
  }

  &:focus-visible {
    outline: 3px solid ${({ theme }) => theme.colors.primaryLight};
    outline-offset: 2px;
  }
`;

const FolderList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding-bottom: ${({ theme }) => theme.spacing.md};
`;

const FolderRowButton = styled.button<{ $active?: boolean }>`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: ${({ theme }) => theme.spacing.sm};
  width: 100%;
  box-sizing: border-box;
  padding: ${({ theme }) => `${theme.spacing.sm} ${theme.spacing.md}`};
  border-radius: ${({ theme }) => theme.borderRadius.lg};
  border: 1px solid transparent;
  background: ${({ theme, $active }) =>
    $active ? theme.colors.primaryLight : 'transparent'};
  color: ${({ theme, $active }) =>
    $active ? theme.colors.primaryDark : theme.colors.text.primary};
  font-family: inherit;
  font-size: ${({ theme }) => theme.typography.fontSize.md};
  font-weight: ${({ theme, $active }) =>
    $active ? theme.typography.fontWeight.bold : theme.typography.fontWeight.medium};
  cursor: pointer;
  text-align: left;

  &:hover {
    background: ${({ theme, $active }) =>
      $active ? theme.colors.primaryLight : theme.colors.gray[100]};
  }
`;

const FolderRowLabel = styled.span`
  display: inline-flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.sm};
`;

const FolderRowCount = styled.span`
  font-size: ${({ theme }) => theme.typography.fontSize.xs};
  color: ${({ theme }) => theme.colors.text.secondary};
`;

const MobileDock = styled(Button)`
  width: 48px;
  height: 48px;
  min-width: 48px;
  padding: 0;
  border-radius: 50%;
`;

/**
 * Composed webmail inbox shell for Storybook demos.
 * Mirrors duckwebmail’s folder sidebar + accordion-in-list organization.
 */
export function WebmailInbox({
  empty = false,
  initialFolderId = 'inbox',
  showNavRail = true,
  activeModuleId = 'mail',
  onModuleSelect,
  onCreateFilterRule,
}: WebmailInboxProps) {
  const isMobile = useMediaQuery(`(max-width: ${breakpoints.lg})`);
  const [folderId, setFolderId] = useState(initialFolderId);
  const [folderFilter, setFolderFilter] = useState('');
  const [search, setSearch] = useState('');
  const [searchBody, setSearchBody] = useState(false);
  const [starredOnly, setStarredOnly] = useState(false);
  const [expandedMessageId, setExpandedMessageId] = useState<string | null>(null);
  const [actionsMessageId, setActionsMessageId] = useState<string | null>(null);
  const [composeOpen, setComposeOpen] = useState(false);
  const [mobileFoldersOpen, setMobileFoldersOpen] = useState(false);
  const [filterModalOpen, setFilterModalOpen] = useState(false);
  const [filterDraft, setFilterDraft] = useState<SieveFilterRule>(() =>
    createEmptyFilterRule('inbox-rule'),
  );
  const [createdRuleName, setCreatedRuleName] = useState('');
  const [composeDraft, setComposeDraft] = useState({
    to: '',
    cc: '',
    bcc: '',
    subject: '',
    message: '',
    showCc: false,
    showBcc: false,
  });

  const [messages, setMessages] = useState(() =>
    MOCK_MESSAGES.map((m) => ({
      ...m,
      unread: Boolean(m.unread),
      starred: Boolean(m.starred),
    })),
  );

  const activeFolder = FOLDERS.find((f) => f.id === folderId) ?? FOLDERS[0];

  const folderItems: MailFolderTreeItem[] = FOLDERS.map((folder) => ({
    id: folder.id,
    name: folder.name,
    unread: folder.unread,
    active: folder.id === folderId,
    icon: <folder.Icon size={18} />,
    acceptsDrops: folder.id !== 'sent' && folder.id !== 'drafts',
  }));

  const visibleMessages = useMemo(() => {
    if (empty) return [];
    const query = search.trim().toLowerCase();
    return messages.filter((message) => {
      if (message.folderId !== folderId) return false;
      if (starredOnly && !message.starred) return false;
      if (!query) return true;
      return (
        message.subject.toLowerCase().includes(query) ||
        message.sender.toLowerCase().includes(query) ||
        (message.senderEmail?.toLowerCase().includes(query) ?? false)
      );
    });
  }, [empty, folderId, messages, search, starredOnly]);

  const listItems: MailMessageListItem[] = visibleMessages.map((message) => {
    const { folderId: ignoredFolderId, ...row } = message;
    void ignoredFolderId;
    return row;
  });

  const actionsMessage = messages.find((m) => m.id === actionsMessageId);

  const openCompose = () => {
    setComposeDraft({
      to: '',
      cc: '',
      bcc: '',
      subject: '',
      message: '',
      showCc: false,
      showBcc: false,
    });
    setComposeOpen(true);
  };

  const handleToggleExpanded = (id: string) => {
    setExpandedMessageId((current) => (current === id ? null : id));
    setMessages((prev) =>
      prev.map((message) =>
        message.id === id ? { ...message, unread: false } : message,
      ),
    );
  };

  const handleToggleStar = (id: string) => {
    setMessages((prev) =>
      prev.map((message) =>
        message.id === id ? { ...message, starred: !message.starred } : message,
      ),
    );
  };

  const handleSelectFolder = (id: string) => {
    setFolderId(id);
    setExpandedMessageId(null);
    setActionsMessageId(null);
  };

  return (
    <Frame>
      {showNavRail ? (
        <RailSlot>
          <NavRail
            items={NAV_ITEMS}
            activeId={activeModuleId}
            onSelect={(id) => onModuleSelect?.(id)}
            logo={
              <BrandIcon
                src="/favicon-32x32.png"
                alt=""
                style={{ width: 32, height: 32 }}
              />
            }
          />
        </RailSlot>
      ) : null}

      <Main>
        <WebmailLayout
          header={
            <HeaderRow>
              <LogoRow>
                {!showNavRail ? (
                  <BrandIcon
                    src="/favicon-32x32.png"
                    alt=""
                    style={{ width: 24, height: 24 }}
                  />
                ) : null}
                <span>Duckmail</span>
              </LogoRow>
              <HeaderSearchRegion>
                <WebmailSearchBar
                  value={search}
                  onChange={setSearch}
                  searchIncludeBody={searchBody}
                  onSearchIncludeBodyChange={setSearchBody}
                  showStarredOnly={starredOnly}
                  onShowStarredOnlyChange={setStarredOnly}
                  inputProps={{ placeholder: 'Search mail' }}
                />
              </HeaderSearchRegion>
              <HeaderRight>
                <EmailChip>you@mailduck.io</EmailChip>
                <WebmailProfileMenu
                  activeProfileName="Personal"
                  activeProfileId="personal"
                  profiles={PROFILES}
                />
              </HeaderRight>
            </HeaderRow>
          }
          sidebar={
            <FolderNav aria-label="Folders">
              <FolderScroll>
                <MailFolderTree
                  items={folderItems}
                  folderFilterValue={folderFilter}
                  onFolderFilterChange={setFolderFilter}
                  onSelect={handleSelectFolder}
                />
              </FolderScroll>
              <SidebarFooter>
                <ComposeButton type="button" variant="primary" onClick={openCompose}>
                  <PencilIcon size={16} />
                  Compose
                </ComposeButton>
              </SidebarFooter>
            </FolderNav>
          }
        mobileTopbar={
          <>
            <MobileBar
              type="button"
              aria-haspopup="dialog"
              aria-expanded={mobileFoldersOpen}
              aria-label={`Switch folder. Current: ${activeFolder.name}`}
              onClick={() => setMobileFoldersOpen(true)}
            >
              <BrandIcon
                src="/favicon-32x32.png"
                alt=""
                style={{ width: 20, height: 20, flexShrink: 0 }}
              />
              <span
                style={{
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {activeFolder.name}
              </span>
              {typeof activeFolder.unread === 'number' ? (
                <span style={{ flexShrink: 0, opacity: 0.7 }}>
                  ({activeFolder.unread})
                </span>
              ) : null}
              <ChevronDownIcon size={16} />
            </MobileBar>
            <WebmailProfileMenu
              activeProfileName="Personal"
              activeProfileId="personal"
              profiles={PROFILES}
            />
            <MobileMenu
              open={mobileFoldersOpen}
              onClose={() => setMobileFoldersOpen(false)}
              title="Switch folder"
            >
              <FolderList>
                {FOLDERS.map((folder) => {
                  const Icon = folder.Icon;
                  const active = folder.id === folderId;
                  return (
                    <FolderRowButton
                      key={folder.id}
                      type="button"
                      $active={active}
                      onClick={() => {
                        handleSelectFolder(folder.id);
                        setMobileFoldersOpen(false);
                      }}
                    >
                      <FolderRowLabel>
                        <Icon size={20} />
                        {folder.name}
                      </FolderRowLabel>
                      {typeof folder.unread === 'number' ? (
                        <FolderRowCount>{folder.unread}</FolderRowCount>
                      ) : null}
                    </FolderRowButton>
                  );
                })}
              </FolderList>
            </MobileMenu>
          </>
        }
        composeSlot={
          <MobileDock
            type="button"
            variant="primary"
            aria-label="Compose"
            onClick={openCompose}
          >
            <PencilIcon size={22} />
          </MobileDock>
        }
        footer={
          <>
            <span style={{ fontWeight: 700 }}>Space used: 286 MB / 5 GB</span>
            <span>&copy; {new Date().getFullYear()} mail-duck.com</span>
          </>
        }
      >
        {createdRuleName ? (
          <NoticeBannerWrap>
            <Alert variant="success">
              <NoticeRow>
                <span>Created Sieve filter &ldquo;{createdRuleName}&rdquo;.</span>
                {onModuleSelect ? (
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => onModuleSelect('filters')}
                  >
                    Open Filters
                  </Button>
                ) : null}
              </NoticeRow>
            </Alert>
          </NoticeBannerWrap>
        ) : null}
        <MailMessageList
          messages={listItems}
          expandedMessageId={expandedMessageId}
          onToggleExpanded={handleToggleExpanded}
          onToggleStar={handleToggleStar}
          onOpenActions={setActionsMessageId}
          emptyTitle={
            empty
              ? `${activeFolder.name} is empty`
              : search
                ? 'No matching messages'
                : `${activeFolder.name} is empty`
          }
          emptyDescription={
            empty || (!search && visibleMessages.length === 0)
              ? 'Messages you keep here will show up in this list.'
              : 'Try a different search or clear filters.'
          }
        />
      </WebmailLayout>
      </Main>

      {showNavRail && isMobile ? (
        <ModuleBottomNav
          items={NAV_ITEMS}
          activeId={activeModuleId}
          onSelect={(id) => onModuleSelect?.(id)}
        />
      ) : null}

      <MessageActionsSheet
        open={Boolean(actionsMessage)}
        subject={actionsMessage?.subject ?? ''}
        starred={actionsMessage?.starred}
        unread={actionsMessage?.unread}
        onClose={() => setActionsMessageId(null)}
        onToggleStar={() => {
          if (actionsMessageId) handleToggleStar(actionsMessageId);
        }}
        onToggleUnread={() => {
          if (!actionsMessageId) return;
          setMessages((prev) =>
            prev.map((message) =>
              message.id === actionsMessageId
                ? { ...message, unread: !message.unread }
                : message,
            ),
          );
        }}
        onArchive={() => {
          if (!actionsMessageId) return;
          setMessages((prev) => prev.filter((m) => m.id !== actionsMessageId));
          if (expandedMessageId === actionsMessageId) setExpandedMessageId(null);
        }}
        onMove={() => undefined}
        onCreateFilter={() => {
          if (!actionsMessage) return;
          const fromHeader = actionsMessage.senderEmail
            ? `${actionsMessage.sender} <${actionsMessage.senderEmail}>`
            : actionsMessage.sender;
          setFilterDraft(
            createFilterSeedFromMessage({
              from: fromHeader,
              subject: actionsMessage.subject,
            }),
          );
          setFilterModalOpen(true);
        }}
        onDelete={() => {
          if (!actionsMessageId) return;
          setMessages((prev) => prev.filter((m) => m.id !== actionsMessageId));
          if (expandedMessageId === actionsMessageId) setExpandedMessageId(null);
        }}
        onReply={() => undefined}
        onForward={() => undefined}
        onDownloadSource={() => undefined}
      />

      <SieveFilterFormModal
        open={filterModalOpen}
        title="Create filter from message"
        submitLabel="Create filter"
        value={filterDraft}
        folders={FIXTURE_SIEVE_FOLDERS}
        labels={FIXTURE_SIEVE_LABELS}
        onChange={setFilterDraft}
        onSubmit={() => {
          setFilterModalOpen(false);
          setCreatedRuleName(filterDraft.name);
          onCreateFilterRule?.(filterDraft);
        }}
        onCancel={() => setFilterModalOpen(false)}
      />

      <ComposeEmailModal
        open={composeOpen}
        fromEmail="you@mailduck.io"
        fromAccountLabel="Personal"
        to={composeDraft.to}
        cc={composeDraft.cc}
        bcc={composeDraft.bcc}
        subject={composeDraft.subject}
        message={composeDraft.message}
        showCc={composeDraft.showCc}
        showBcc={composeDraft.showBcc}
        fontFamilyLabel="Font"
        fontSizeLabel="Size"
        onChangeTo={(value) => setComposeDraft((d) => ({ ...d, to: value }))}
        onChangeCc={(value) => setComposeDraft((d) => ({ ...d, cc: value }))}
        onChangeBcc={(value) => setComposeDraft((d) => ({ ...d, bcc: value }))}
        onChangeSubject={(value) =>
          setComposeDraft((d) => ({ ...d, subject: value }))
        }
        onChangeMessage={(value) =>
          setComposeDraft((d) => ({ ...d, message: value }))
        }
        onToggleCc={() =>
          setComposeDraft((d) => ({ ...d, showCc: !d.showCc }))
        }
        onToggleBcc={() =>
          setComposeDraft((d) => ({ ...d, showBcc: !d.showBcc }))
        }
        onSend={() => setComposeOpen(false)}
        onCancel={() => setComposeOpen(false)}
      />
    </Frame>
  );
}
