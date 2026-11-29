import type { Meta, StoryObj } from '@storybook/react';
import { ActionMenuItem } from './ActionMenuItem';

const meta: Meta<typeof ActionMenuItem> = {
  title: 'Components/ActionMenuItem',
  component: ActionMenuItem,
  decorators: [
    (Story) => (
      <div role="menu" style={{ width: 200 }}>
        <Story />
      </div>
    ),
  ],
  argTypes: {
    variant: {
      control: 'select',
      options: ['default', 'danger'],
    },
  },
};

export default meta;
type Story = StoryObj<typeof ActionMenuItem>;

export const Default: Story = {
  args: {
    children: 'Send Email',
  },
};

export const Danger: Story = {
  args: {
    variant: 'danger',
    children: 'Delete Account',
  },
};

export const WithIcon: Story = {
  args: {
    icon: '📧',
    children: 'Send Email',
  },
};

export const WithoutIcon: Story = {
  args: {
    children: 'Settings',
  },
};
