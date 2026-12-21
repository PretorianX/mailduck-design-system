import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import styled from 'styled-components';
import { AdminLayout } from './AdminLayout';
import { Header, HeaderBrandName, BrandIcon } from '../Header';
import { IconButton } from '../IconButton';
import { NavRail } from '../NavRail';
import { SideMenu } from '../SideMenu';
import type { NavRailItem } from '../NavRail';
import type { SideMenuItem } from '../SideMenu';

const DuckLogo = () => (
  <BrandIcon src="./favicon-32x32.png" alt="" />
);

const MenuIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <line x1="3" y1="6" x2="21" y2="6" />
    <line x1="3" y1="12" x2="21" y2="12" />
    <line x1="3" y1="18" x2="21" y2="18" />
  </svg>
);

const navRailItems: NavRailItem[] = [
  { id: 'dashboard', icon: <span>D</span>, label: 'Dashboard' },
  { id: 'messages', icon: <span>M</span>, label: 'Messages' },
  { id: 'contacts', icon: <span>C</span>, label: 'Contacts' },
  { id: 'settings', icon: <span>S</span>, label: 'Settings' },
];

const sideMenuItems: SideMenuItem[] = [
  { id: 'dashboard', icon: <span>D</span>, label: 'Dashboard' },
  { id: 'messages', icon: <span>M</span>, label: 'Messages' },
  { id: 'contacts', icon: <span>C</span>, label: 'Contacts' },
  {
    id: 'settings',
    icon: <span>S</span>,
    label: 'Settings',
    children: [
      { id: 'general', label: 'General' },
      { id: 'security', label: 'Security' },
      { id: 'billing', label: 'Billing' },
    ],
  },
];

const ContentCopy = styled.p`
  color: ${({ theme }) => theme.colors.text.secondary};
`;

const ContentBlock = ({ title }: { title: string }) => (
  <div style={{ padding: 24 }}>
    <h2 style={{ margin: '0 0 12px' }}>{title}</h2>
    <ContentCopy>
      Resize the browser to see the sidebar switch between NavRail
      (tablet) and full SideMenu (desktop). On mobile, use the menu
      button.
    </ContentCopy>
  </div>
);

const meta: Meta<typeof AdminLayout> = {
  title: 'Layouts/AdminLayout',
  component: AdminLayout,
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'Wire the mobile menu with `mobileOpen` and `onMobileOpenChange`. Put a menu button in `Header.mobileActions`. Put `BrandIcon` in the Header `logo` slot.',
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof AdminLayout>;

export const Default: Story = {
  render: function DefaultStory() {
    const [activeId, setActiveId] = useState('dashboard');
    const [mobileOpen, setMobileOpen] = useState(false);

    return (
      <AdminLayout
        header={
          <Header
            sticky
            logo={<><DuckLogo /> <HeaderBrandName>Admin</HeaderBrandName></>}
            logoHref="/"
            actions={
              <IconButton size="sm" aria-label="Menu" onClick={() => setMobileOpen(true)}>
                <MenuIcon />
              </IconButton>
            }
            mobileActions={
              <IconButton size="sm" aria-label="Menu" onClick={() => setMobileOpen(true)}>
                <MenuIcon />
              </IconButton>
            }
          />
        }
        sidebar={
          <SideMenu
            items={sideMenuItems}
            activeId={activeId}
            onSelect={setActiveId}
          />
        }
        sidebarCollapsed={
          <NavRail
            items={navRailItems}
            activeId={activeId}
            onSelect={setActiveId}
            logo={<DuckLogo />}
          />
        }
        mobileOpen={mobileOpen}
        onMobileOpenChange={setMobileOpen}
        mobileMenuTitle="Menu"
      >
        <ContentBlock title="Dashboard" />
      </AdminLayout>
    );
  },
};

export const WithoutCollapsedSidebar: Story = {
  render: function NoRailStory() {
    const [activeId, setActiveId] = useState('dashboard');

    return (
      <AdminLayout
        header={
          <Header
            sticky
            logo={<><DuckLogo /> <HeaderBrandName>Admin</HeaderBrandName></>}
            logoHref="/"
          />
        }
        sidebar={
          <SideMenu
            items={sideMenuItems}
            activeId={activeId}
            onSelect={setActiveId}
          />
        }
      >
        <ContentBlock title="No NavRail variant" />
      </AdminLayout>
    );
  },
};

export const MobileView: Story = {
  globals: { viewport: { value: 'mobile1', isRotated: false } },
  parameters: {
    chromatic: { viewports: [375] },
  },
  render: function MobileStory() {
    const [activeId, setActiveId] = useState('dashboard');
    const [mobileOpen, setMobileOpen] = useState(true);

    return (
      <AdminLayout
        header={
          <Header
            sticky
            logo={<><DuckLogo /> <HeaderBrandName>Admin</HeaderBrandName></>}
            logoHref="/"
            mobileActions={
              <IconButton size="sm" aria-label="Menu" onClick={() => setMobileOpen(true)}>
                <MenuIcon />
              </IconButton>
            }
          />
        }
        sidebar={
          <SideMenu
            items={sideMenuItems}
            activeId={activeId}
            onSelect={setActiveId}
          />
        }
        sidebarCollapsed={
          <NavRail
            items={navRailItems}
            activeId={activeId}
            onSelect={setActiveId}
          />
        }
        mobileOpen={mobileOpen}
        onMobileOpenChange={setMobileOpen}
        mobileMenuTitle="Menu"
      >
        <ContentBlock title="Mobile — menu open" />
      </AdminLayout>
    );
  },
};
