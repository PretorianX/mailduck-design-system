import type { Meta, StoryObj } from '@storybook/react-vite';
import { ReadOnlyBanner } from './ReadOnlyBanner';

const meta: Meta<typeof ReadOnlyBanner> = {
  title: 'Components/ReadOnlyBanner',
  component: ReadOnlyBanner,
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Informational notice for non-writable books (subscriptions, global directories). Uses `role="status"` so it is announced politely.',
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof ReadOnlyBanner>;

export const Default: Story = {};

export const WithBookName: Story = {
  args: { bookName: 'Birthdays' },
};

export const CustomMessage: Story = {
  args: { children: 'This directory is managed by your administrator.' },
};
