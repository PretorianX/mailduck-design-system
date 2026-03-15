import type { Meta, StoryObj } from '@storybook/react';
import { Footer } from './Footer';

const DuckLogo = () => (
  <svg width="24" height="24" viewBox="0 0 32 32" fill="none">
    <circle cx="16" cy="16" r="14" fill="#FF6B00" />
    <text x="16" y="21" textAnchor="middle" fill="#fff" fontSize="16" fontWeight="700">D</text>
  </svg>
);

const TwitterIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M23 3a10.9 10.9 0 01-3.14 1.53 4.48 4.48 0 00-7.86 3v1A10.66 10.66 0 013 4s-4 9 5 13a11.64 11.64 0 01-7 2c9 5 20 0 20-11.5a4.5 4.5 0 00-.08-.83A7.72 7.72 0 0023 3z" />
  </svg>
);

const GithubIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 00-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0020 4.77 5.07 5.07 0 0019.91 1S18.73.65 16 2.48a13.38 13.38 0 00-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 005 4.77a5.44 5.44 0 00-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 009 18.13V22" />
  </svg>
);

const meta: Meta<typeof Footer> = {
  title: 'Layout/Footer',
  component: Footer,
  parameters: {
    layout: 'fullscreen',
  },
};

export default meta;
type Story = StoryObj<typeof Footer>;

export const Full: Story = {
  render: () => (
    <Footer
      logo={
        <>
          <DuckLogo />
          <span>MailDuck</span>
        </>
      }
      groups={[
        {
          title: 'Product',
          links: [
            { label: 'Features', href: '#' },
            { label: 'Pricing', href: '#' },
            { label: 'Changelog', href: '#' },
            { label: 'Roadmap', href: '#' },
          ],
        },
        {
          title: 'Company',
          links: [
            { label: 'About', href: '#' },
            { label: 'Blog', href: '#' },
            { label: 'Careers', href: '#' },
          ],
        },
        {
          title: 'Resources',
          links: [
            { label: 'Documentation', href: '#' },
            { label: 'API Reference', href: '#' },
            { label: 'Support', href: '#' },
          ],
        },
        {
          title: 'Legal',
          links: [
            { label: 'Privacy Policy', href: '#' },
            { label: 'Terms of Service', href: '#' },
            { label: 'Cookie Policy', href: '#' },
          ],
        },
      ]}
      social={
        <>
          <a href="#" aria-label="Twitter" style={{ color: 'inherit' }}><TwitterIcon /></a>
          <a href="#" aria-label="GitHub" style={{ color: 'inherit' }}><GithubIcon /></a>
        </>
      }
      copyright="© 2026 MailDuck. All rights reserved."
      bottom={
        <span>
          <a href="#" style={{ color: 'inherit' }}>Privacy</a>
          {' · '}
          <a href="#" style={{ color: 'inherit' }}>Terms</a>
        </span>
      }
    />
  ),
};

export const Minimal: Story = {
  render: () => (
    <Footer copyright="© 2026 MailDuck. All rights reserved." />
  ),
};

export const WithLogo: Story = {
  render: () => (
    <Footer
      logo={
        <>
          <DuckLogo />
          <span>MailDuck</span>
        </>
      }
      copyright="© 2026 MailDuck"
      social={
        <>
          <a href="#" aria-label="Twitter" style={{ color: 'inherit' }}><TwitterIcon /></a>
          <a href="#" aria-label="GitHub" style={{ color: 'inherit' }}><GithubIcon /></a>
        </>
      }
    />
  ),
};

export const TwoColumns: Story = {
  render: () => (
    <Footer
      groups={[
        {
          title: 'Product',
          links: [
            { label: 'Features', href: '#' },
            { label: 'Pricing', href: '#' },
          ],
        },
        {
          title: 'Support',
          links: [
            { label: 'Help Center', href: '#' },
            { label: 'Contact', href: '#' },
          ],
        },
      ]}
      copyright="© 2026 MailDuck"
    />
  ),
};
