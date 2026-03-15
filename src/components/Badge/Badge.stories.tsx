import type { Meta, StoryObj } from '@storybook/react';
import { Badge } from './Badge';

const meta: Meta<typeof Badge> = {
  title: 'Components/Badge',
  component: Badge,
  argTypes: {
    variant: {
      control: 'select',
      options: ['default', 'accent', 'error', 'success'],
    },
    size: {
      control: 'select',
      options: ['sm', 'md'],
    },
  },
  args: {
    children: '3',
  },
};

export default meta;
type Story = StoryObj<typeof Badge>;

export const Default: Story = {
  args: {
    variant: 'default',
  },
};

export const Accent: Story = {
  args: {
    variant: 'accent',
  },
};

export const Error: Story = {
  args: {
    variant: 'error',
  },
};

export const Success: Story = {
  args: {
    variant: 'success',
  },
};

export const Small: Story = {
  args: {
    size: 'sm',
    children: '9',
  },
};

export const LargeNumber: Story = {
  args: {
    children: '99+',
  },
};
