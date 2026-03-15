import type { Meta, StoryObj } from '@storybook/react';
import styled from 'styled-components';
import { WebmailLayout } from './WebmailLayout';
import { BrandIcon } from '../Header';
import { adaptiveColor } from '../../theme/helpers';

const LogoRow = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.sm};
  font-weight: ${({ theme }) => theme.typography.fontWeight.bold};
  letter-spacing: 0.2px;
  flex-shrink: 0;
`;

const SearchWrapper = styled.div`
  flex: 1 1 auto;
  max-width: 520px;
  min-width: 0;
  display: flex;
  align-items: center;
`;

const SearchInput = styled.input`
  width: 100%;
  padding: ${({ theme }) => `${theme.spacing.sm} ${theme.spacing.md}`};
  border-radius: ${({ theme }) => theme.borderRadius.full};
  border: 1px solid
    ${({ theme }) =>
      adaptiveColor(theme, 'rgba(0,0,0,0.12)', 'rgba(255,255,255,0.12)')};
  background: ${({ theme }) => theme.colors.surface};
  color: ${({ theme }) => theme.colors.text.primary};
  outline: none;
  font-family: ${({ theme }) => theme.typography.fontFamily.sans};
`;

const HeaderActions = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.sm};
  margin-left: auto;
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  color: ${({ theme }) => theme.colors.text.secondary};
`;

const FolderNav = styled.nav`
  padding: ${({ theme }) => `${theme.spacing.xs} ${theme.spacing.sm}`};
  display: flex;
  flex-direction: column;
  flex: 1 1 auto;
  overflow: auto;
`;

const FolderItem = styled.button<{ $active?: boolean }>`
  width: 100%;
  text-align: left;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: ${({ theme }) => theme.spacing.sm};
  border: none;
  background: ${({ $active }) =>
    $active ? 'rgba(255,255,255,0.045)' : 'transparent'};
  color: inherit;
  padding: ${({ theme }) => `${theme.spacing.xs} ${theme.spacing.sm}`};
  border-radius: ${({ theme }) => theme.borderRadius.sm};
  cursor: pointer;
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  font-family: ${({ theme }) => theme.typography.fontFamily.sans};
  font-weight: ${({ theme, $active }) =>
    $active ? theme.typography.fontWeight.semibold : theme.typography.fontWeight.regular};
  box-shadow: ${({ $active }) =>
    $active ? 'inset 2px 0 0 rgba(255,204,0,0.22)' : 'none'};

  &:hover {
    background: rgba(255, 255, 255, 0.035);
  }
`;

const UnreadBadge = styled.span`
  min-width: 18px;
  height: 16px;
  padding: 0 5px;
  border-radius: ${({ theme }) => theme.borderRadius.full};
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 11px;
  font-weight: ${({ theme }) => theme.typography.fontWeight.semibold};
  background: ${({ theme }) => theme.colors.accent};
  color: #121620;
`;

const SidebarFooter = styled.div`
  padding: ${({ theme }) => theme.spacing.md};
  border-top: 1px solid
    ${({ theme }) =>
      adaptiveColor(theme, 'rgba(0,0,0,0.06)', 'rgba(255,255,255,0.06)')};
`;

const ComposeBtn = styled.button`
  width: 100%;
  padding: ${({ theme }) => `${theme.spacing.sm} ${theme.spacing.md}`};
  border-radius: ${({ theme }) => theme.borderRadius.lg};
  background: ${({ theme }) => theme.colors.primary};
  color: #fff;
  border: none;
  font-weight: ${({ theme }) => theme.typography.fontWeight.bold};
  font-family: ${({ theme }) => theme.typography.fontFamily.sans};
  display: flex;
  align-items: center;
  justify-content: center;
  gap: ${({ theme }) => theme.spacing.sm};
  cursor: pointer;
`;

const MessageRow = styled.div<{ $unread?: boolean }>`
  display: grid;
  grid-template-columns: 32px 1fr auto;
  column-gap: ${({ theme }) => theme.spacing.sm};
  padding: ${({ theme }) => `${theme.spacing.sm} ${theme.spacing.md}`};
  align-items: start;
  border-bottom: 1px solid
    ${({ theme }) =>
      adaptiveColor(theme, 'rgba(0,0,0,0.04)', 'rgba(255,255,255,0.04)')};
  cursor: pointer;
  font-family: ${({ theme }) => theme.typography.fontFamily.sans};

  &:hover {
    background: rgba(255, 255, 255, 0.025);
  }
`;

const Avatar = styled.div`
  width: 30px;
  height: 30px;
  border-radius: ${({ theme }) => theme.borderRadius.full};
  background: rgba(255, 204, 0, 0.1);
  border: 1px solid rgba(255, 204, 0, 0.22);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: ${({ theme }) => theme.typography.fontSize.xs};
  font-weight: ${({ theme }) => theme.typography.fontWeight.bold};
  color: ${({ theme }) => theme.colors.text.secondary};
  margin-top: 2px;
`;

const MsgSummary = styled.div`
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
`;

const MsgFrom = styled.div<{ $unread?: boolean }>`
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  font-weight: ${({ theme, $unread }) =>
    $unread ? theme.typography.fontWeight.bold : theme.typography.fontWeight.regular};
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`;

const MsgSubject = styled.div`
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  font-weight: ${({ theme }) => theme.typography.fontWeight.medium};
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`;

const MsgPreview = styled.div`
  font-size: ${({ theme }) => theme.typography.fontSize.xs};
  color: ${({ theme }) => theme.colors.text.secondary};
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`;

const MsgDate = styled.div`
  font-size: 11px;
  color: ${({ theme }) => theme.colors.text.secondary};
  white-space: nowrap;
  text-align: right;
`;

const MobileBar = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.sm};
  flex: 1;
  font-weight: ${({ theme }) => theme.typography.fontWeight.bold};
  font-family: ${({ theme }) => theme.typography.fontFamily.sans};
`;

const MobileDock = styled.button`
  height: 56px;
  width: 100%;
  border-radius: ${({ theme }) => theme.borderRadius.full};
  border: none;
  background: ${({ theme }) => theme.colors.primary};
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: ${({ theme }) => theme.spacing.sm};
  font-weight: ${({ theme }) => theme.typography.fontWeight.bold};
  font-family: ${({ theme }) => theme.typography.fontFamily.sans};
  box-shadow: ${({ theme }) => theme.shadows.lg};
  cursor: pointer;
`;

function SampleHeader() {
  return (
    <>
      <LogoRow>
        <BrandIcon src="/favicon-32x32.png" alt="MailDuck" style={{ width: 24, height: 24 }} />
        <span>Duckmail</span>
      </LogoRow>
      <SearchWrapper>
        <SearchInput placeholder="Search emails..." />
      </SearchWrapper>
      <HeaderActions>
        <span>user@mailduck.io</span>
      </HeaderActions>
    </>
  );
}

function SampleSidebar() {
  return (
    <>
      <FolderNav aria-label="Folders">
        <FolderItem $active>Inbox <UnreadBadge>3</UnreadBadge></FolderItem>
        <FolderItem>Sent</FolderItem>
        <FolderItem>Drafts</FolderItem>
        <FolderItem>Trash</FolderItem>
        <FolderItem>Spam</FolderItem>
        <FolderItem>Archive</FolderItem>
      </FolderNav>
      <SidebarFooter>
        <ComposeBtn type="button">✏️ Compose</ComposeBtn>
      </SidebarFooter>
    </>
  );
}

function SampleMessages() {
  const msgs = [
    { from: 'Alice Johnson', initials: 'AJ', subject: 'Quarterly report is ready', preview: 'Hi, please find the Q4 report attached…', date: 'Mar 14', unread: true },
    { from: 'Bob Smith', initials: 'BS', subject: 'Meeting tomorrow at 10am', preview: 'Just a reminder about standup…', date: 'Mar 14', unread: true },
    { from: 'Carol Davis', initials: 'CD', subject: 'Re: Design feedback', preview: 'Thanks for the review! I have updated…', date: 'Mar 13', unread: false },
    { from: 'Dave Wilson', initials: 'DW', subject: 'Weekend plans?', preview: 'Hey! Are you free Saturday…', date: 'Mar 12', unread: false },
    { from: 'MailDuck Team', initials: 'MD', subject: 'Welcome to MailDuck!', preview: 'Thanks for signing up…', date: 'Mar 10', unread: false },
  ];
  return (
    <div>
      {msgs.map((m) => (
        <MessageRow key={m.subject} $unread={m.unread}>
          <Avatar>{m.initials}</Avatar>
          <MsgSummary>
            <MsgFrom $unread={m.unread}>{m.from}</MsgFrom>
            <MsgSubject>{m.subject}</MsgSubject>
            <MsgPreview>{m.preview}</MsgPreview>
          </MsgSummary>
          <MsgDate>{m.date}</MsgDate>
        </MessageRow>
      ))}
    </div>
  );
}

function SampleFooter() {
  return (
    <>
      <span style={{ fontWeight: 700 }}>42 MB / 1 GB used</span>
      <span>&copy; {new Date().getFullYear()} mail-duck.com</span>
    </>
  );
}

function SampleMobileTopbar() {
  return (
    <MobileBar>
      <BrandIcon src="/favicon-32x32.png" alt="MailDuck" style={{ width: 20, height: 20 }} />
      <span>Inbox</span>
      <span style={{ color: 'var(--light-text, #888)', fontWeight: 700 }}>(5)</span>
    </MobileBar>
  );
}

function SampleComposeDock() {
  return <MobileDock type="button">✏️ Compose</MobileDock>;
}

const meta: Meta<typeof WebmailLayout> = {
  title: 'Layouts/WebmailLayout',
  component: WebmailLayout,
  parameters: { layout: 'fullscreen' },
};

export default meta;
type Story = StoryObj<typeof WebmailLayout>;

export const Default: Story = {
  args: {
    header: <SampleHeader />,
    sidebar: <SampleSidebar />,
    children: <SampleMessages />,
    footer: <SampleFooter />,
    mobileTopbar: <SampleMobileTopbar />,
    composeSlot: <SampleComposeDock />,
  },
};

export const DesktopOnly: Story = {
  args: {
    header: <SampleHeader />,
    sidebar: <SampleSidebar />,
    children: <SampleMessages />,
    footer: <SampleFooter />,
  },
};

export const MobileView: Story = {
  parameters: {
    viewport: { defaultViewport: 'mobile1' },
    chromatic: { viewports: [375] },
  },
  args: {
    sidebar: <SampleSidebar />,
    children: <SampleMessages />,
    mobileTopbar: <SampleMobileTopbar />,
    composeSlot: <SampleComposeDock />,
  },
};

export const WithoutFooter: Story = {
  args: {
    header: <SampleHeader />,
    sidebar: <SampleSidebar />,
    children: <SampleMessages />,
  },
};
