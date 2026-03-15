import type { Meta, StoryObj } from '@storybook/react';
import { Header } from './Header';
import { Button } from '../Button';
import { Avatar } from '../Avatar';
import { IconButton } from '../IconButton';

const DuckLogo = () => (
  <svg width="28" height="28" viewBox="0 0 32 32" fill="none">
    <circle cx="16" cy="16" r="14" fill="#FF6B00" />
    <text x="16" y="21" textAnchor="middle" fill="#fff" fontSize="16" fontWeight="700">D</text>
  </svg>
);

const BellIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9" />
    <path d="M13.73 21a2 2 0 01-3.46 0" />
  </svg>
);

const SearchIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <circle cx="11" cy="11" r="8" />
    <line x1="21" y1="21" x2="16.65" y2="16.65" />
  </svg>
);

const meta: Meta<typeof Header> = {
  title: 'Layout/Header',
  component: Header,
  parameters: {
    layout: 'fullscreen',
  },
};

export default meta;
type Story = StoryObj<typeof Header>;

export const Default: Story = {
  render: () => (
    <Header
      logo={
        <>
          <DuckLogo />
          <span>MailDuck</span>
        </>
      }
      nav={
        <>
          <a href="#" aria-current="page">Inbox</a>
          <a href="#">Contacts</a>
          <a href="#">Calendar</a>
          <a href="#">Settings</a>
        </>
      }
      actions={
        <>
          <IconButton size="sm" aria-label="Search"><SearchIcon /></IconButton>
          <IconButton size="sm" aria-label="Notifications"><BellIcon /></IconButton>
          <Avatar name="Andrey M" size="sm" />
        </>
      }
    />
  ),
};

export const LogoOnly: Story = {
  render: () => (
    <Header
      logo={
        <>
          <DuckLogo />
          <span>MailDuck</span>
        </>
      }
    />
  ),
};

export const WithActions: Story = {
  render: () => (
    <Header
      logo={
        <>
          <DuckLogo />
          <span>MailDuck</span>
        </>
      }
      actions={
        <>
          <Button variant="ghost" size="sm">Sign in</Button>
          <Button variant="primary" size="sm">Get started</Button>
        </>
      }
    />
  ),
};

export const Sticky: Story = {
  render: () => (
    <div>
      <Header
        sticky
        logo={
          <>
            <DuckLogo />
            <span>MailDuck</span>
          </>
        }
        nav={
          <>
            <a href="#" aria-current="page">Home</a>
            <a href="#">Features</a>
            <a href="#">Pricing</a>
            <a href="#">Docs</a>
          </>
        }
        actions={<Button variant="primary" size="sm">Sign up</Button>}
      />
      <div style={{ padding: 24 }}>
        {Array.from({ length: 40 }, (_, i) => (
          <p key={i} style={{ opacity: 0.6 }}>
            Scroll to see the sticky header in action. Line {i + 1}.
          </p>
        ))}
      </div>
    </div>
  ),
};
