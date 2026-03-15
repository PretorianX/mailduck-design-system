import type { Meta, StoryObj } from '@storybook/react';
import { Modal } from './Modal';
import { Button } from '../Button';

const meta: Meta<typeof Modal> = {
  title: 'Components/Modal',
  component: Modal,
  argTypes: {
    open: { control: 'boolean' },
    maxWidth: { control: 'text' },
  },
  args: {
    open: true,
    title: 'Modal Title',
    onClose: () => {},
  },
};

export default meta;
type Story = StoryObj<typeof Modal>;

export const Default: Story = {
  args: {
    children: 'This is the modal body content. You can put any content here including forms, text, or other components.',
  },
};

export const WithFooter: Story = {
  args: {
    children: 'Are you sure you want to save these changes?',
    footer: (
      <>
        <Button variant="ghost" size="sm">Cancel</Button>
        <Button variant="primary" size="sm">Save</Button>
      </>
    ),
  },
};

export const WithoutFooter: Story = {
  args: {
    title: 'Information',
    children: 'This modal has no footer actions. It is purely informational.',
  },
};
