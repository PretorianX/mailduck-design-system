import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { WebmailAddressBook } from '../WebmailAddressBook';
import { WebmailCalendar } from '../WebmailCalendar';
import { WebmailInbox } from '../WebmailInbox';
import {
  FIXTURE_FORWARD_CONFIG,
  FIXTURE_SIEVE_FILTERS,
  FIXTURE_VACATION_CONFIG,
} from './WebmailFilters.fixtures';
import type { SieveFilterRule } from './sieveTypes';
import { WebmailFilters } from './WebmailFilters';
import type { WebmailFiltersProps } from './WebmailFilters';

const meta: Meta<typeof WebmailFilters> = {
  title: 'Sieve Rules/Flows',
  component: WebmailFilters,
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'End-to-end interactive user flows for MailDuck Sieve Rules & Automation, including unified NavRail navigation between Mail Inbox and Filters, designed from SOGo6-UI reverse-engineering and Stalwart JMAP Sieve (RFC 9661).',
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof WebmailFilters>;

function ConnectedSuiteFlow({
  startModule = 'filters',
  ...filterProps
}: WebmailFiltersProps & { startModule?: 'mail' | 'filters' }) {
  const [moduleId, setModuleId] = useState<string>(startModule);
  const [rules, setRules] = useState<SieveFilterRule[]>(
    filterProps.initialFilters ?? FIXTURE_SIEVE_FILTERS,
  );

  if (moduleId === 'mail') {
    return (
      <WebmailInbox
        activeModuleId="mail"
        onModuleSelect={setModuleId}
        onCreateFilterRule={(rule) =>
          setRules((prev) => [{ ...rule, id: `rule-${Date.now()}` }, ...prev])
        }
      />
    );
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
      {...filterProps}
      initialFilters={filterProps.empty ? undefined : rules}
      activeModuleId="filters"
      onModuleSelect={setModuleId}
    />
  );
}

export const Flow1_DeliveryPipelineOverview: Story = {
  name: '1. Delivery Pipeline & Priority List',
  render: () => <ConnectedSuiteFlow />,
};

export const Flow2_EmptyToFirstFilter: Story = {
  name: '2. Empty State → Create First Filter',
  render: () => <ConnectedSuiteFlow empty />,
};

export const Flow3_CreateMultiConditionRule: Story = {
  name: '3. Create Multi-Condition & Action Rule',
  render: () => (
    <ConnectedSuiteFlow
      initialSeedMessage={{
        from: 'Stripe Billing <receipts@stripe.com>',
        subject: 'Invoice #4821',
      }}
    />
  ),
};

export const Flow4_FilterMessagesLikeThisFromReader: Story = {
  name: '4. Inbox → Filters (NavRail + "Filter Messages Like This…")',
  render: () => <ConnectedSuiteFlow startModule="mail" />,
};

export const Flow5_ConflictAndValidationGuardrails: Story = {
  name: '5. Action Conflict & Validation Guardrails',
  render: () => (
    <ConnectedSuiteFlow
      initialFilters={[
        {
          id: 'rule-conflict-demo',
          name: 'Conflicting terminal & folder rule',
          enabled: true,
          matchMode: 'all',
          conditions: [
            {
              id: 'c-bad-1',
              field: 'header',
              headerName: 'Bad Header:',
              operator: 'regex',
              value: '[unclosed',
            },
          ],
          actions: [
            { id: 'a-c1', type: 'discard' },
            { id: 'a-c2', type: 'move_to', folder: 'Quarantine', createFolderIfMissing: true },
          ],
          stopProcessing: true,
        },
        ...FIXTURE_SIEVE_FILTERS.slice(1),
      ]}
      initialEditRuleId="rule-conflict-demo"
      showInitialModalValidation
    />
  ),
};

export const Flow6_ReadOnlyCustomSieveInspection: Story = {
  name: '6. Read-Only Custom Sieve Inspection',
  render: () => <ConnectedSuiteFlow initialEditRuleId="rule-custom-sieve" />,
};

export const Flow7_ScheduledOutOfOfficeVacation: Story = {
  name: '7. Out-of-Office Schedule & Loop Protection',
  render: () => (
    <ConnectedSuiteFlow
      initialSection="vacation"
      initialVacation={{
        ...FIXTURE_VACATION_CONFIG,
        enabled: true,
        hoursEnabled: true,
      }}
    />
  ),
};

export const Flow8_ForwardingWithoutCopyGuardrail: Story = {
  name: '8. Forwarding & No-Local-Copy Guardrail',
  render: () => (
    <ConnectedSuiteFlow
      initialSection="forwarding"
      initialForwarding={{
        ...FIXTURE_FORWARD_CONFIG,
        enabled: true,
        addresses: ['ops@atelier.studio', 'backup@atelier.studio'],
        keepCopy: false,
      }}
    />
  ),
};

export const Flow9_MobileFiltersExperience: Story = {
  name: '9. Mobile 390×844 Responsive Flow',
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
  render: () => <ConnectedSuiteFlow />,
};
