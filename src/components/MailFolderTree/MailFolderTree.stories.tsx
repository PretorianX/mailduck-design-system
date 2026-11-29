import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { MailFolderTree } from './MailFolderTree';
import { ArchiveIcon, DraftIcon, FolderIcon, InboxIcon, SendIcon, ErrorIcon } from '../Icons';

const meta: Meta<typeof MailFolderTree> = {
  title: 'Components/MailFolderTree',
  component: MailFolderTree,
};

export default meta;
type Story = StoryObj<typeof MailFolderTree>;

const baseItems = [
  { id: 'inbox', name: 'Inbox', unread: 12, active: true, hasChildren: true, expanded: true, icon: <InboxIcon size={18} /> },
  { id: 'receipts', name: 'Receipts', unread: 3, depth: 1, icon: <FolderIcon size={18} /> },
  { id: 'support', name: 'Support', depth: 1, icon: <FolderIcon size={18} /> },
  { id: 'sent', name: 'Sent', icon: <SendIcon size={18} /> },
  { id: 'drafts', name: 'Drafts', unread: 1, icon: <DraftIcon size={18} /> },
  { id: 'archive', name: 'Archive', hasChildren: true, expanded: false, icon: <ArchiveIcon size={18} /> },
];

export const Default: Story = {
  args: {
    items: baseItems,
  },
};

function MailFolderTreeWithFilterDemo() {
  const [folderFilter, setFolderFilter] = useState('');
  return (
    <MailFolderTree
      items={baseItems}
      folderFilterValue={folderFilter}
      onFolderFilterChange={setFolderFilter}
    />
  );
}

export const WithFolderFilter: Story = {
  render: () => <MailFolderTreeWithFilterDemo />,
};

export const DeepNesting: Story = {
  args: {
    items: [
      { id: 'inbox', name: 'Inbox', unread: 4, hasChildren: true, expanded: true, icon: <InboxIcon size={18} /> },
      { id: 'project-a', name: 'Project A', depth: 1, hasChildren: true, expanded: true, icon: <FolderIcon size={18} /> },
      { id: 'qa', name: 'QA', depth: 2, unread: 2, active: true, icon: <FolderIcon size={18} /> },
      { id: 'reports', name: 'Reports', depth: 2, icon: <FolderIcon size={18} /> },
      { id: 'project-b', name: 'Project B', depth: 1, icon: <FolderIcon size={18} /> },
      { id: 'spam', name: 'Spam', unread: 22, icon: <ErrorIcon size={18} /> },
    ],
  },
};
