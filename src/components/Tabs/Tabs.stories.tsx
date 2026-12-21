import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { expect, within } from 'storybook/test';
import { Tabs } from './Tabs';

const meta: Meta<typeof Tabs> = {
  title: 'Components/Tabs',
  component: Tabs,
};

export default meta;
type Story = StoryObj<typeof Tabs>;

export const Default: Story = {
  render: function DefaultStory() {
    const [value, setValue] = useState('overview');
    return (
      <Tabs
        aria-label="Admin sections"
        value={value}
        onChange={setValue}
        tabs={[
          { id: 'overview', label: 'Overview' },
          { id: 'mailboxes', label: 'Mailboxes', count: 12 },
          { id: 'logs', label: 'Logs' },
        ]}
      />
    );
  },
};

export const Interaction: Story = {
  tags: ['interaction'],
  render: function InteractionStory() {
    const [value, setValue] = useState('overview');
    return (
      <>
        <Tabs
          id="admin-tabs"
          aria-label="Admin sections"
          value={value}
          onChange={setValue}
          tabs={[
            { id: 'overview', label: 'Overview', panelId: 'panel-overview' },
            {
              id: 'mailboxes',
              label: 'Mailboxes',
              count: 12,
              panelId: 'panel-mailboxes',
            },
            { id: 'logs', label: 'Logs', panelId: 'panel-logs' },
          ]}
        />
        <div
          id="panel-overview"
          role="tabpanel"
          hidden={value !== 'overview'}
        >
          Overview panel
        </div>
        <div
          id="panel-mailboxes"
          role="tabpanel"
          hidden={value !== 'mailboxes'}
        >
          Mailboxes panel
        </div>
        <div id="panel-logs" role="tabpanel" hidden={value !== 'logs'}>
          Logs panel
        </div>
      </>
    );
  },
  play: async ({ canvasElement, userEvent }) => {
    const canvas = within(canvasElement);
    const overview = canvas.getByRole('tab', { name: 'Overview' });
    overview.focus();
    await userEvent.keyboard('{ArrowRight}');
    await expect(canvas.getByRole('tab', { name: /Mailboxes/ })).toHaveFocus();
    await expect(canvas.getByRole('tab', { name: /Mailboxes/ })).toHaveAttribute(
      'aria-selected',
      'true',
    );
  },
};
