import type { Meta, StoryObj } from '@storybook/react';
import { ReaderLab } from '../../../.storybook/ReaderLab';
import { storyScheme } from '../../../.storybook/storyScheme';

export default {
  title: 'Layouts/WebmailInbox/Reader comparison',
  parameters: { layout: 'fullscreen' },
  tags: ['!autodocs'],
} satisfies Meta;

function comparison(initial: 'classic' | 'adaptive' | 'focus'): StoryObj {
  return {
    render: (_, { globals }) => {
      const scheme = storyScheme(globals.scheme, 'duck2');
      const theme = globals.theme === 'dark' ? 'dark' : 'light';
      return (
        <ReaderLab
          key={scheme + theme}
          initial={initial}
          scheme={scheme}
          theme={theme}
        />
      );
    },
  };
}

export const Classic: StoryObj = comparison('classic');
export const Adaptive: StoryObj = comparison('adaptive');
export const AdaptiveFocus: StoryObj = comparison('focus');
