import type { Meta, StoryObj } from '@storybook/react';
import { SiteLayout } from './SiteLayout';
import { Header, HeaderBrandName, BrandIcon } from '../Header';
import { IconButton } from '../IconButton';
import { Footer, FooterLinkGroup } from '../Footer';
import { Button } from '../Button';

const DuckLogo = () => (
  <BrandIcon src="/favicon-32x32.png" alt="MailDuck" />
);

const MenuIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <line x1="3" y1="6" x2="21" y2="6" />
    <line x1="3" y1="12" x2="21" y2="12" />
    <line x1="3" y1="18" x2="21" y2="18" />
  </svg>
);

const PlaceholderBlock = ({
  label,
  height = '120px',
}: {
  label: string;
  height?: string;
}) => (
  <div
    style={{
      height,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 8,
      border: '2px dashed #ccc',
      color: '#888',
      fontSize: 14,
    }}
  >
    {label}
  </div>
);

const meta: Meta<typeof SiteLayout> = {
  title: 'Layouts/SiteLayout',
  component: SiteLayout,
  parameters: {
    layout: 'fullscreen',
  },
  argTypes: {
    maxWidth: {
      control: 'select',
      options: ['sm', 'md', 'lg', 'xl', 'full'],
    },
    centered: { control: 'boolean' },
  },
};

export default meta;
type Story = StoryObj<typeof SiteLayout>;

export const Default: Story = {
  args: {
    children: (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16, padding: '24px 0' }}>
        <PlaceholderBlock label="Hero Section" height="200px" />
        <PlaceholderBlock label="Content Section" height="300px" />
        <PlaceholderBlock label="Another Section" height="150px" />
      </div>
    ),
  },
};

export const NarrowContent: Story = {
  args: {
    maxWidth: 'sm',
    children: (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16, padding: '24px 0' }}>
        <PlaceholderBlock label="Narrow Content (640px)" height="200px" />
        <PlaceholderBlock label="Great for blog posts" height="300px" />
      </div>
    ),
  },
};

export const WideContent: Story = {
  args: {
    maxWidth: 'xl',
    children: (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16, padding: '24px 0' }}>
        <PlaceholderBlock label="Wide Content (1440px)" height="200px" />
        <PlaceholderBlock label="For dashboards or galleries" height="300px" />
      </div>
    ),
  },
};

export const FullWidth: Story = {
  args: {
    maxWidth: 'full',
    children: (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16, padding: '24px 0' }}>
        <PlaceholderBlock label="Full Width Content" height="200px" />
        <PlaceholderBlock label="Edge to edge (with padding)" height="300px" />
      </div>
    ),
  },
};

export const WithHeaderAndFooter: Story = {
  render: () => (
    <SiteLayout
      header={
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
              <a href="#">Features</a>
              <a href="#">Pricing</a>
              <a href="#">Docs</a>
            </>
          }
          actions={
            <>
              <Button variant="ghost" size="sm">Sign in</Button>
              <Button variant="primary" size="sm">Get started</Button>
            </>
          }
          mobileActions={
            <IconButton size="sm" aria-label="Menu"><MenuIcon /></IconButton>
          }
        />
      }
      footer={
        <Footer
          logo={
            <>
              <DuckLogo />
              <span>MailDuck</span>
            </>
          }
          copyright="2026 MailDuck. All rights reserved."
        >
          <FooterLinkGroup
            title="Product"
            links={[
              { label: 'Features', href: '#' },
              { label: 'Pricing', href: '#' },
              { label: 'Changelog', href: '#' },
            ]}
          />
          <FooterLinkGroup
            title="Company"
            links={[
              { label: 'About', href: '#' },
              { label: 'Blog', href: '#' },
              { label: 'Careers', href: '#' },
            ]}
          />
        </Footer>
      }
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16, padding: '24px 0' }}>
        <PlaceholderBlock label="Hero" height="200px" />
        <PlaceholderBlock label="Features" height="300px" />
        <PlaceholderBlock label="Testimonials" height="200px" />
      </div>
    </SiteLayout>
  ),
};

export const LandingPage: Story = {
  render: () => (
    <SiteLayout
      header={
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
              <a href="#">Features</a>
              <a href="#">Pricing</a>
              <a href="#">Docs</a>
            </>
          }
          actions={<Button variant="primary" size="sm">Get started free</Button>}
          mobileActions={
            <IconButton size="sm" aria-label="Menu"><MenuIcon /></IconButton>
          }
        />
      }
      footer={
        <Footer
          logo={
            <>
              <DuckLogo />
              <span>MailDuck</span>
            </>
          }
          copyright="2026 MailDuck. All rights reserved."
        />
      }
    >
      <div style={{ padding: '64px 0', textAlign: 'center' }}>
        <h1 style={{ fontSize: 48, fontWeight: 800, margin: '0 0 16px' }}>
          Email testing made simple
        </h1>
        <p style={{ fontSize: 20, color: '#666', margin: '0 0 32px', maxWidth: 600, marginInline: 'auto' }}>
          Catch bugs before your users do. MailDuck intercepts emails in
          development so nothing reaches real inboxes.
        </p>
        <Button variant="primary">Start for free</Button>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 48, padding: '48px 0' }}>
        <PlaceholderBlock label="Feature Grid" height="300px" />
        <PlaceholderBlock label="Social Proof" height="200px" />
        <PlaceholderBlock label="CTA Section" height="160px" />
      </div>
    </SiteLayout>
  ),
};
