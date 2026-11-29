import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { Button } from '../Button';
import { IconButton } from '../IconButton';
import {
  DropdownMenu,
  DropdownMenuItem,
  DropdownMenuDivider,
  DropdownMenuSection,
} from './DropdownMenu';

const EditIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" />
    <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" />
  </svg>
);

const CopyIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
    <path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1" />
  </svg>
);

const TrashIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <polyline points="3 6 5 6 21 6" />
    <path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2" />
  </svg>
);

const FolderIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M22 19a2 2 0 01-2 2H4a2 2 0 01-2-2V5a2 2 0 012-2h5l2 3h9a2 2 0 012 2z" />
  </svg>
);

const MoreIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <circle cx="12" cy="12" r="1" />
    <circle cx="12" cy="5" r="1" />
    <circle cx="12" cy="19" r="1" />
  </svg>
);

const meta: Meta<typeof DropdownMenu> = {
  title: 'Components/DropdownMenu',
  component: DropdownMenu,
};

export default meta;
type Story = StoryObj<typeof DropdownMenu>;

function DropdownMenuSelectionStory() {
  const [selected, setSelected] = useState('inbox');
  const options = [
    { id: 'inbox', label: 'Inbox' },
    { id: 'sent', label: 'Sent' },
    { id: 'drafts', label: 'Drafts' },
    { id: 'archive', label: 'Archive' },
  ];

  return (
    <DropdownMenu
      trigger={
        <Button variant="secondary" size="sm">
          {options.find((o) => o.id === selected)?.label} ▾
        </Button>
      }
    >
      {options.map((opt) => (
        <DropdownMenuItem
          key={opt.id}
          selected={selected === opt.id}
          onSelect={() => setSelected(opt.id)}
        >
          {opt.label}
        </DropdownMenuItem>
      ))}
    </DropdownMenu>
  );
}

export const Actions: Story = {
  render: () => (
    <DropdownMenu trigger={<Button variant="secondary" size="sm">Actions ▾</Button>}>
      <DropdownMenuItem icon={<EditIcon />} shortcut="⌘E" onSelect={() => {}}>
        Edit
      </DropdownMenuItem>
      <DropdownMenuItem icon={<CopyIcon />} shortcut="⌘C" onSelect={() => {}}>
        Duplicate
      </DropdownMenuItem>
      <DropdownMenuDivider />
      <DropdownMenuSection title="Move to">
        <DropdownMenuItem icon={<FolderIcon />} onSelect={() => {}}>Inbox</DropdownMenuItem>
        <DropdownMenuItem icon={<FolderIcon />} onSelect={() => {}}>Archive</DropdownMenuItem>
        <DropdownMenuItem icon={<FolderIcon />} onSelect={() => {}}>Spam</DropdownMenuItem>
      </DropdownMenuSection>
      <DropdownMenuDivider />
      <DropdownMenuItem icon={<TrashIcon />} variant="danger" onSelect={() => {}}>
        Delete
      </DropdownMenuItem>
    </DropdownMenu>
  ),
};

export const WithSelection: Story = {
  render: () => <DropdownMenuSelectionStory />,
};

export const ContextMenu: Story = {
  render: () => (
    <DropdownMenu
      trigger={<IconButton aria-label="More options"><MoreIcon /></IconButton>}
      align="end"
    >
      <DropdownMenuItem onSelect={() => {}}>Reply</DropdownMenuItem>
      <DropdownMenuItem onSelect={() => {}}>Reply all</DropdownMenuItem>
      <DropdownMenuItem onSelect={() => {}}>Forward</DropdownMenuItem>
      <DropdownMenuDivider />
      <DropdownMenuItem onSelect={() => {}}>Mark as unread</DropdownMenuItem>
      <DropdownMenuItem onSelect={() => {}}>Add star</DropdownMenuItem>
      <DropdownMenuDivider />
      <DropdownMenuItem variant="danger" onSelect={() => {}}>
        Report spam
      </DropdownMenuItem>
    </DropdownMenu>
  ),
};

export const WithDisabledItems: Story = {
  render: () => (
    <DropdownMenu trigger={<Button size="sm">File ▾</Button>}>
      <DropdownMenuItem shortcut="⌘N" onSelect={() => {}}>New</DropdownMenuItem>
      <DropdownMenuItem shortcut="⌘O" onSelect={() => {}}>Open</DropdownMenuItem>
      <DropdownMenuItem shortcut="⌘S" onSelect={() => {}}>Save</DropdownMenuItem>
      <DropdownMenuDivider />
      <DropdownMenuItem disabled onSelect={() => {}}>Export PDF</DropdownMenuItem>
      <DropdownMenuItem disabled onSelect={() => {}}>Print</DropdownMenuItem>
    </DropdownMenu>
  ),
};

export const AlignEnd: Story = {
  render: () => (
    <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
      <DropdownMenu
        trigger={<Button variant="secondary" size="sm">Settings ▾</Button>}
        align="end"
      >
        <DropdownMenuItem onSelect={() => {}}>Account</DropdownMenuItem>
        <DropdownMenuItem onSelect={() => {}}>Preferences</DropdownMenuItem>
        <DropdownMenuItem onSelect={() => {}}>Notifications</DropdownMenuItem>
        <DropdownMenuDivider />
        <DropdownMenuItem variant="danger" onSelect={() => {}}>
          Sign out
        </DropdownMenuItem>
      </DropdownMenu>
    </div>
  ),
};
