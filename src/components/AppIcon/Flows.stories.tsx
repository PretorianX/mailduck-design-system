import type { Meta, StoryObj } from '@storybook/react';
import { expect, within } from 'storybook/test';
import { Preview } from '../../../.storybook/AeloMobilePreview';

export default {
  title: 'Mobile/Interaction tests',
  tags: ['!autodocs', 'interaction'],
  parameters: { layout: 'fullscreen' },
  globals: { viewport: { value: 'mobile390', isRotated: false } },
} satisfies Meta;

export const ChooseRecipients: StoryObj = {
  render: () => <Preview ios initial="compose" />,
  play: async ({ canvasElement, userEvent }) => {
    const c = within(canvasElement);
    const to = c.getByRole('combobox', { name: 'To' });
    await userEvent.type(to, 'Alex');
    await userEvent.click(await c.findByRole('option', { name: /Alex Chen/ }));
    await userEvent.click(
      c.getByRole('button', { name: 'Choose contacts for To' }),
    );
    await userEvent.click(c.getByRole('checkbox', { name: /Marta Silva/ }));
    await userEvent.click(c.getByRole('button', { name: 'Done (2)' }));
    await expect(
      c.getByRole('button', { name: 'Remove marta.silva@example.com' }),
    ).toBeVisible();
    await expect(
      c.getByRole('button', { name: 'Remove alex.chen@example.com' }),
    ).toBeVisible();
  },
};
export const AddGuest: StoryObj = {
  globals: { viewport: { value: 'android360', isRotated: false } },
  render: () => <Preview ios={false} initial="event" />,
  play: async ({ canvasElement, userEvent }) => {
    const c = within(canvasElement);
    await userEvent.type(c.getByRole('combobox', { name: 'Guests' }), 'Nina');
    await userEvent.keyboard('{Enter}');
    await expect(
      c.getByRole('button', { name: 'Remove nina.patel@example.com' }),
    ).toBeVisible();
  },
};
