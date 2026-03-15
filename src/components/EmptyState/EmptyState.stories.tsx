import type { Meta, StoryObj } from '@storybook/react';
import { EmptyState } from './EmptyState';

const meta: Meta<typeof EmptyState> = {
  title: 'Components/EmptyState',
  component: EmptyState,
};

export default meta;
type Story = StoryObj<typeof EmptyState>;

export const Default: Story = {
  args: {
    title: 'No results found',
  },
};

export const WithDescription: Story = {
  args: {
    title: 'No messages yet',
    description: 'When you receive messages, they will appear here.',
  },
};

export const WithIcon: Story = {
  args: {
    icon: '📭',
    title: 'Your inbox is empty',
    description: 'New messages will show up here.',
  },
};
