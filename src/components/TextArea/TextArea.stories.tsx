import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { TextArea } from './TextArea';

const meta: Meta<typeof TextArea> = {
  title: 'Components/TextArea',
  component: TextArea,
  argTypes: {
    variant: {
      control: 'select',
      options: ['default', 'error'],
    },
    disabled: { control: 'boolean' },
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
type Story = StoryObj<typeof TextArea>;

export const Default: Story = {
  args: {
    label: 'Description',
    placeholder: 'Enter a description...',
    helperText: 'This is a hint text to help user.',
  },
};

export const Filled: Story = {
  args: {
    label: 'Description',
    defaultValue: "A little about the company and the team that you'll be working with.",
    helperText: 'This is a hint text to help user.',
  },
};

export const Error: Story = {
  args: {
    variant: 'error',
    label: 'Description',
    defaultValue: "A little about the company and the team that you'll be working with.",
    helperText: 'This is an error message.',
  },
};

export const Disabled: Story = {
  args: {
    disabled: true,
    label: 'Description',
    placeholder: 'Enter a description...',
  },
};
