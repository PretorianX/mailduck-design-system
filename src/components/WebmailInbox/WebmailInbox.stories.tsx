import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { WebmailAddressBook } from '../WebmailAddressBook';
import { WebmailCalendar } from '../WebmailCalendar';
import { WebmailFilters } from '../WebmailFilters';
import { FIXTURE_SIEVE_FILTERS } from '../WebmailFilters/WebmailFilters.fixtures';
import type { SieveFilterRule } from '../WebmailFilters/sieveTypes';
import { WebmailInbox } from './WebmailInbox';

const meta: Meta<typeof WebmailInbox> = {
  title: 'Layouts/WebmailInbox',
  component: WebmailInbox,
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'Composed mail client layout with unified thin left NavRail (Mail · Calendar · Contacts · Filters), folder sidebar, accordion message list, and "Filter messages like this…" entry point into Sieve rules.',
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof WebmailInbox>;

function InteractiveWebmailSuite({ empty = false }: { empty?: boolean }) {
  const [moduleId, setModuleId] = useState('mail');
  const [filters, setFilters] = useState<SieveFilterRule[]>(FIXTURE_SIEVE_FILTERS);

  if (moduleId === 'calendar') {
    return (
      <WebmailCalendar
        activeModuleId="calendar"
        onModuleSelect={setModuleId}
      />
    );
  }

  if (moduleId === 'contacts') {
    return (
      <WebmailAddressBook
        activeModuleId="contacts"
        onModuleSelect={setModuleId}
      />
    );
  }

  if (moduleId === 'filters') {
    return (
      <WebmailFilters
        activeModuleId="filters"
        initialFilters={filters}
        onModuleSelect={setModuleId}
      />
    );
  }

  return (
    <WebmailInbox
      empty={empty}
      activeModuleId="mail"
      onModuleSelect={setModuleId}
      onCreateFilterRule={(rule) =>
        setFilters((prev) => [{ ...rule, id: `rule-${Date.now()}` }, ...prev])
      }
    />
  );
}

export const DesktopInbox: Story = {
  name: 'DesktopInbox',
  render: () => <InteractiveWebmailSuite />,
};

export const MobileInbox: Story = {
  name: 'MobileInbox',
  parameters: {
    layout: 'fullscreen',
    viewport: {
      defaultViewport: 'mobile390',
      viewports: {
        mobile390: {
          name: 'Mobile 390×844',
          styles: { width: '390px', height: '844px' },
          type: 'mobile',
        },
      },
    },
    chromatic: { viewports: [390] },
  },
  render: () => <InteractiveWebmailSuite />,
};

export const EmptyFolder: Story = {
  name: 'EmptyFolder',
  render: () => <InteractiveWebmailSuite empty />,
};
