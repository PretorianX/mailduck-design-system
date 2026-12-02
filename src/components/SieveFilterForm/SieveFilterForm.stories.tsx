import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import styled from 'styled-components';
import {
  FIXTURE_SIEVE_FILTERS,
  FIXTURE_SIEVE_FOLDERS,
  FIXTURE_SIEVE_LABELS,
} from '../WebmailFilters/WebmailFilters.fixtures';
import { createEmptyFilterRule } from '../WebmailFilters/sieveUtils';
import { SieveFilterForm } from './SieveFilterForm';
import { SieveFilterFormModal } from './SieveFilterFormModal';

const Frame = styled.div`
  max-width: 760px;
  padding: ${({ theme }) => theme.spacing.lg};
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.borderRadius.xl};
`;

const meta: Meta<typeof SieveFilterForm> = {
  title: 'Sieve Rules/SieveFilterForm',
  component: SieveFilterForm,
  parameters: {
    docs: {
      description: {
        component:
          'Controlled Sieve filter rule builder supporting all 8 condition fields (including CC, Body, Custom Header, and KB/MB Size), human-friendly actions, terminal conflict guardrails, read-only Sieve inspection, and live RFC 5228 preview.',
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof SieveFilterForm>;

export const CreateNew: Story = {
  render: function CreateNewStory() {
    const [rule, setRule] = useState(createEmptyFilterRule('story-new'));
    return (
      <Frame>
        <SieveFilterForm
          value={rule}
          folders={FIXTURE_SIEVE_FOLDERS}
          labels={FIXTURE_SIEVE_LABELS}
          onChange={setRule}
          onSubmit={() => undefined}
          onCancel={() => undefined}
        />
      </Frame>
    );
  },
};

export const EditComplexRule: Story = {
  render: function EditRuleStory() {
    const [rule, setRule] = useState(FIXTURE_SIEVE_FILTERS[1]);
    return (
      <Frame>
        <SieveFilterForm
          value={rule}
          folders={FIXTURE_SIEVE_FOLDERS}
          labels={FIXTURE_SIEVE_LABELS}
          onChange={setRule}
          onSubmit={() => undefined}
          onCancel={() => undefined}
        />
      </Frame>
    );
  },
};

export const ConflictAndValidationGuardrails: Story = {
  render: function ConflictStory() {
    const [rule, setRule] = useState({
      ...FIXTURE_SIEVE_FILTERS[2],
      conditions: [
        {
          id: 'c-bad-hdr',
          field: 'header' as const,
          headerName: 'Invalid Header:',
          operator: 'regex' as const,
          value: '[unclosed',
        },
      ],
      actions: [
        { id: 'a-disc', type: 'discard' as const },
        { id: 'a-move', type: 'move_to' as const, folder: 'Billing' },
      ],
    });
    return (
      <Frame>
        <SieveFilterForm
          value={rule}
          folders={FIXTURE_SIEVE_FOLDERS}
          labels={FIXTURE_SIEVE_LABELS}
          showInitialValidation
          onChange={setRule}
          onSubmit={() => undefined}
          onCancel={() => undefined}
        />
      </Frame>
    );
  },
};

export const ReadOnlyCustomSieve: Story = {
  render: () => (
    <Frame>
      <SieveFilterForm
        value={FIXTURE_SIEVE_FILTERS[4]}
        folders={FIXTURE_SIEVE_FOLDERS}
        labels={FIXTURE_SIEVE_LABELS}
        onChange={() => undefined}
        onSubmit={() => undefined}
        onCancel={() => undefined}
      />
    </Frame>
  ),
};

export const ModalEditor: Story = {
  render: function ModalEditorStory() {
    const [open, setOpen] = useState(true);
    const [rule, setRule] = useState(FIXTURE_SIEVE_FILTERS[0]);
    return (
      <SieveFilterFormModal
        open={open}
        title={`Edit filter: ${rule.name}`}
        value={rule}
        folders={FIXTURE_SIEVE_FOLDERS}
        labels={FIXTURE_SIEVE_LABELS}
        onChange={setRule}
        onSubmit={() => setOpen(false)}
        onCancel={() => setOpen(false)}
      />
    );
  },
};
