import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { expect, within } from 'storybook/test';
import { Table } from './Table';
import type { TableSortDirection } from './Table';

interface MailboxRow {
  id: string;
  name: string;
  used: string;
  status: string;
}

const rows: MailboxRow[] = [
  { id: '1', name: 'Inbox', used: '1.2 GB', status: 'Active' },
  { id: '2', name: 'Archive', used: '8.4 GB', status: 'Active' },
  { id: '3', name: 'Spam', used: '120 MB', status: 'Paused' },
];

const columns = [
  { key: 'name', header: 'Mailbox', sortable: true },
  { key: 'used', header: 'Used', align: 'right' as const, sortable: true },
  { key: 'status', header: 'Status' },
];

const meta: Meta<typeof Table<MailboxRow>> = {
  title: 'Components/Table',
  component: Table,
};

export default meta;
type Story = StoryObj<typeof Table<MailboxRow>>;

export const Default: Story = {
  render: () => (
    <Table columns={columns} data={rows} rowKey={(row) => row.id} />
  ),
};

export const Sortable: Story = {
  render: function SortableStory() {
    const [sortKey, setSortKey] = useState('name');
    const [sortDirection, setSortDirection] =
      useState<TableSortDirection>('ascending');
    return (
      <Table
        columns={columns}
        data={rows}
        rowKey={(row) => row.id}
        sortKey={sortKey}
        sortDirection={sortDirection}
        onSortChange={(key, direction) => {
          setSortKey(key);
          setSortDirection(direction);
        }}
        stickyHeader
      />
    );
  },
};

export const Compact: Story = {
  render: () => (
    <Table
      columns={columns}
      data={rows}
      rowKey={(row) => row.id}
      density="compact"
    />
  ),
};

export const Loading: Story = {
  render: () => (
    <Table
      columns={columns}
      data={[] as MailboxRow[]}
      rowKey={(row) => row.id}
      loading
    />
  ),
};

export const Empty: Story = {
  render: () => (
    <Table
      columns={columns}
      data={[] as MailboxRow[]}
      rowKey={(row) => row.id}
      empty="No mailboxes"
    />
  ),
};

export const Interaction: Story = {
  tags: ['interaction'],
  render: function InteractionStory() {
    const [sortKey, setSortKey] = useState('name');
    const [sortDirection, setSortDirection] =
      useState<TableSortDirection>('ascending');
    const [activated, setActivated] = useState('');
    return (
      <>
        <Table
          columns={columns}
          data={rows}
          rowKey={(row) => row.id}
          sortKey={sortKey}
          sortDirection={sortDirection}
          onSortChange={(key, direction) => {
            setSortKey(key);
            setSortDirection(direction);
          }}
          onRowActivate={(row) => setActivated(row.name)}
        />
        <p>{activated ? `Opened ${activated}` : 'No mailbox opened'}</p>
      </>
    );
  },
  play: async ({ canvasElement, userEvent }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'Mailbox' }));
    await expect(
      canvas.getByRole('columnheader', { name: 'Mailbox' }),
    ).toHaveAttribute('aria-sort', 'descending');
    await userEvent.click(canvas.getByText('Inbox'));
    await expect(canvas.getByText('Opened Inbox')).toBeVisible();
  },
};
