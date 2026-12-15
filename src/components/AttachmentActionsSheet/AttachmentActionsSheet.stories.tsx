import type { Meta, StoryObj } from '@storybook/react';
import { AttachmentActionsSheet } from './AttachmentActionsSheet';

const meta: Meta<typeof AttachmentActionsSheet> = {
  title: 'Components/AttachmentActionsSheet',
  component: AttachmentActionsSheet,
  parameters: { layout: 'fullscreen' },
};

export default meta;
type Story = StoryObj<typeof AttachmentActionsSheet>;

export const MobileDefault: Story = {
  globals: { viewport: { value: 'mobile1', isRotated: false } },
  parameters: {
    chromatic: { viewports: [375] },
  },
  args: {
    open: true,
    name: 'invoice-march.pdf',
    sizeLabel: '182 KB',
    contentType: 'application/pdf',
  },
};

export const InlineImage: Story = {
  args: {
    open: true,
    name: 'logo.png',
    sizeLabel: '96 KB',
    contentType: 'image/png',
    inlineImage: true,
  },
};
