import type { Meta, StoryObj } from '@storybook/react';
import { ConfirmDialog } from './ConfirmDialog';

const meta: Meta<typeof ConfirmDialog> = {
  title: 'Components/ConfirmDialog',
  component: ConfirmDialog,
  argTypes: {
    open: { control: 'boolean' },
    variant: {
      control: 'select',
      options: ['default', 'danger'],
    },
  },
  args: {
    open: true,
    onConfirm: () => {},
    onCancel: () => {},
  },
};

export default meta;
type Story = StoryObj<typeof ConfirmDialog>;

export const Default: Story = {
  args: {
    title: 'Save Changes',
    message: 'Do you want to save the changes you made to this draft?',
    confirmLabel: 'Save',
    cancelLabel: 'Discard',
  },
};

export const Danger: Story = {
  args: {
    title: 'Delete Folder?',
    message: 'This will permanently delete the folder and all messages inside it. This action cannot be undone.',
    confirmLabel: 'Delete',
    cancelLabel: 'Cancel',
    variant: 'danger',
  },
};
