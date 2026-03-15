import type { Meta, StoryObj } from '@storybook/react';
import { SrOnly } from './SrOnly';

const meta: Meta<typeof SrOnly> = {
  title: 'Components/SrOnly',
  component: SrOnly,
};

export default meta;
type Story = StoryObj<typeof SrOnly>;

export const Default: Story = {
  args: {
    children: 'This text is only visible to screen readers',
  },
};
