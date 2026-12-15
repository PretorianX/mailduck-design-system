import type { Meta, StoryObj } from '@storybook/react';
import { WebmailSidebarStack } from './WebmailSidebarStack';

const meta = {
  title: 'Components/WebmailSidebarStack',
  component: WebmailSidebarStack,
  decorators: [
    (Story) => (
      <div style={{ height: 280, maxWidth: 260 }}>
        <Story />
      </div>
    ),
  ],
  args: {
    children: <div>Inbox · Drafts · Sent</div>,
    extra: 'Storage used · 2 GB',
  },
  argTypes: { children: { control: false }, extra: { control: 'text' } },
} satisfies Meta<typeof WebmailSidebarStack>;
export default meta;
export const WithFooter: StoryObj<typeof meta> = {};
export const WithoutFooter: StoryObj<typeof meta> = {
  args: { extra: undefined },
};
