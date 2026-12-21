import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { expect, within } from 'storybook/test';
import { Pagination } from './Pagination';

const meta: Meta<typeof Pagination> = {
  title: 'Components/Pagination',
  component: Pagination,
};

export default meta;
type Story = StoryObj<typeof Pagination>;

export const KnownTotal: Story = {
  render: function KnownTotalStory() {
    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState(25);
    return (
      <Pagination
        page={page}
        pageSize={pageSize}
        total={164}
        pageSizeOptions={[25, 50, 100]}
        onPageChange={setPage}
        onPageSizeChange={(size) => {
          setPageSize(size);
          setPage(1);
        }}
      />
    );
  },
};

export const UnknownTotal: Story = {
  render: function UnknownTotalStory() {
    const [page, setPage] = useState(2);
    return (
      <Pagination
        page={page}
        pageSize={25}
        hasMore
        onPageChange={setPage}
      />
    );
  },
};

export const Interaction: Story = {
  tags: ['interaction'],
  render: function InteractionStory() {
    const [page, setPage] = useState(1);
    return (
      <Pagination
        page={page}
        pageSize={25}
        total={164}
        onPageChange={setPage}
      />
    );
  },
  play: async ({ canvasElement, userEvent }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('1–25 of 164')).toBeVisible();
    await userEvent.click(canvas.getByRole('button', { name: 'Next page' }));
    await expect(canvas.getByText('26–50 of 164')).toBeVisible();
    await userEvent.click(canvas.getByRole('button', { name: 'Previous page' }));
    await expect(canvas.getByText('1–25 of 164')).toBeVisible();
  },
};
