import type { Meta, StoryObj } from '@storybook/react';
import { WebmailProfileMenu } from './WebmailProfileMenu';

const meta: Meta<typeof WebmailProfileMenu> = {
  title: 'Components/WebmailProfileMenu',
  component: WebmailProfileMenu,
};

export default meta;
type Story = StoryObj<typeof WebmailProfileMenu>;

const profiles = [
  { id: 'p1', name: 'Work', signedIn: true },
  { id: 'p2', name: 'Personal', signedIn: false },
];

export const Default: Story = {
  args: {
    activeProfileName: 'Work',
    activeProfileId: 'p1',
    profiles,
  },
};
