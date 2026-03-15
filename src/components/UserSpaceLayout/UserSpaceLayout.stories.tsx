import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import styled from 'styled-components';
import { UserSpaceLayout } from './UserSpaceLayout';
import { Header, HeaderBrandName, BrandIcon } from '../Header';
import { IconButton } from '../IconButton';
import { MobileMenu } from '../MobileMenu';
import { Footer } from '../Footer';
import { Button } from '../Button';

const MenuIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <line x1="3" y1="6" x2="21" y2="6" />
    <line x1="3" y1="12" x2="21" y2="12" />
    <line x1="3" y1="18" x2="21" y2="18" />
  </svg>
);

const DuckLogo = () => (
  <BrandIcon src="/favicon-32x32.png" alt="MailDuck" />
);

const meta: Meta<typeof UserSpaceLayout> = {
  title: 'Layouts/UserSpaceLayout',
  component: UserSpaceLayout,
  parameters: { layout: 'fullscreen' },
};

export default meta;
type Story = StoryObj<typeof UserSpaceLayout>;

const Placeholder = styled.div<{ $height?: string }>`
  background: ${({ theme }) => theme.colors.surface};
  border: 1px dashed ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.borderRadius.md};
  padding: ${({ theme }) => theme.spacing.lg};
  height: ${({ $height }) => $height ?? 'auto'};
  display: flex;
  align-items: center;
  justify-content: center;
  color: ${({ theme }) => theme.colors.text.secondary};
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
`;

const NavLink = styled.a`
  display: inline-block;
  padding: ${({ theme }) => theme.spacing.sm} ${({ theme }) => theme.spacing.md};
  color: ${({ theme }) => theme.colors.text.secondary};
  text-decoration: none;
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  font-family: ${({ theme }) => theme.typography.fontFamily.sans};
  border-radius: ${({ theme }) => theme.borderRadius.md};
  white-space: nowrap;
  cursor: pointer;

  &:hover {
    color: ${({ theme }) => theme.colors.text.primary};
    background: ${({ theme }) => theme.colors.surface};
  }

  &[aria-current='page'] {
    color: ${({ theme }) => theme.colors.primary};
    font-weight: ${({ theme }) => theme.typography.fontWeight.semibold};
  }
`;

const NavList = styled.nav`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.xs};

  a {
    display: block;
    padding: ${({ theme }) => theme.spacing.md} 0;
    border-bottom: 1px solid
      ${({ theme }) =>
        theme.colors.border ?? 'rgba(128,128,128,0.15)'};
  }
`;

export const Default: Story = {
  args: {
    children: <Placeholder $height="400px">Main Content Area</Placeholder>,
  },
};

const sidebarNavProfile = (
  <>
    <NavLink href="#" aria-current="page">Profile</NavLink>
    <NavLink href="#">Security</NavLink>
    <NavLink href="#">Notifications</NavLink>
    <NavLink href="#">Billing</NavLink>
  </>
);

export const WithSidebar: Story = {
  render: function WithSidebarStory() {
    const [menuOpen, setMenuOpen] = useState(false);
    return (
      <>
        <UserSpaceLayout
          header={
            <Header
              sticky
              logo={<><DuckLogo /> <HeaderBrandName>Menu</HeaderBrandName></>}
              logoHref="/"
              mobileActions={
                <IconButton size="sm" aria-label="Menu" onClick={() => setMenuOpen(true)}>
                  <MenuIcon />
                </IconButton>
              }
            />
          }
          sidebar={sidebarNavProfile}
        >
          <Placeholder $height="400px">Content with Sidebar</Placeholder>
        </UserSpaceLayout>
        <MobileMenu open={menuOpen} onClose={() => setMenuOpen(false)} title="Menu">
          <NavList>{sidebarNavProfile}</NavList>
        </MobileMenu>
      </>
    );
  },
};

export const WithHeaderAndFooter: Story = {
  args: {
    header: (
      <Header
        sticky
        logo={<><DuckLogo /> <HeaderBrandName>MailDuck</HeaderBrandName></>}
        logoHref="/"
        actions={<Button variant="ghost" size="sm">Sign out</Button>}
        mobileActions={
          <IconButton size="sm" aria-label="Menu"><MenuIcon /></IconButton>
        }
      />
    ),
    footer: (
      <Footer
        copyright="2026 MailDuck. All rights reserved."
        logo={<><DuckLogo /> <span>MailDuck</span></>}
        groups={[
          { title: 'Product', links: [{ label: 'Features', href: '#' }, { label: 'Pricing', href: '#' }] },
          { title: 'Support', links: [{ label: 'Docs', href: '#' }, { label: 'Contact', href: '#' }] },
        ]}
      />
    ),
    children: <Placeholder $height="400px">Content with Header and Footer</Placeholder>,
  },
};

const sidebarNavFull = (
  <>
    <NavLink href="#" aria-current="page">Dashboard</NavLink>
    <NavLink href="#">Messages</NavLink>
    <NavLink href="#">Settings</NavLink>
    <NavLink href="#">Help</NavLink>
  </>
);

export const FullLayout: Story = {
  render: function FullLayoutStory() {
    const [menuOpen, setMenuOpen] = useState(false);
    return (
      <>
        <UserSpaceLayout
          header={
            <Header
              sticky
              logo={<><DuckLogo /> <HeaderBrandName>MailDuck</HeaderBrandName></>}
              logoHref="/"
              nav={<><a href="#">Dashboard</a><a href="#">Messages</a></>}
              actions={<Button variant="ghost" size="sm">Sign out</Button>}
              mobileActions={
                <IconButton size="sm" aria-label="Menu" onClick={() => setMenuOpen(true)}>
                  <MenuIcon />
                </IconButton>
              }
            />
          }
          sidebar={sidebarNavFull}
          footer={
            <Footer
              copyright="2026 MailDuck. All rights reserved."
              logo={<><DuckLogo /> <span>MailDuck</span></>}
              groups={[
                { title: 'Product', links: [{ label: 'Features', href: '#' }, { label: 'Pricing', href: '#' }] },
                { title: 'Company', links: [{ label: 'About', href: '#' }, { label: 'Blog', href: '#' }] },
              ]}
            />
          }
        >
          <Placeholder $height="400px">Full Layout — All Slots</Placeholder>
        </UserSpaceLayout>
        <MobileMenu open={menuOpen} onClose={() => setMenuOpen(false)} title="Navigation">
          <NavList>{sidebarNavFull}</NavList>
        </MobileMenu>
      </>
    );
  },
};

const sidebarNavSettings = (
  <>
    <NavLink href="#" aria-current="page">General</NavLink>
    <NavLink href="#">Password</NavLink>
    <NavLink href="#">Two-Factor Auth</NavLink>
    <NavLink href="#">Email Preferences</NavLink>
    <NavLink href="#">Connected Apps</NavLink>
    <NavLink href="#">Delete Account</NavLink>
  </>
);

export const SettingsExample: Story = {
  render: function SettingsExampleStory() {
    const [menuOpen, setMenuOpen] = useState(false);
    return (
      <>
        <UserSpaceLayout
          header={
            <Header
              sticky
              logo={<><DuckLogo /> <HeaderBrandName>Account Settings</HeaderBrandName></>}
              logoHref="/"
              actions={<Button variant="ghost" size="sm">Back to app</Button>}
              mobileActions={
                <IconButton size="sm" aria-label="Menu" onClick={() => setMenuOpen(true)}>
                  <MenuIcon />
                </IconButton>
              }
            />
          }
          sidebar={sidebarNavSettings}
          footer={<Footer copyright="2026 MailDuck. All rights reserved." />}
        >
          <div>
            <h2 style={{ margin: '0 0 16px' }}>General Settings</h2>
            <Placeholder>Display name, avatar, timezone, language…</Placeholder>
          </div>
        </UserSpaceLayout>
        <MobileMenu open={menuOpen} onClose={() => setMenuOpen(false)} title="Settings">
          <NavList>{sidebarNavSettings}</NavList>
        </MobileMenu>
      </>
    );
  },
};
