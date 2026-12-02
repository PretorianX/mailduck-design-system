import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import type { SieveSectionId } from '../WebmailFilters/sieveTypes';
import { SievePipelineBar } from './SievePipelineBar';

const meta: Meta<typeof SievePipelineBar> = {
  title: 'Sieve Rules/SievePipelineBar',
  component: SievePipelineBar,
  parameters: {
    docs: {
      description: {
        component:
          'Visualizes the exact execution order of Forwarding, Auto-Reply (Vacation), Priority Filter Rules, and Inbox delivery so users never have to guess why a rule ran before or after another.',
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof SievePipelineBar>;

export const Default: Story = {
  render: function DefaultPipelineStory() {
    const [active, setActive] = useState<SieveSectionId>('filters');
    return (
      <SievePipelineBar
        activeSection={active}
        activeFilterCount={4}
        totalFilterCount={5}
        vacationEnabled={false}
        forwardingEnabled
        forwardingBeforeFilters
        forwardingKeepCopy
        onSelectSection={setActive}
      />
    );
  },
};

export const RedirectWithoutLocalCopy: Story = {
  render: () => (
    <SievePipelineBar
      activeSection="forwarding"
      activeFilterCount={3}
      totalFilterCount={3}
      vacationEnabled
      vacationBeforeFilters
      forwardingEnabled
      forwardingBeforeFilters
      forwardingKeepCopy={false}
    />
  ),
};
