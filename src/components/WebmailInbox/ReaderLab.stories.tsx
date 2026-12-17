import { expect, within } from 'storybook/test';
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
  integrated,
  initial,
  scheme,
  theme,
}: {
  integrated?: boolean;
  initial: 'classic' | 'adaptive' | 'focus';
  scheme: ReturnType<typeof storyAppearance>['scheme'];
  theme: ReturnType<typeof storyAppearance>['theme'];
}) {
  return (
    <ReaderLab
      integrated={integrated}
      key={scheme + theme}
      initial={initial}
      scheme={scheme}
      theme={theme}
    />
  );
}

function comparison(initial: 'classic' | 'adaptive' | 'focus'): StoryObj {
  function Render() {
    const [globals] = useGlobals();
    const { scheme, theme } = storyAppearance(globals);
    return <Comparison initial={initial} scheme={scheme} theme={theme} />;
  }
  return { render: Render };
}

export const Classic: StoryObj = comparison('classic');
export const Adaptive: StoryObj = comparison('adaptive');
export const AdaptiveFocus: StoryObj = comparison('focus');

export const IntegratedInbox: StoryObj = {
  tags: ['interaction'],
  render: function Render() {
    const [globals] = useGlobals();
    const { scheme, theme } = storyAppearance(globals);
    return (
      <Comparison initial="focus" integrated scheme={scheme} theme={theme} />
    );
  },
  play: async ({ canvasElement, userEvent }) => {
    const canvas = within(canvasElement);
    if (!window.matchMedia('(min-width: 881px)').matches) return;
    await canvas.findByRole('tree', { name: 'Folders' });
    const trigger = await canvas.findByRole('button', {
      name: 'More actions for Inbox',
      expanded: false,
    });
    await userEvent.click(trigger);
    const menu = await within(canvasElement.ownerDocument.body).findByRole(
      'menu',
      { name: 'More actions for Inbox' },
    );
    await expect(
      within(menu).getByRole('menuitem', { name: 'New subfolder' }),
    ).toHaveFocus();
    await userEvent.keyboard('{Escape}');
    await expect(trigger).toHaveFocus();
    await userEvent.click(canvas.getByRole('button', { name: 'Enter focus' }));
    await expect(canvas.queryByRole('tree')).toBeNull();
    await userEvent.click(canvas.getByRole('button', { name: 'Exit focus' }));
    await expect(canvas.getByRole('tree')).toBeVisible();
  },
};
