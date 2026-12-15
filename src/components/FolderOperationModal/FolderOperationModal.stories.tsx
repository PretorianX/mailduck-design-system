import type { Meta, StoryObj } from '@storybook/react';
import { FolderOperationModal } from './FolderOperationModal';

const meta: Meta<typeof FolderOperationModal> = {
  title: 'Components/FolderOperationModal',
  component: FolderOperationModal,
  parameters: { layout: 'fullscreen' },
};

export default meta;
type Story = StoryObj<typeof FolderOperationModal>;

export const CreateMobile: Story = {
  globals: { viewport: { value: 'mobile1', isRotated: false } },
  parameters: {
    chromatic: { viewports: [375] },
  },
  args: {
    open: true,
    mode: 'create',
    folderName: '',
    parentId: '',
    parentOptions: [
      { id: 'inbox', label: 'Inbox' },
      { id: 'archive-2026', label: 'Archive / 2026' },
    ],
    onFolderNameChange: () => {},
    onParentIdChange: () => {},
    onClose: () => {},
    onSubmit: () => {},
  },
};

export const RenameDesktop: Story = {
  args: {
    open: true,
    mode: 'rename',
    folderName: 'Projects',
    parentId: '',
    onFolderNameChange: () => {},
    onParentIdChange: () => {},
    onClose: () => {},
    onSubmit: () => {},
  },
};

export const DeleteWithError: Story = {
  args: {
    open: true,
    mode: 'delete',
    targetFolderName: 'Finance',
    folderName: '',
    parentId: '',
    error: 'Folder cannot be deleted while sync is in progress.',
    onFolderNameChange: () => {},
    onParentIdChange: () => {},
    onClose: () => {},
    onSubmit: () => {},
  },
};
