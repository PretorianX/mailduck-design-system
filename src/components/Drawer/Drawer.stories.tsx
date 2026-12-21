import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { expect, within } from 'storybook/test';
import { Drawer } from './Drawer';
import { Button } from '../Button';

const meta: Meta<typeof Drawer> = {
  title: 'Components/Drawer',
  component: Drawer,
};

export default meta;
type Story = StoryObj<typeof Drawer>;

export const Default: Story = {
  render: function DefaultStory() {
    const [open, setOpen] = useState(true);
    return (
      <>
        <Button onClick={() => setOpen(true)}>Open drawer</Button>
        <Drawer
          open={open}
          onClose={() => setOpen(false)}
          title="Mailbox details"
          subtitle="quota and status"
        >
          Review storage, aliases and forwarding for this mailbox.
        </Drawer>
      </>
    );
  },
};

export const WithHeaderActions: Story = {
  render: function ActionsStory() {
    const [open, setOpen] = useState(true);
    return (
      <Drawer
        open={open}
        onClose={() => setOpen(false)}
        title="Edit user"
        headerActions={
          <Button size="sm" variant="secondary">
            Save
          </Button>
        }
        width="lg"
      >
        Update the display name and recovery address.
      </Drawer>
    );
  },
};

export const Interaction: Story = {
  tags: ['interaction'],
  render: function InteractionStory() {
    const [open, setOpen] = useState(false);
    return (
      <>
        <Button onClick={() => setOpen(true)}>Open drawer</Button>
        <Drawer
          open={open}
          onClose={() => setOpen(false)}
          title="Mailbox details"
          subtitle="quota and status"
        >
          <Button size="sm">Save</Button>
        </Drawer>
      </>
    );
  },
  play: async ({ canvasElement, userEvent }) => {
    const canvas = within(canvasElement);
    const body = within(canvasElement.ownerDocument.body);
    await userEvent.click(canvas.getByRole('button', { name: 'Open drawer' }));
    const dialog = await body.findByRole('dialog', { name: 'Mailbox details' });
    await expect(dialog).toBeVisible();
    await userEvent.keyboard('{Escape}');
    await expect(body.queryByRole('dialog')).toBeNull();
    await expect(canvas.getByRole('button', { name: 'Open drawer' })).toHaveFocus();
  },
};
