import type { Meta, StoryObj } from '@storybook/react';
import type { ReactNode } from 'react';
import { useState } from 'react';
import styled from 'styled-components';
import { breakpoints, media } from '../../tokens/breakpoints';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import { Button } from '../Button';
import { WebmailLayout } from './WebmailLayout';
import { BrandIcon } from '../Header';
import { MailFolderTree } from '../MailFolderTree';
import { MailMessageRow } from '../MailMessageRow';
import { ModuleBottomNav } from '../ModuleBottomNav';
import { NavRail } from '../NavRail';
import type { NavRailItem } from '../NavRail';
import { WebmailAddressBook } from '../WebmailAddressBook';
import { WebmailCalendar } from '../WebmailCalendar';
import { WebmailFilters } from '../WebmailFilters';
import { WebmailSearchBar } from '../WebmailSearchBar';
import { WebmailProfileMenu } from '../WebmailProfileMenu';
import { MobileMenu } from '../MobileMenu';
import {
  ArchiveIcon,
  CalendarIcon,
  ChevronDownIcon,
  ContactsIcon,
  DraftIcon,
  FilterIcon,
  FolderIcon,
  InboxIcon,
  MailIcon,
  PencilIcon,
  SendIcon,
  TrashIcon,
} from '../Icons';
import type { MailSwipeAction } from '../MailMessageRow';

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

/** Search sits in the middle band; logo stays left. */
const HeaderSearchRegion = styled.div`
  flex: 1 1 auto;
  min-width: 0;
  display: flex;
  justify-content: center;
`;

/** Email + profile — pinned to the top-right of the header. */
const HeaderRight = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.sm};
  flex-shrink: 0;
  margin-left: auto;
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  color: ${({ theme }) => theme.colors.text.secondary};
`;

const EmailChip = styled.button`
  border: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.surface};
  border-radius: ${({ theme }) => theme.borderRadius.full};
  padding: ${({ theme }) => `${theme.spacing.xs} ${theme.spacing.sm}`};
  font-size: ${({ theme }) => theme.typography.fontSize.xs};
  color: ${({ theme }) => theme.colors.text.secondary};
  cursor: pointer;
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
  transition: background ${({ theme }) => theme.transitions.fast};

  &:hover {
    background: ${({ theme }) => theme.colors.gray[100]};
  }

  &:focus-visible {
    outline: 3px solid ${({ theme }) => theme.colors.primaryLight};
    outline-offset: 2px;
  }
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

const FolderList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding-bottom: ${({ theme }) => theme.spacing.md};
`;

const MobileDock = styled.button`
  width: 48px;
  height: 48px;
  padding: 0;
  border-radius: 50%;
  border: none;
  background: ${({ theme }) => theme.colors.primary};
  color: #fff;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-family: ${({ theme }) => theme.typography.fontFamily.sans};
  box-shadow: ${({ theme }) => theme.shadows.lg};
  cursor: pointer;

  &:hover {
    filter: brightness(0.96);
  }
`;

type MobileFolder = {
  id: string;
  name: string;
  unread?: number;
  Icon: React.ComponentType<{ size?: number | string }>;
};

const mobileFolders: MobileFolder[] = [
  { id: 'inbox', name: 'Inbox', unread: 128, Icon: InboxIcon },
  { id: 'support', name: 'Support', unread: 1, Icon: FolderIcon },
  { id: 'sent', name: 'Sent', Icon: SendIcon },
  { id: 'drafts', name: 'Drafts', unread: 1, Icon: DraftIcon },
  { id: 'archive', name: 'Archive', Icon: ArchiveIcon },
  { id: 'trash', name: 'Trash', Icon: TrashIcon },
];

const profileList = [
  { id: 'p1', name: 'Work', signedIn: true },
  { id: 'p2', name: 'Personal', signedIn: false },
];

type DemoState = {
  search: string;
  setSearch: (v: string) => void;
  searchBody: boolean;
  setSearchBody: (v: boolean) => void;
  starredOnly: boolean;
  setStarredOnly: (v: boolean) => void;
  folderFilter: string;
  setFolderFilter: (v: string) => void;
};

function useWebmailDemoState(): DemoState {
  const [search, setSearch] = useState('');
  const [searchBody, setSearchBody] = useState(false);
  const [starredOnly, setStarredOnly] = useState(false);
  const [folderFilter, setFolderFilter] = useState('');
  return {
    search,
    setSearch,
    searchBody,
    setSearchBody,
    starredOnly,
    setStarredOnly,
    folderFilter,
    setFolderFilter,
  };
}

function SampleHeader({
  search,
  setSearch,
  searchBody,
  setSearchBody,
  starredOnly,
  setStarredOnly,
}: DemoState) {
  return (
    <HeaderRow>
      <LogoRow>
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
        />
      </HeaderSearchRegion>
      <HeaderRight>
        <EmailChip type="button">user@mailduck.io</EmailChip>
        <WebmailProfileMenu
          activeProfileName="Work"
          activeProfileId="p1"
          profiles={profileList}
        />
      </HeaderRight>
    </HeaderRow>
  );
}

function SampleSidebar({
  folderFilter,
  setFolderFilter,
  onDropMessage,
}: DemoState & { onDropMessage?: (folderId: string, messageId: string) => void }) {
  const items = [
    { id: 'inbox', name: 'Inbox', unread: 3, active: true, hasChildren: true, expanded: true, icon: <InboxIcon size={18} /> },
    { id: 'support', name: 'Support', depth: 1, unread: 1, hasChildren: true, expanded: true, icon: <FolderIcon size={18} /> },
    { id: 'tickets', name: 'Tickets', depth: 2, unread: 4, icon: <FolderIcon size={18} /> },
    { id: 'billing', name: 'Billing', depth: 1, icon: <FolderIcon size={18} /> },
    { id: 'sent', name: 'Sent', acceptsDrops: false, icon: <SendIcon size={18} /> },
    { id: 'drafts', name: 'Drafts', unread: 1, acceptsDrops: false, icon: <DraftIcon size={18} /> },
    { id: 'archive', name: 'Archive', hasChildren: true, expanded: false, icon: <ArchiveIcon size={18} /> },
  ];
  return (
    <FolderNav aria-label="Folders">
      <FolderScroll>
        <MailFolderTree
          items={items}
          folderFilterValue={folderFilter}
          onFolderFilterChange={setFolderFilter}
          onDropMessage={onDropMessage}
        />
      </FolderScroll>
      <SidebarFooter>
        <Button type="button" variant="primary" style={{ width: '100%' }}>
          <PencilIcon size={16} />
          Compose
        </Button>
      </SidebarFooter>
    </FolderNav>
  );
}

type SampleMessage = {
  id: string;
  from: string;
  fromEmail?: string;
  subject: string;
  preview: string;
  date: string;
  receivedDate?: string;
  recipient?: string;
  unread?: boolean;
  starred?: boolean;
  hasAttachments?: boolean;
  attachments?: { id: string; name: string; size?: string }[];
  imagesBlocked?: boolean;
  body?: string;
};

const sampleMessages: SampleMessage[] = [
  {
    id: 'alice',
    from: 'Alice Johnson',
    fromEmail: 'alice@mailduck.io',
    subject: 'Quarterly report is ready',
    preview: 'Hi, please find the Q4 report attached.',
    date: 'Mar 14',
    receivedDate: '3/14/2026, 9:32 AM',
    recipient: 'Personal',
    unread: true,
    starred: true,
    hasAttachments: true,
    attachments: [{ id: 'q4', name: 'Q4-report.pdf', size: '482 KB' }],
    body: 'Hi! Please find the Q4 report attached. Let me know if you have any questions before our Monday review.',
  },
  {
    id: 'bob',
    from: 'Bob Smith',
    subject: 'Meeting tomorrow at 10am',
    preview: 'Just a reminder about standup.',
    date: 'Mar 14',
    unread: true,
    body: 'Quick reminder: standup at 10am in the usual room.',
  },
  {
    id: 'carol',
    from: 'Spacemail Team',
    fromEmail: 'hello@spacemail.com',
    subject: 'Get started with Spacemail',
    preview: 'Set your password, personalize your account, and more.',
    date: 'Jun 12',
    receivedDate: '6/12/2025, 5:30 PM',
    recipient: 'Personal',
    imagesBlocked: true,
    body:
      "You've successfully created your Spacemail account! Time to add the finishing touches and send your first email.\n\n1. Enable 2FA and update password\n\nFirst, review your security settings. Click Settings and find the Security Center box (or just click below). Here, you can enable two-factor authentication (2FA), review trusted devices, and rotate your password.",
  },
  {
    id: 'dave',
    from: 'Dave Wilson',
    subject: 'Weekend plans?',
    preview: 'Hey! Are you free Saturday...',
    date: 'Mar 12',
    body: 'Hey! Want to catch up Saturday afternoon?',
  },
  {
    id: 'ops',
    from: 'Mail Delivery Subsystem',
    fromEmail: 'MAILER-DAEMON@domain.ote',
    subject: 'Warning: Delay in message delivery',
    preview:
      'There was a temporary problem delivering your message to the following recipients...',
    date: 'Dec 20',
    receivedDate: '12/20/2025, 2:58 PM',
    recipient: 'Personal',
    hasAttachments: true,
    attachments: [{ id: 'eml', name: 'eml-1.eml', size: '2 B' }],
    body:
      'There was a temporary problem delivering your message to the following recipients:\n\n<pretosync@gmail.com> (connection to "alt4.gmail-smtp-in.l.google.com" failed: I/O error: Network is unreachable (os error 101))',
  },
  {
    id: 'hr',
    from: 'HR',
    subject: 'Policy update',
    preview: 'Please read the attached summary.',
    date: 'Mar 8',
    unread: true,
    hasAttachments: true,
    attachments: [{ id: 'policy', name: 'policy.pdf', size: '120 KB' }],
    body: 'Please read the attached policy summary by end of week.',
  },
];

function SampleMessages({
  hiddenIds,
}: {
  hiddenIds?: Record<string, string | undefined>;
}) {
  const [expandedId, setExpandedId] = useState<string | null>('carol');
  const [starredIds, setStarredIds] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(sampleMessages.map((m) => [m.id, Boolean(m.starred)])),
  );
  const [unreadIds, setUnreadIds] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(sampleMessages.map((m) => [m.id, Boolean(m.unread)])),
  );
  const [imagesLoadedIds, setImagesLoadedIds] = useState<Record<string, boolean>>({});

  const visibleMessages = sampleMessages.filter((m) => !hiddenIds?.[m.id]);

  return (
    <div>
      {visibleMessages.map((m) => {
        const expanded = expandedId === m.id;
        const starred = Boolean(starredIds[m.id]);
        const unread = Boolean(unreadIds[m.id]);

        const swipeActionsLeft: MailSwipeAction[] = [
          {
            id: 'mark',
            label: unread ? 'Read' : 'Unread',
            icon: MailIcon,
            tone: 'primary',
            onActivate: () => setUnreadIds((prev) => ({ ...prev, [m.id]: !unread })),
          },
        ];
        const swipeActionsRight: MailSwipeAction[] = [
          {
            id: 'archive',
            label: 'Archive',
            icon: ArchiveIcon,
            tone: 'default',
            onActivate: () => undefined,
          },
          {
            id: 'delete',
            label: 'Delete',
            icon: TrashIcon,
            tone: 'danger',
            onActivate: () => undefined,
          },
        ];

        return (
          <MailMessageRow
            key={m.id}
            messageId={m.id}
            sender={m.from}
            senderEmail={m.fromEmail}
            subject={m.subject}
            preview={m.preview}
            dateLabel={m.date}
            recipient={m.recipient}
            receivedDateLabel={m.receivedDate}
            unread={unread}
            starred={starred}
            hasAttachments={m.hasAttachments}
            expanded={expanded}
            attachments={m.attachments}
            imagesBlocked={m.imagesBlocked}
            imagesLoaded={Boolean(imagesLoadedIds[m.id])}
            body={m.body}
            onToggleExpanded={() => setExpandedId(expanded ? null : m.id)}
            onToggleStar={() => setStarredIds((prev) => ({ ...prev, [m.id]: !starred }))}
            onLoadImages={() =>
              setImagesLoadedIds((prev) => ({ ...prev, [m.id]: true }))
            }
            swipeActionsLeft={swipeActionsLeft}
            swipeActionsRight={swipeActionsRight}
          />
        );
      })}
    </div>
  );
}

function SampleFooter() {
  return (
    <>
      <span style={{ fontWeight: 700 }}>Space used: 42 MB / 1 GB</span>
      <span>&copy; {new Date().getFullYear()} mail-duck.com</span>
    </>
  );
}

function SampleMobileTopbar() {
  const [open, setOpen] = useState(false);
  const [activeFolderId, setActiveFolderId] = useState('inbox');
  const activeFolder = mobileFolders.find((folder) => folder.id === activeFolderId) ?? mobileFolders[0];

  return (
    <>
      <MobileBar
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={`Switch folder. Current: ${activeFolder.name}`}
        onClick={() => setOpen(true)}
      >
        <BrandIcon src="/favicon-32x32.png" alt="" style={{ width: 20, height: 20, flexShrink: 0 }} />
        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {activeFolder.name}
        </span>
        {typeof activeFolder.unread === 'number' ? (
          <span style={{ flexShrink: 0, color: 'inherit', opacity: 0.7 }}>
            ({activeFolder.unread})
          </span>
        ) : null}
        <ChevronDownIcon size={16} />
      </MobileBar>
      <WebmailProfileMenu
        activeProfileName="Work"
        activeProfileId="p1"
        profiles={profileList}
      />
      <MobileMenu
        open={open}
        onClose={() => setOpen(false)}
        title="Switch folder"
      >
        <FolderList>
          {mobileFolders.map((folder) => {
            const Icon = folder.Icon;
            const active = folder.id === activeFolderId;
            return (
              <FolderRowButton
                key={folder.id}
                type="button"
                $active={active}
                onClick={() => {
                  setActiveFolderId(folder.id);
                  setOpen(false);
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
  );
}

function SampleComposeDock() {
  return (
    <MobileDock type="button" aria-label="Compose">
      <PencilIcon size={22} />
    </MobileDock>
  );
}

const meta: Meta<typeof WebmailLayout> = {
  title: 'Layouts/WebmailLayout',
  component: WebmailLayout,
  parameters: { layout: 'fullscreen' },
};

export default meta;
type Story = StoryObj<typeof WebmailLayout>;

const STORY_NAV_ITEMS: NavRailItem[] = [
  { id: 'mail', label: 'Mail', icon: <MailIcon size={20} /> },
  { id: 'calendar', label: 'Calendar', icon: <CalendarIcon size={20} /> },
  { id: 'contacts', label: 'Contacts', icon: <ContactsIcon size={20} /> },
  { id: 'filters', label: 'Filters', icon: <FilterIcon size={20} /> },
];

const StoryFrame = styled.div`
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

const StoryRailSlot = styled.div`
  flex: 0 0 auto;
  height: 100%;

  ${media.mobile} {
    display: none;
  }
`;

const StoryMain = styled.div`
  flex: 1 1 0;
  min-width: 0;
  min-height: 0;
  overflow: hidden;
  display: flex;
  flex-direction: column;
`;

function WebmailStoryShell({
  header,
  sidebar,
  footer,
  mobileTopbar,
  composeSlot,
  children,
}: {
  header?: ReactNode;
  sidebar: ReactNode;
  footer?: ReactNode;
  mobileTopbar?: ReactNode;
  composeSlot?: ReactNode;
  children: ReactNode;
}) {
  const isMobile = useMediaQuery(`(max-width: ${breakpoints.lg})`);
  const [moduleId, setModuleId] = useState('mail');

  if (moduleId === 'calendar') {
    return (
      <WebmailCalendar
        activeModuleId="calendar"
        onModuleSelect={setModuleId}
      />
    );
  }
  if (moduleId === 'contacts') {
    return (
      <WebmailAddressBook
        activeModuleId="contacts"
        onModuleSelect={setModuleId}
      />
    );
  }
  if (moduleId === 'filters') {
    return (
      <WebmailFilters
        activeModuleId="filters"
        onModuleSelect={setModuleId}
      />
    );
  }

  return (
    <StoryFrame>
      <StoryRailSlot>
        <NavRail
          items={STORY_NAV_ITEMS}
          activeId="mail"
          onSelect={setModuleId}
          logo={
            <BrandIcon
              src="/favicon-32x32.png"
              alt=""
              style={{ width: 32, height: 32 }}
            />
          }
        />
      </StoryRailSlot>
      <StoryMain>
        <WebmailLayout
          header={header}
          sidebar={sidebar}
          footer={footer}
          mobileTopbar={mobileTopbar}
          composeSlot={composeSlot}
        >
          {children}
        </WebmailLayout>
      </StoryMain>
      {isMobile ? (
        <ModuleBottomNav
          items={STORY_NAV_ITEMS}
          activeId="mail"
          onSelect={setModuleId}
        />
      ) : null}
    </StoryFrame>
  );
}

export const Default: Story = {
  render: function WebmailDefaultStory() {
    const demo = useWebmailDemoState();
    const [moved, setMoved] = useState<Record<string, string | undefined>>({});
    const handleDrop = (folderId: string, messageId: string) => {
      setMoved((prev) => ({ ...prev, [messageId]: folderId }));
    };
    return (
      <WebmailStoryShell
        header={<SampleHeader {...demo} />}
        sidebar={<SampleSidebar {...demo} onDropMessage={handleDrop} />}
        footer={<SampleFooter />}
        mobileTopbar={<SampleMobileTopbar />}
        composeSlot={<SampleComposeDock />}
      >
        <SampleMessages hiddenIds={moved} />
      </WebmailStoryShell>
    );
  },
};

export const DesktopOnly: Story = {
  render: function WebmailDesktopOnlyStory() {
    const demo = useWebmailDemoState();
    const [moved, setMoved] = useState<Record<string, string | undefined>>({});
    const handleDrop = (folderId: string, messageId: string) => {
      setMoved((prev) => ({ ...prev, [messageId]: folderId }));
    };
    return (
      <WebmailStoryShell
        header={<SampleHeader {...demo} />}
        sidebar={<SampleSidebar {...demo} onDropMessage={handleDrop} />}
        footer={<SampleFooter />}
      >
        <SampleMessages hiddenIds={moved} />
      </WebmailStoryShell>
    );
  },
};

export const MobileView: Story = {
  parameters: {
    layout: 'fullscreen',
    viewport: {
      defaultViewport: 'mobile390',
      viewports: {
        mobile390: {
          name: 'Mobile 390×844',
          styles: { width: '390px', height: '844px' },
          type: 'mobile',
        },
      },
    },
    chromatic: { viewports: [390] },
  },
  render: function WebmailMobileStory() {
    const demo = useWebmailDemoState();
    return (
      <WebmailStoryShell
        sidebar={<SampleSidebar {...demo} />}
        footer={<SampleFooter />}
        mobileTopbar={<SampleMobileTopbar />}
        composeSlot={<SampleComposeDock />}
      >
        <SampleMessages />
      </WebmailStoryShell>
    );
  },
};

export const WithoutFooter: Story = {
  render: function WebmailWithoutFooterStory() {
    const demo = useWebmailDemoState();
    return (
      <WebmailStoryShell
        header={<SampleHeader {...demo} />}
        sidebar={<SampleSidebar {...demo} />}
        composeSlot={<SampleComposeDock />}
      >
        <SampleMessages />
      </WebmailStoryShell>
    );
  },
};
