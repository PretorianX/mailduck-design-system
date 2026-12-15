import type { Meta, StoryObj } from '@storybook/react';
import { WebmailModuleHeader } from './WebmailModuleHeader';

const meta = {
  title: 'Components/WebmailModuleHeader',
  component: WebmailModuleHeader,
  args: {
    brand: 'MailDuck',
    search: (
      <input type="search" aria-label="Search mail" placeholder="Search mail" />
    ),
    accountEmail: 'demo@example.com',
  },
  argTypes: { search: { control: false }, accountEmail: { control: 'text' } },
} satisfies Meta<typeof WebmailModuleHeader>;
export default meta;
export const Default: StoryObj<typeof meta> = {};
