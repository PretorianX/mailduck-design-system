import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { expect, within } from 'storybook/test';
import { SegmentedControl } from './SegmentedControl';

const meta: Meta<typeof SegmentedControl> = {
  title: 'Components/SegmentedControl',
  component: SegmentedControl,
};

export default meta;
type Story = StoryObj<typeof SegmentedControl>;

export const Default: Story = {
  render: function DefaultStory() {
    const [value, setValue] = useState('all');
    return (
      <SegmentedControl
        aria-label="Mailbox filter"
        value={value}
        onChange={setValue}
        options={[
          { value: 'all', label: 'All', count: 24 },
          { value: 'active', label: 'Active', count: 18 },
          { value: 'paused', label: 'Paused', count: 6 },
        ]}
      />
    );
  },
};

export const Small: Story = {
  render: function SmallStory() {
    const [value, setValue] = useState('day');
    return (
      <SegmentedControl
        aria-label="Range"
        size="sm"
        value={value}
        onChange={setValue}
        options={[
          { value: 'day', label: 'Day' },
          { value: 'week', label: 'Week' },
          { value: 'month', label: 'Month' },
        ]}
      />
    );
  },
};

export const Interaction: Story = {
  tags: ['interaction'],
  render: function InteractionStory() {
    const [value, setValue] = useState('all');
    return (
      <SegmentedControl
        aria-label="Mailbox filter"
        value={value}
        onChange={setValue}
        options={[
          { value: 'all', label: 'All', count: 24 },
          { value: 'active', label: 'Active', count: 18 },
          { value: 'paused', label: 'Paused', count: 6 },
        ]}
      />
    );
  },
  play: async ({ canvasElement, userEvent }) => {
    const canvas = within(canvasElement);
    canvas.getByRole('radio', { name: /All/ }).focus();
    await userEvent.keyboard('{ArrowRight}');
    await expect(canvas.getByRole('radio', { name: /Active/ })).toHaveFocus();
    await expect(canvas.getByRole('radio', { name: /Active/ })).toHaveAttribute(
      'aria-checked',
      'true',
    );
  },
};
