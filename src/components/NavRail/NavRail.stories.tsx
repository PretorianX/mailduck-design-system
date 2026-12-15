import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import type { ComponentProps } from 'react';
import styled from 'styled-components';
import { NavRail } from './NavRail';
import type { NavRailItem } from './NavRail';
import { BrandIcon } from '../Header';

const InboxIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M22 12h-6l-2 3h-4l-2-3H2" />
    <path d="M5.45 5.11L2 12v6a2 2 0 002 2h16a2 2 0 002-2v-6l-3.45-6.89A2 2 0 0016.76 4H7.24a2 2 0 00-1.79 1.11z" />
  </svg>
);

const SentIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <line x1="22" y1="2" x2="11" y2="13" />
    <polygon points="22 2 15 22 11 13 2 9 22 2" />
  </svg>
);

const DraftsIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
    <polyline points="14 2 14 8 20 8" />
    <line x1="16" y1="13" x2="8" y2="13" />
    <line x1="16" y1="17" x2="8" y2="17" />
    <polyline points="10 9 9 9 8 9" />
  </svg>
);

const StarIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
  </svg>
);

const SettingsIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <circle cx="12" cy="12" r="3" />
    <path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-2 2 2 2 0 01-2-2v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83 0 2 2 0 010-2.83l.06-.06a1.65 1.65 0 00.33-1.82 1.65 1.65 0 00-1.51-1H3a2 2 0 01-2-2 2 2 0 012-2h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 010-2.83 2 2 0 012.83 0l.06.06a1.65 1.65 0 001.82.33H9a1.65 1.65 0 001-1.51V3a2 2 0 012-2 2 2 0 012 2v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 0 2 2 0 010 2.83l-.06.06a1.65 1.65 0 00-.33 1.82V9a1.65 1.65 0 001.51 1H21a2 2 0 012 2 2 2 0 01-2 2h-.09a1.65 1.65 0 00-1.51 1z" />
  </svg>
);

const LogoIcon = () => (
  <BrandIcon src="./favicon-32x32.png" alt="" style={{ width: 32, height: 32 }} />
);

const defaultItems: NavRailItem[] = [
  { id: 'inbox', icon: <InboxIcon />, label: 'Inbox' },
  { id: 'sent', icon: <SentIcon />, label: 'Sent' },
  { id: 'drafts', icon: <DraftsIcon />, label: 'Drafts' },
  { id: 'starred', icon: <StarIcon />, label: 'Starred' },
  { id: 'settings', icon: <SettingsIcon />, label: 'Settings' },
];

const StoryWrapper = styled.div`
  height: 500px;
  display: flex;
`;

const meta: Meta<typeof NavRail> = {
  title: 'Components/NavRail',
  component: NavRail,
  decorators: [
    (Story) => (
      <StoryWrapper>
        <Story />
      </StoryWrapper>
    ),
  ],
  argTypes: {
    activeId: { control: 'select', options: ['', 'inbox', 'sent', 'drafts', 'starred', 'settings'] },
  },
};

export default meta;
type Story = StoryObj<typeof NavRail>;
type NavRailStoryProps = ComponentProps<typeof NavRail>;

function StatefulNavRailStory(args: NavRailStoryProps) {
  const [activeId, setActiveId] = useState(args.activeId);
  return (
    <NavRail
      {...args}
      activeId={activeId}
      onSelect={(id) => setActiveId(id)}
    />
  );
}

function EmptyNavRailStory(args: NavRailStoryProps) {
  const [activeId, setActiveId] = useState<string | undefined>(undefined);
  return (
    <NavRail
      {...args}
      activeId={activeId}
      onSelect={(id) => setActiveId(id)}
    />
  );
}

export const Default: Story = {
  args: {
    items: defaultItems,
    activeId: 'inbox',
    onSelect: () => {},
  },
  render: (args) => <StatefulNavRailStory {...args} />,
};

export const WithLogo: Story = {
  args: {
    items: defaultItems,
    activeId: 'sent',
    logo: <LogoIcon />,
    onSelect: () => {},
  },
  render: (args) => <StatefulNavRailStory {...args} />,
};

export const NoActiveItem: Story = {
  args: {
    items: defaultItems,
    onSelect: () => {},
  },
  render: (args) => <EmptyNavRailStory {...args} />,
};

/** Wider rail with a label under each icon and a toggle pinned to the bottom. */
export const Labeled: Story = {
  args: {
    items: defaultItems,
    activeId: 'inbox',
    variant: 'labeled',
    logo: <LogoIcon />,
    onSelect: () => {},
  },
  render: function LabeledNavRailStory(args) {
    const [activeId, setActiveId] = useState(args.activeId);
    const [dark, setDark] = useState(false);
    return (
      <NavRail
        {...args}
        activeId={activeId}
        onSelect={(id) => setActiveId(id)}
        actions={[
          {
            id: 'theme',
            icon: <StarIcon />,
            label: 'Theme',
            pressed: dark,
            onSelect: () => setDark((value) => !value),
          },
        ]}
      />
    );
  },
};
