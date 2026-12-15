import type { Meta, StoryObj } from '@storybook/react';
import { Header, HeaderBrandName, BrandIcon } from './Header';
import { Button } from '../Button';
import { Avatar } from '../Avatar';
import { IconButton } from '../IconButton';

const DuckLogo = () => (
  <BrandIcon src="./favicon-32x32.png" alt="" />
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

const MenuIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <line x1="3" y1="6" x2="21" y2="6" />
    <line x1="3" y1="12" x2="21" y2="12" />
    <line x1="3" y1="18" x2="21" y2="18" />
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
          <HeaderBrandName>MailDuck</HeaderBrandName>
        </>
      }
      logoHref="/"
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
      mobileActions={
        <IconButton size="sm" aria-label="Menu"><MenuIcon /></IconButton>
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
          <HeaderBrandName>MailDuck</HeaderBrandName>
        </>
      }
      logoHref="/"
    />
  ),
};

export const WithActions: Story = {
  render: () => (
    <Header
      logo={
        <>
          <DuckLogo />
          <HeaderBrandName>MailDuck</HeaderBrandName>
        </>
      }
      logoHref="/"
      actions={
        <>
          <Button variant="ghost" size="sm">Sign in</Button>
          <Button variant="primary" size="sm">Get started</Button>
        </>
      }
      mobileActions={
        <Button variant="primary" size="sm">Sign in</Button>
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
            <HeaderBrandName>MailDuck</HeaderBrandName>
          </>
        }
        logoHref="/"
        nav={
          <>
            <a href="#" aria-current="page">Home</a>
            <a href="#">Features</a>
            <a href="#">Pricing</a>
            <a href="#">Docs</a>
          </>
        }
        actions={<Button variant="primary" size="sm">Sign up</Button>}
        mobileActions={<Button variant="primary" size="sm">Sign up</Button>}
      />
      <div style={{ padding: 24 }}>
        {Array.from({ length: 40 }, (_, i) => (
          <p key={i} style={{ color: '#555' }}>
            Scroll to see the sticky header in action. Line {i + 1}.
          </p>
        ))}
      </div>
    </div>
  ),
};

export const MobileView: Story = {
  globals: { viewport: { value: 'mobile1', isRotated: false } },
  parameters: {
    chromatic: { viewports: [375] },
  },
  render: () => (
    <Header
      logo={
        <>
          <DuckLogo />
          <HeaderBrandName>MailDuck</HeaderBrandName>
        </>
      }
      logoHref="/"
      nav={
        <>
          <a href="#">Inbox</a>
          <a href="#">Contacts</a>
          <a href="#">Calendar</a>
        </>
      }
      actions={
        <>
          <IconButton size="sm" aria-label="Search"><SearchIcon /></IconButton>
          <IconButton size="sm" aria-label="Notifications"><BellIcon /></IconButton>
          <Avatar name="AM" size="sm" />
        </>
      }
      mobileActions={
        <IconButton size="sm" aria-label="Menu"><MenuIcon /></IconButton>
      }
    />
  ),
};
