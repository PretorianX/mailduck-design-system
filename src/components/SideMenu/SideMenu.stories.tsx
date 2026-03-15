import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import styled from 'styled-components';
import { SideMenu } from './SideMenu';
import type { SideMenuItem } from './SideMenu';
import { Badge } from '../Badge';
import { IconButton } from '../IconButton';

const HouseIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
    <polyline points="9 22 9 12 15 12 15 22" />
  </svg>
);

const MailIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
    <polyline points="22,6 12,13 2,6" />
  </svg>
);

const PlusIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <line x1="12" y1="5" x2="12" y2="19" />
    <line x1="5" y1="12" x2="19" y2="12" />
  </svg>
);

const FolderIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M22 19a2 2 0 01-2 2H4a2 2 0 01-2-2V5a2 2 0 012-2h5l2 3h9a2 2 0 012 2z" />
  </svg>
);

const ThreadsIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" />
  </svg>
);

const SettingsIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <circle cx="12" cy="12" r="3" />
    <path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-2 2 2 2 0 01-2-2v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83 0 2 2 0 010-2.83l.06-.06a1.65 1.65 0 00.33-1.82 1.65 1.65 0 00-1.51-1H3a2 2 0 01-2-2 2 2 0 012-2h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 010-2.83 2 2 0 012.83 0l.06.06a1.65 1.65 0 001.82.33H9a1.65 1.65 0 001-1.51V3a2 2 0 012-2 2 2 0 012 2v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 0 2 2 0 010 2.83l-.06.06a1.65 1.65 0 00-.33 1.82V9a1.65 1.65 0 001.51 1H21a2 2 0 012 2 2 2 0 01-2 2h-.09a1.65 1.65 0 00-1.51 1z" />
  </svg>
);

const LogoIcon = () => (
  <svg width="32" height="32" viewBox="0 0 32 32" fill="currentColor">
    <circle cx="16" cy="16" r="14" />
  </svg>
);

const defaultItems: SideMenuItem[] = [
  { id: 'home', icon: <HouseIcon />, label: 'Home' },
  {
    id: 'inbox',
    icon: <MailIcon />,
    label: 'Inbox',
    badge: <Badge variant="accent" size="sm">12</Badge>,
  },
  {
    id: 'compose',
    icon: <PlusIcon />,
    label: 'Compose',
    action: (
      <IconButton size="sm" aria-label="New message">
        <PlusIcon />
      </IconButton>
    ),
  },
  { id: 'folders', icon: <FolderIcon />, label: 'Folders' },
  { id: 'settings', icon: <SettingsIcon />, label: 'Settings' },
];

const itemsWithCollapsible: SideMenuItem[] = [
  { id: 'home', icon: <HouseIcon />, label: 'Home' },
  {
    id: 'threads',
    icon: <ThreadsIcon />,
    label: 'Threads',
    children: [
      { id: 'all', icon: <MailIcon />, label: 'All' },
      { id: 'unread', icon: <MailIcon />, label: 'Unread', badge: <Badge size="sm">3</Badge> },
      { id: 'archived', icon: <FolderIcon />, label: 'Archived' },
    ],
  },
  { id: 'folders', icon: <FolderIcon />, label: 'Folders' },
  { id: 'settings', icon: <SettingsIcon />, label: 'Settings' },
];

const StoryWrapper = styled.div`
  height: 600px;
  display: flex;
`;

const meta: Meta<typeof SideMenu> = {
  title: 'Components/SideMenu',
  component: SideMenu,
  decorators: [
    (Story) => (
      <StoryWrapper>
        <Story />
      </StoryWrapper>
    ),
  ],
  argTypes: {
    activeId: {
      control: 'select',
      options: ['', 'home', 'inbox', 'compose', 'folders', 'settings'],
    },
  },
};

export default meta;
type Story = StoryObj<typeof SideMenu>;

export const Default: Story = {
  args: {
    items: defaultItems,
    activeId: 'inbox',
    onSelect: () => {},
  },
  render: (args) => {
    const [activeId, setActiveId] = useState(args.activeId);
    return (
      <SideMenu
        {...args}
        activeId={activeId}
        onSelect={(id) => setActiveId(id)}
      />
    );
  },
};

export const WithCollapsibleSection: Story = {
  args: {
    items: itemsWithCollapsible,
    activeId: 'unread',
    onSelect: () => {},
    defaultExpandedIds: ['threads'],
  },
  render: (args) => {
    const [activeId, setActiveId] = useState(args.activeId);
    return (
      <SideMenu
        {...args}
        activeId={activeId}
        onSelect={(id) => setActiveId(id)}
      />
    );
  },
};

export const WithHeader: Story = {
  args: {
    items: defaultItems,
    activeId: 'home',
    onSelect: () => {},
    header: (
      <>
        <LogoIcon />
        <span style={{ fontWeight: 600, fontSize: 16 }}>Menu</span>
      </>
    ),
  },
  render: (args) => {
    const [activeId, setActiveId] = useState(args.activeId);
    return (
      <SideMenu
        {...args}
        activeId={activeId}
        onSelect={(id) => setActiveId(id)}
      />
    );
  },
};
