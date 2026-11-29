import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { Input } from './Input';

const MailIcon = () => (
  <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5">
    <rect x="2" y="4" width="16" height="12" rx="2" />
    <path d="M2 4l8 6 8-6" />
  </svg>
);

const SearchIcon = () => (
  <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5">
    <circle cx="9" cy="9" r="6" />
    <path d="M13.5 13.5L17 17" />
  </svg>
);

const ClearIcon = () => (
  <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
    <circle cx="10" cy="10" r="7" opacity="0.3" />
    <path d="M7.5 7.5l5 5M12.5 7.5l-5 5" />
  </svg>
);

const meta: Meta<typeof Input> = {
  title: 'Components/Input',
  component: Input,
  argTypes: {
    variant: {
      control: 'select',
      options: ['default', 'error'],
    },
    disabled: { control: 'boolean' },
    placeholder: { control: 'text' },
    label: { control: 'text' },
    helperText: { control: 'text' },
    prefix: { control: 'text' },
  },
  args: {
    placeholder: 'Enter text...',
  },
  decorators: [
    (Story) => (
      <div style={{ maxWidth: 340 }}>
        <Story />
      </div>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof Input>;

export const Default: Story = {
  args: {
    label: 'Email',
    placeholder: 'alex@mailduck.io',
  },
};

export const WithLeadingIcon: Story = {
  args: {
    label: 'Email',
    placeholder: 'alex@mailduck.io',
    leadingIcon: <MailIcon />,
  },
};

export const WithTrailingIcon: Story = {
  args: {
    label: 'Search',
    placeholder: 'Search messages...',
    leadingIcon: <SearchIcon />,
    trailingIcon: <ClearIcon />,
  },
};

export const WithPrefix: Story = {
  args: {
    label: 'Alias domain',
    placeholder: 'mailduck.io',
    prefix: '@',
  },
};

export const WithSuffix: Story = {
  args: {
    label: 'Mailbox quota',
    placeholder: '1024',
    suffix: 'MB',
  },
};

export const Error: Story = {
  args: {
    variant: 'error',
    label: 'Email',
    placeholder: 'alex@mailduck.io',
    leadingIcon: <MailIcon />,
    trailingIcon: <ClearIcon />,
    helperText: 'Use a valid MailDuck address.',
  },
};

export const WithHelperText: Story = {
  args: {
    label: 'Mailbox note',
    placeholder: 'Add internal context...',
    helperText: 'Visible only to admins.',
  },
};

export const Disabled: Story = {
  args: {
    disabled: true,
    label: 'Disabled',
    placeholder: 'Cannot edit',
  },
};
