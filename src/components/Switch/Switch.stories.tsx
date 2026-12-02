import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Switch } from './Switch';

const meta: Meta<typeof Switch> = {
  title: 'Components/Switch',
  component: Switch,
  parameters: {
    docs: {
      description: {
        component:
          'Accessible role="switch" sliding toggle control for instant enable/disable states such as Sieve filter rules, auto-replies, and mail forwarding.',
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof Switch>;

export const Default: Story = {
  render: function DefaultSwitchStory() {
    const [checked, setChecked] = useState(true);
    return (
      <Switch
        checked={checked}
        onChange={setChecked}
        label="Enable filter rule"
        description="Active rules run automatically when new messages arrive."
      />
    );
  },
};

export const Small: Story = {
  render: function SmallSwitchStory() {
    const [checked, setChecked] = useState(false);
    return (
      <Switch
        size="sm"
        checked={checked}
        onChange={setChecked}
        aria-label="Toggle filter rule"
      />
    );
  },
};

export const Disabled: Story = {
  render: () => (
    <Switch
      checked
      disabled
      onChange={() => undefined}
      label="Managed by domain policy"
      description="Contact your administrator to modify this rule."
    />
  ),
};
