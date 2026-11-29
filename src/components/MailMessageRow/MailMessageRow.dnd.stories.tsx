import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import styled from 'styled-components';
import { MailFolderTree, type MailFolderTreeItem } from '../MailFolderTree';
import { MailMessageRow, type MailSwipeAction } from './MailMessageRow';
import {
  ArchiveIcon,
  InboxIcon,
  MailIcon,
  TrashIcon,
} from '../Icons';

const Layout = styled.div`
  display: grid;
  grid-template-columns: 240px 1fr;
  gap: ${({ theme }) => theme.spacing.lg};
  align-items: start;
  background: ${({ theme }) => theme.colors.background};
  border-radius: ${({ theme }) => theme.borderRadius.lg};
  padding: ${({ theme }) => theme.spacing.md};
  min-height: 360px;
`;

const SidebarShell = styled.aside`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.sm};
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.borderRadius.lg};
  padding: ${({ theme }) => theme.spacing.sm};
`;

const Hint = styled.p`
  margin: 0;
  font-size: ${({ theme }) => theme.typography.fontSize.xs};
  color: ${({ theme }) => theme.colors.text.secondary};
`;

const ListShell = styled.div`
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.borderRadius.lg};
  overflow: hidden;
`;

const Toast = styled.div`
  margin-top: ${({ theme }) => theme.spacing.sm};
  padding: ${({ theme }) => `${theme.spacing.xs} ${theme.spacing.md}`};
  border-radius: ${({ theme }) => theme.borderRadius.md};
  background: ${({ theme }) => theme.colors.primaryLight};
  color: ${({ theme }) => theme.colors.primaryDark};
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  font-weight: ${({ theme }) => theme.typography.fontWeight.semibold};
`;

const meta: Meta = {
  title: 'Components/MailMessageRow/Drag and drop',
  parameters: {
    docs: {
      description: {
        component:
          'Desktop: click + drag a message row to a folder to move it. Touch devices keep the swipe gestures (see the MobileSwipeActions story).',
      },
    },
  },
};

export default meta;
type Story = StoryObj;

interface DemoMessage {
  id: string;
  sender: string;
  subject: string;
  preview: string;
  date: string;
  unread?: boolean;
  starred?: boolean;
  hasAttachments?: boolean;
}

const initialMessages: DemoMessage[] = [
  {
    id: 'q4',
    sender: 'Alice Johnson',
    subject: 'Quarterly report is ready',
    preview: 'Please review the last charts before Monday.',
    date: 'Mar 14',
    unread: true,
    starred: true,
    hasAttachments: true,
  },
  {
    id: 'standup',
    sender: 'Bob Smith',
    subject: 'Meeting tomorrow at 10am',
    preview: 'Just a reminder about standup.',
    date: 'Mar 14',
    unread: true,
  },
  {
    id: 'design',
    sender: 'Carol Davis',
    subject: 'Re: Design feedback',
    preview: 'Thanks for the review! I have updated the boards.',
    date: 'Mar 13',
  },
  {
    id: 'plans',
    sender: 'Dave Wilson',
    subject: 'Weekend plans?',
    preview: 'Hey! Are you free Saturday...',
    date: 'Mar 12',
  },
];

const folderItems: MailFolderTreeItem[] = [
  { id: 'inbox', name: 'Inbox', active: true, unread: 3, hasChildren: true, expanded: true },
  { id: 'support', name: 'Support', depth: 1, unread: 1 },
  { id: 'archive', name: 'Archive' },
  { id: 'drafts', name: 'Drafts', acceptsDrops: false },
  { id: 'trash', name: 'Trash' },
];

export const MoveBetweenFolders: Story = {
  render: function DragAndDropDemo() {
    const [messages, setMessages] = useState(initialMessages);
    const [lastMoved, setLastMoved] = useState<{ subject: string; folder: string } | null>(null);

    const folderName = (id: string) => folderItems.find((item) => item.id === id)?.name ?? id;

    const handleDrop = (folderId: string, messageId: string) => {
      const moved = messages.find((m) => m.id === messageId);
      if (!moved) return;
      setMessages((prev) => prev.filter((m) => m.id !== messageId));
      setLastMoved({ subject: moved.subject, folder: folderName(folderId) });
    };

    const swipeRight: MailSwipeAction[] = [
      { id: 'archive', label: 'Archive', icon: ArchiveIcon, tone: 'default' },
      { id: 'delete', label: 'Delete', icon: TrashIcon, tone: 'danger' },
    ];

    const swipeLeft: MailSwipeAction[] = [
      { id: 'mark', label: 'Read', icon: MailIcon, tone: 'primary' },
    ];

    return (
      <div>
        <Layout>
          <SidebarShell>
            <Hint>Drop a message here to move it.</Hint>
            <MailFolderTree items={folderItems} onDropMessage={handleDrop} />
          </SidebarShell>
          <ListShell>
            {messages.length === 0 ? (
              <div style={{ padding: 24, textAlign: 'center' }}>
                <InboxIcon size={28} />
                <p style={{ margin: '8px 0 0', fontSize: 13 }}>Inbox empty.</p>
              </div>
            ) : (
              messages.map((message) => (
                <MailMessageRow
                  key={message.id}
                  messageId={message.id}
                  sender={message.sender}
                  subject={message.subject}
                  preview={message.preview}
                  dateLabel={message.date}
                  unread={message.unread}
                  starred={message.starred}
                  hasAttachments={message.hasAttachments}
                  swipeActionsLeft={swipeLeft}
                  swipeActionsRight={swipeRight}
                />
              ))
            )}
          </ListShell>
        </Layout>
        {lastMoved ? (
          <Toast>
            Moved &ldquo;{lastMoved.subject}&rdquo; to {lastMoved.folder}.
          </Toast>
        ) : null}
      </div>
    );
  },
};
