import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import {
  FIXTURE_SIEVE_FILTERS,
  FIXTURE_SIEVE_FOLDERS,
  FIXTURE_SIEVE_LABELS,
} from '../WebmailFilters/WebmailFilters.fixtures';
import { SieveFilterRow } from './SieveFilterRow';

const meta: Meta<typeof SieveFilterRow> = {
  title: 'Sieve Rules/SieveFilterRow',
  component: SieveFilterRow,
  parameters: {
    docs: {
      description: {
        component:
          'Scannable priority filter card showing priority index, instant enable/disable Switch, human-readable If → Then summary badges, keyboard-accessible Up/Down ordering, and Edit/Duplicate/Delete controls.',
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof SieveFilterRow>;

export const ActiveRule: Story = {
  render: function ActiveRuleStory() {
    const [rule, setRule] = useState(FIXTURE_SIEVE_FILTERS[1]);
    return (
      <SieveFilterRow
        rule={rule}
        priority={1}
        totalCount={4}
        folders={FIXTURE_SIEVE_FOLDERS}
        labels={FIXTURE_SIEVE_LABELS}
        onToggleEnabled={(_, enabled) => setRule((prev) => ({ ...prev, enabled }))}
        onMoveUp={() => undefined}
        onMoveDown={() => undefined}
        onEdit={() => undefined}
        onDuplicate={() => undefined}
        onDelete={() => undefined}
      />
    );
  },
};

export const PausedRule: Story = {
  render: () => (
    <SieveFilterRow
      rule={FIXTURE_SIEVE_FILTERS[3]}
      priority={4}
      totalCount={5}
      folders={FIXTURE_SIEVE_FOLDERS}
      labels={FIXTURE_SIEVE_LABELS}
      onToggleEnabled={() => undefined}
      onEdit={() => undefined}
      onDelete={() => undefined}
    />
  ),
};

export const ReadOnlyCustomSieve: Story = {
  render: () => (
    <SieveFilterRow
      rule={FIXTURE_SIEVE_FILTERS[4]}
      priority={5}
      totalCount={5}
      onToggleEnabled={() => undefined}
      onEdit={() => undefined}
      onDelete={() => undefined}
    />
  ),
};
