import type { Meta, StoryObj } from '@storybook/react';
import { Toggle } from './Toggle';

const meta: Meta<typeof Toggle> = {
  title: 'Components/Toggle',
  component: Toggle,
  argTypes: {
    size: {
      control: 'select',
      options: ['sm', 'md'],
    },
    pressed: { control: 'boolean' },
  },
  args: {
    children: 'Filter',
  },
};

export default meta;
type Story = StoryObj<typeof Toggle>;

export const Pressed: Story = {
  args: {
    pressed: true,
    onToggle: () => {},
  },
};

export const Unpressed: Story = {
  args: {
    pressed: false,
    onToggle: () => {},
  },
};

export const SmallPressed: Story = {
  args: {
    pressed: true,
    size: 'sm',
    onToggle: () => {},
  },
};

export const SmallUnpressed: Story = {
  args: {
    pressed: false,
    size: 'sm',
    onToggle: () => {},
  },
};
