import type { Meta, StoryObj } from '@storybook/react';
import { Avatar } from './Avatar';

const meta: Meta<typeof Avatar> = {
  title: 'Components/Avatar',
  component: Avatar,
  argTypes: {
    size: {
      control: 'select',
      options: ['sm', 'md', 'lg'],
    },
  },
  args: {
    name: 'Alice Johnson',
  },
};

export default meta;
type Story = StoryObj<typeof Avatar>;

export const WithInitial: Story = {
  args: {
    name: 'Alice Johnson',
  },
};

export const WithImage: Story = {
  args: {
    name: 'Bob Smith',
    src: 'https://i.pravatar.cc/150?u=bob',
  },
};

export const Small: Story = {
  args: {
    size: 'sm',
  },
};

export const Medium: Story = {
  args: {
    size: 'md',
  },
};

export const Large: Story = {
  args: {
    size: 'lg',
  },
};
