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
    placeholder: 'olivia@untitledui.com',
  },
};

export const WithLeadingIcon: Story = {
  args: {
    label: 'Email',
    placeholder: 'olivia@untitledui.com',
    leadingIcon: <MailIcon />,
  },
};

export const WithTrailingIcon: Story = {
  args: {
    label: 'Search',
    placeholder: 'Search...',
    leadingIcon: <SearchIcon />,
    trailingIcon: <ClearIcon />,
  },
};

export const WithPrefix: Story = {
  args: {
    label: 'Website',
    placeholder: 'www.untitledui.com',
    prefix: 'http://',
  },
};

export const WithSuffix: Story = {
  args: {
    label: 'Sale amount',
    placeholder: '1,000.00',
    prefix: '$',
    suffix: 'USD',
  },
};

export const Error: Story = {
  args: {
    variant: 'error',
    label: 'Email',
    placeholder: 'olivia@untitledui.com',
    leadingIcon: <MailIcon />,
    trailingIcon: <ClearIcon />,
    helperText: 'This is an error message.',
  },
};

export const WithHelperText: Story = {
  args: {
    label: 'Description',
    placeholder: 'Enter a description...',
    helperText: 'This is a hint text to help user.',
  },
};

export const Disabled: Story = {
  args: {
    disabled: true,
    label: 'Disabled',
    placeholder: 'Cannot edit',
  },
};
