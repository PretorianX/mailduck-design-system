import type { Meta, StoryObj } from '@storybook/react';
import { useGlobals } from 'storybook/preview-api';
import { ReaderLab } from '../../../.storybook/ReaderLab';
import { storyAppearance } from '../../../.storybook/storyScheme';

export default {
  title: 'Layouts/WebmailInbox/Reader comparison',
  parameters: { layout: 'fullscreen' },
  tags: ['!autodocs'],
} satisfies Meta;

function Comparison({
  initial,
}: {
  initial: 'classic' | 'adaptive' | 'focus';
}) {
  const [globals] = useGlobals();
  const { scheme, theme } = storyAppearance(globals);
  return (
    <ReaderLab
      key={scheme + theme}
      initial={initial}
      scheme={scheme}
      theme={theme}
    />
  );
}

function comparison(initial: 'classic' | 'adaptive' | 'focus'): StoryObj {
  return {
    render: () => <Comparison initial={initial} />,
  };
}

export const Classic: StoryObj = comparison('classic');
export const Adaptive: StoryObj = comparison('adaptive');
export const AdaptiveFocus: StoryObj = comparison('focus');
