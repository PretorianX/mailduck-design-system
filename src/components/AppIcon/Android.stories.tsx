import type { Meta, StoryObj } from '@storybook/react';
import { Preview } from '../../../.storybook/AeloMobilePreview';

export default {
  tags: ['!autodocs'],
  title: 'Mobile/Android',
  parameters: { layout: 'fullscreen' },
  globals: { viewport: { value: 'android360', isRotated: false } },
} satisfies Meta;

export const SignIn: StoryObj = {
  name: 'Sign in',
  render: () => <Preview key="Android-signIn" ios={false} initial="signIn" />,
};

export const SignInError: StoryObj = {
  name: 'Sign in error',
  render: () => <Preview key="Android-error" ios={false} initial="error" />,
};

export const Inbox: StoryObj = {
  name: 'Inbox',
  render: () => <Preview key="Android-inbox" ios={false} initial="inbox" />,
};

export const Reader: StoryObj = {
  name: 'Reader',
  render: () => <Preview key="Android-reader" ios={false} initial="reader" />,
};

export const Compact: StoryObj = {
  name: 'Compact · 320 px',
  globals: { viewport: { value: 'mobile1', isRotated: false } },
  render: () => <Preview key="compact" ios={false} initial="signIn" />,
};

export const Compose: StoryObj = {
  name: 'New message',
  render: () => <Preview key="Android-Compose" ios={false} initial="compose" />,
};

export const Reply: StoryObj = {
  name: 'Reply',
  render: () => <Preview key="Android-Reply" ios={false} initial="reply" />,
};

export const Forward: StoryObj = {
  name: 'Forward',
  render: () => <Preview key="Android-Forward" ios={false} initial="forward" />,
};

export const Actions: StoryObj = {
  name: 'Message actions',
  render: () => <Preview key="Android-Actions" ios={false} initial="actions" />,
};

export const Search: StoryObj = {
  name: 'Search',
  render: () => <Preview key="Android-Search" ios={false} initial="search" />,
};

export const Folders: StoryObj = {
  name: 'Folders',
  render: () => <Preview key="Android-Folders" ios={false} initial="folders" />,
};

export const Drafts: StoryObj = {
  name: 'Drafts',
  render: () => <Preview key="Android-Drafts" ios={false} initial="drafts" />,
};

export const Calendar: StoryObj = {
  name: 'Calendar',
  render: () => (
    <Preview
      key="Android-calendar"
      ios={false}
      initial="calendar"
      plan="free"
    />
  ),
};

export const Event: StoryObj = {
  name: 'New event',
  render: () => (
    <Preview key="Android-event" ios={false} initial="event" plan="free" />
  ),
};

export const Contacts: StoryObj = {
  name: 'Address book',
  render: () => (
    <Preview
      key="Android-contacts"
      ios={false}
      initial="contacts"
      plan="free"
    />
  ),
};

export const Contact: StoryObj = {
  name: 'New contact',
  render: () => (
    <Preview key="Android-contact" ios={false} initial="contact" plan="free" />
  ),
};

export const Filters: StoryObj = {
  name: 'Sieve filters',
  render: () => (
    <Preview key="Android-filters" ios={false} initial="filters" plan="free" />
  ),
};

export const Filter: StoryObj = {
  name: 'New filter',
  render: () => (
    <Preview key="Android-filter" ios={false} initial="filter" plan="free" />
  ),
};

export const Free: StoryObj = {
  name: 'Free plan · after login',
  render: () => (
    <Preview key="Android-free" ios={false} initial="free" plan="free" />
  ),
};

export const Paid: StoryObj = {
  name: 'Paid plan · sign in',
  render: () => (
    <Preview key="Android-paid" ios={false} initial="signIn" plan="paid" />
  ),
};
