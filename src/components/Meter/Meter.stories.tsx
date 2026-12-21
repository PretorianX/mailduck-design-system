import type { Meta, StoryObj } from '@storybook/react';
import { expect, within } from 'storybook/test';
import { Meter } from './Meter';

const meta: Meta<typeof Meter> = {
  title: 'Components/Meter',
  component: Meter,
};

export default meta;
type Story = StoryObj<typeof Meter>;

export const Default: Story = {
  args: {
    value: 42,
    label: 'Storage',
    valueText: '42 GB of 100 GB',
  },
};

export const Tones: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 16, maxWidth: 360 }}>
      <Meter value={30} tone="default" label="Default" />
      <Meter value={55} tone="accent" label="Accent" />
      <Meter value={80} tone="success" label="Success" />
      <Meter value={92} tone="error" label="Error" />
      <Meter value={40} size="sm" label="Small" />
    </div>
  ),
};

export const Interaction: Story = {
  tags: ['interaction'],
  args: {
    value: 42,
    label: 'Storage',
    valueText: '42 GB of 100 GB',
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const meter = canvas.getByRole('meter', { name: 'Storage' });
    await expect(meter).toHaveAttribute('aria-valuenow', '42');
    await expect(canvas.getByText('42 GB of 100 GB')).toBeVisible();
  },
};
