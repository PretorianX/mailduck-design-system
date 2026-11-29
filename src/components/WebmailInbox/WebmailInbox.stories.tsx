import type { Meta, StoryObj } from '@storybook/react';
import { WebmailInbox } from './WebmailInbox';

const meta: Meta<typeof WebmailInbox> = {
  title: 'Layouts/WebmailInbox',
  component: WebmailInbox,
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'Composed mail client layout that mirrors duckwebmail’s accordion-in-list + folder sidebar organization: one expanded message at a time, folder selection, search, message actions sheet, and compose modal.',
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof WebmailInbox>;

export const DesktopInbox: Story = {
  name: 'DesktopInbox',
  render: () => <WebmailInbox />,
};

export const MobileInbox: Story = {
  name: 'MobileInbox',
  parameters: {
    layout: 'fullscreen',
    viewport: {
      defaultViewport: 'mobile390',
      viewports: {
        mobile390: {
          name: 'Mobile 390×844',
          styles: { width: '390px', height: '844px' },
          type: 'mobile',
        },
      },
    },
    chromatic: { viewports: [390] },
  },
  render: () => <WebmailInbox />,
};

export const EmptyFolder: Story = {
  name: 'EmptyFolder',
  render: () => <WebmailInbox empty />,
};
