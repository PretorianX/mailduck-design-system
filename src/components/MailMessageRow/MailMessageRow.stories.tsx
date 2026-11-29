import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import styled from 'styled-components';
import { MailMessageRow } from './MailMessageRow';
import {
  ArchiveIcon,
  MailIcon,
  StarFilledIcon,
  StarIcon,
  TrashIcon,
} from '../Icons';

const StoryWrap = styled.div`
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.borderRadius.lg};
  overflow: hidden;
  max-width: 720px;
`;

const meta: Meta<typeof MailMessageRow> = {
  title: 'Components/MailMessageRow',
  component: MailMessageRow,
};

export default meta;
type Story = StoryObj<typeof MailMessageRow>;

export const CollapsedUnread: Story = {
  args: {
    sender: 'Alice Johnson',
    subject: 'Quarterly report is ready',
    preview: 'Please review the last charts before Monday.',
    dateLabel: 'Mar 14',
    unread: true,
    starred: true,
    hasAttachments: true,
  },
  render: (args) => (
    <StoryWrap>
      <MailMessageRow {...args} />
    </StoryWrap>
  ),
};

export const ExpandedRich: Story = {
  args: {
    sender: 'Mail Delivery Subsystem',
    senderEmail: 'MAILER-DAEMON@domain.ote',
    subject: 'Warning: Delay in message delivery',
    preview:
      'There was a temporary problem delivering your message to the following recipients...',
    dateLabel: 'Dec 20',
    receivedDateLabel: '12/20/2025, 2:58:41 PM',
    recipient: 'Personal',
    expanded: true,
    hasAttachments: true,
    attachments: [{ id: 'eml', name: 'eml-1.eml', size: '2 B' }],
    body:
      'There was a temporary problem delivering your message to the following recipients:\n\n<pretosync@gmail.com> (connection to "alt4.gmail-smtp-in.l.google.com" failed: I/O error: Network is unreachable (os error 101))',
  },
  render: (args) => (
    <StoryWrap>
      <MailMessageRow {...args} />
    </StoryWrap>
  ),
};

export const ExpandedWithBlockedImages: Story = {
  args: {
    sender: 'Spacemail Team',
    senderEmail: 'hello@spacemail.com',
    subject: 'Get started with Spacemail',
    preview: 'Set your password, personalize your account, and more.',
    dateLabel: 'Jun 12',
    receivedDateLabel: '6/12/2025, 5:30:25 PM',
    recipient: 'Personal',
    expanded: true,
    imagesBlocked: true,
    body:
      'You\'ve successfully created your Spacemail account! Time to add the finishing touches and send your first email.\n\n1. Enable 2FA and update password\n\nFirst, review your security settings. Click Settings and find the Security Center box (or just click below). Here, you can enable two-factor authentication (2FA), review trusted devices, and rotate your password.',
  },
  render: function ExpandedWithBlockedImagesStory(args) {
    const [imagesLoaded, setImagesLoaded] = useState(false);
    return (
      <StoryWrap>
        <MailMessageRow
          {...args}
          imagesLoaded={imagesLoaded}
          onLoadImages={() => setImagesLoaded(true)}
        />
      </StoryWrap>
    );
  },
};

export const Interactive: Story = {
  args: {
    sender: 'Alice Johnson',
    subject: 'Quarterly report is ready',
    preview: 'Please review the last charts before Monday.',
    dateLabel: 'Mar 14',
    senderEmail: 'alice@mailduck.io',
    receivedDateLabel: '3/14/2026, 9:32 AM',
    recipient: 'Personal',
    body: 'Hi! Please find the Q4 report attached. Let me know if you have any questions before our Monday review.',
    hasAttachments: true,
    attachments: [{ id: 'q4', name: 'Q4-report.pdf', size: '482 KB' }],
  },
  render: function InteractiveStory(args) {
    const [expanded, setExpanded] = useState(false);
    const [starred, setStarred] = useState(true);
    return (
      <StoryWrap>
        <MailMessageRow
          {...args}
          expanded={expanded}
          starred={starred}
          onToggleExpanded={() => setExpanded((v) => !v)}
          onToggleStar={() => setStarred((v) => !v)}
        />
      </StoryWrap>
    );
  },
};

export const MobileSwipeActions: Story = {
  parameters: {
    viewport: { defaultViewport: 'mobile1' },
  },
  args: {
    sender: 'Bob Smith',
    subject: 'Meeting tomorrow at 10am',
    preview: 'Just a reminder about standup.',
    dateLabel: 'Mar 14',
    unread: true,
  },
  render: function MobileSwipeStory(args) {
    const [starred, setStarred] = useState(false);
    const [unread, setUnread] = useState(true);
    return (
      <StoryWrap>
        <MailMessageRow
          {...args}
          starred={starred}
          unread={unread}
          onToggleStar={() => setStarred((v) => !v)}
          swipeActionsLeft={[
            {
              id: 'mark',
              label: unread ? 'Read' : 'Unread',
              icon: MailIcon,
              tone: 'primary',
              onActivate: () => setUnread((v) => !v),
            },
            {
              id: 'star',
              label: starred ? 'Unstar' : 'Star',
              icon: starred ? StarFilledIcon : StarIcon,
              tone: 'warning',
              onActivate: () => setStarred((v) => !v),
            },
          ]}
          swipeActionsRight={[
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
          ]}
        />
      </StoryWrap>
    );
  },
};
