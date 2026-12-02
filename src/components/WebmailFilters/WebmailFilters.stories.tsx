import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { WebmailAddressBook } from '../WebmailAddressBook';
import { WebmailCalendar } from '../WebmailCalendar';
import { WebmailInbox } from '../WebmailInbox';
import { WebmailFilters } from './WebmailFilters';
import type { WebmailFiltersProps } from './WebmailFilters';

const meta: Meta<typeof WebmailFilters> = {
  title: 'Layouts/WebmailFilters',
  component: WebmailFilters,
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'Composed webmail Sieve rules & mail automation shell (Filters, Out-of-Office Auto-Reply, Forwarding, and Compiled Sieve Script) with unified thin left NavRail, bottom-pinned sidebar CTA, visual delivery pipeline, and immediate persistence.',
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof WebmailFilters>;

function ConnectedFiltersShell(props: WebmailFiltersProps) {
  const [moduleId, setModuleId] = useState('filters');

  if (moduleId === 'mail') {
    return <WebmailInbox activeModuleId="mail" onModuleSelect={setModuleId} />;
  }
  if (moduleId === 'calendar') {
    return (
      <WebmailCalendar activeModuleId="calendar" onModuleSelect={setModuleId} />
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

  return (
    <WebmailFilters
      {...props}
      activeModuleId="filters"
      onModuleSelect={setModuleId}
    />
  );
}

export const DesktopFilters: Story = {
  name: 'DesktopFilters',
  render: () => <ConnectedFiltersShell />,
};

export const VacationAutoReply: Story = {
  name: 'VacationAutoReply',
  render: () => <ConnectedFiltersShell initialSection="vacation" />,
};

export const Forwarding: Story = {
  name: 'Forwarding',
  render: () => <ConnectedFiltersShell initialSection="forwarding" />,
};

export const CompiledSieveScript: Story = {
  name: 'CompiledSieveScript',
  render: () => <ConnectedFiltersShell initialSection="script" />,
};

export const Empty: Story = {
  name: 'Empty',
  render: () => <ConnectedFiltersShell empty />,
};

export const DisabledByAdmin: Story = {
  name: 'DisabledByAdmin',
  render: () => <ConnectedFiltersShell disabledByAdmin />,
};

export const Mobile: Story = {
  name: 'Mobile',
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
  render: () => <ConnectedFiltersShell />,
};
