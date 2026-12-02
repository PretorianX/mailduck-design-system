import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { FIXTURE_FORWARD_CONFIG } from '../WebmailFilters/WebmailFilters.fixtures';
import { SieveForwardForm } from './SieveForwardForm';

const meta: Meta<typeof SieveForwardForm> = {
  title: 'Sieve Rules/SieveForwardForm',
  component: SieveForwardForm,
  parameters: {
    docs: {
      description: {
        component:
          'Multi-recipient Sieve redirect form supporting up to 10 email chips, RFC 3894 :copy retention, pipeline ordering, and explicit warning when local Inbox storage is disabled.',
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof SieveForwardForm>;

export const Default: Story = {
  render: function DefaultForwardStory() {
    const [value, setValue] = useState(FIXTURE_FORWARD_CONFIG);
    const [saved, setSaved] = useState('');
    return (
      <SieveForwardForm
        value={value}
        savedMessage={saved}
        onChange={(next) => {
          setSaved('');
          setValue(next);
        }}
        onSave={() => setSaved('Forwarding preferences saved.')}
      />
    );
  },
};

export const RedirectWithoutCopyWarning: Story = {
  render: function NoCopyWarningStory() {
    const [value, setValue] = useState({
      ...FIXTURE_FORWARD_CONFIG,
      addresses: ['ops@atelier.studio', 'compliance@atelier.studio'],
      keepCopy: false,
    });
    return (
      <SieveForwardForm
        value={value}
        onChange={setValue}
        onSave={() => undefined}
      />
    );
  },
};
