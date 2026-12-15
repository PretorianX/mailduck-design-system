import type { Meta, StoryObj } from '@storybook/react';
import { MessageActionsSheet } from './MessageActionsSheet';

const meta: Meta<typeof MessageActionsSheet> = {
  title: 'Components/MessageActionsSheet',
  component: MessageActionsSheet,
  parameters: { layout: 'fullscreen' },
};

export default meta;
type Story = StoryObj<typeof MessageActionsSheet>;

export const MobileDefault: Story = {
  globals: { viewport: { value: 'mobile1', isRotated: false } },
  parameters: {
    chromatic: { viewports: [375] },
  },
  args: {
    open: true,
    subject: 'Quarterly report is ready',
    starred: true,
    unread: true,
    canDownloadSource: true,
  },
};

export const DesktopDialog: Story = {
  args: {
    open: true,
    subject: 'Welcome to Duckmail',
    starred: false,
    unread: false,
    canDownloadSource: false,
  },
};

export const WithArchiveAndMove: Story = {
  args: {
    open: true,
    subject: 'Quarterly report is ready',
    starred: false,
    unread: true,
    canDownloadSource: true,
    onArchive: () => undefined,
    onMove: () => undefined,
  },
};
