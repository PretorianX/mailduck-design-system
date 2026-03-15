import type { Meta, StoryObj } from '@storybook/react';
import { Card } from './Card';

const meta: Meta<typeof Card> = {
  title: 'Components/Card',
  component: Card,
  argTypes: {
    variant: {
      control: 'select',
      options: ['default', 'elevated'],
    },
    padding: {
      control: 'select',
      options: ['sm', 'md', 'lg'],
    },
  },
  args: {
    children: 'Card content goes here. This is a MailDuck design system card.',
  },
};

export default meta;
type Story = StoryObj<typeof Card>;

export const Default: Story = {
  args: {
    variant: 'default',
  },
};

export const Elevated: Story = {
  args: {
    variant: 'elevated',
  },
};

export const SmallPadding: Story = {
  args: {
    padding: 'sm',
  },
};

export const LargePadding: Story = {
  args: {
    padding: 'lg',
    children:
      'This card has large padding, giving the content more breathing room.',
  },
};
