import type { Meta, StoryObj } from '@storybook/react';
import { Preview } from '../../../.storybook/AeloMobilePreview';

export default {
  tags: ['!autodocs'],
  title: 'Mobile/iOS',
  parameters: { layout: 'fullscreen' },
  globals: { viewport: { value: 'mobile390', isRotated: false } },
} satisfies Meta;

export const SignIn: StoryObj = {
  name: 'Sign in',
  render: () => <Preview key="iOS-signIn" ios={true} initial="signIn" />,
};

export const SignInError: StoryObj = {
  name: 'Sign in error',
  render: () => <Preview key="iOS-error" ios={true} initial="error" />,
};

export const Inbox: StoryObj = {
  name: 'Inbox',
  render: () => <Preview key="iOS-inbox" ios={true} initial="inbox" />,
};

export const Reader: StoryObj = {
  name: 'Reader',
  render: () => <Preview key="iOS-reader" ios={true} initial="reader" />,
};

export const Compose: StoryObj = {
  name: 'New message',
  render: () => <Preview key="iOS-Compose" ios={true} initial="compose" />,
};

export const Reply: StoryObj = {
  name: 'Reply',
  render: () => <Preview key="iOS-Reply" ios={true} initial="reply" />,
};

export const Forward: StoryObj = {
  name: 'Forward',
  render: () => <Preview key="iOS-Forward" ios={true} initial="forward" />,
};

export const Actions: StoryObj = {
  name: 'Message actions',
  render: () => <Preview key="iOS-Actions" ios={true} initial="actions" />,
};

export const Search: StoryObj = {
  name: 'Search',
  render: () => <Preview key="iOS-Search" ios={true} initial="search" />,
};

export const Folders: StoryObj = {
  name: 'Folders',
  render: () => <Preview key="iOS-Folders" ios={true} initial="folders" />,
};

export const Drafts: StoryObj = {
  name: 'Drafts',
  render: () => <Preview key="iOS-Drafts" ios={true} initial="drafts" />,
};

export const Calendar: StoryObj = {
  name: 'Calendar',
  render: () => (
    <Preview key="iOS-calendar" ios={true} initial="calendar" plan="free" />
  ),
};

export const Event: StoryObj = {
  name: 'New event',
  render: () => (
    <Preview key="iOS-event" ios={true} initial="event" plan="free" />
  ),
};

export const Contacts: StoryObj = {
  name: 'Address book',
  render: () => (
    <Preview key="iOS-contacts" ios={true} initial="contacts" plan="free" />
  ),
};

export const Contact: StoryObj = {
  name: 'New contact',
  render: () => (
    <Preview key="iOS-contact" ios={true} initial="contact" plan="free" />
  ),
};

export const Filters: StoryObj = {
  name: 'Sieve filters',
  render: () => (
    <Preview key="iOS-filters" ios={true} initial="filters" plan="free" />
  ),
};

export const Filter: StoryObj = {
  name: 'New filter',
  render: () => (
    <Preview key="iOS-filter" ios={true} initial="filter" plan="free" />
  ),
};

export const Free: StoryObj = {
  name: 'Free plan · after login',
  render: () => (
    <Preview key="iOS-free" ios={true} initial="free" plan="free" />
  ),
};

export const Paid: StoryObj = {
  name: 'Paid plan · sign in',
  render: () => (
    <Preview key="iOS-paid" ios={true} initial="signIn" plan="paid" />
  ),
};
