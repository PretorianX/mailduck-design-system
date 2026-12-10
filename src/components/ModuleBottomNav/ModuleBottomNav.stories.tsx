import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { CalendarIcon, ContactsIcon, MailIcon } from '../Icons';
import { ModuleBottomNav } from './ModuleBottomNav';

const meta: Meta<typeof ModuleBottomNav> = {
  title: 'Components/ModuleBottomNav',
  component: ModuleBottomNav,
  parameters: { layout: 'fullscreen' },
};

export default meta;
type Story = StoryObj<typeof ModuleBottomNav>;

const items = [
  { id: 'mail', label: 'Mail', icon: <MailIcon size={20} /> },
  { id: 'calendar', label: 'Calendar', icon: <CalendarIcon size={20} /> },
  { id: 'contacts', label: 'Contacts', icon: <ContactsIcon size={20} /> },
];

export const Default: Story = {
  render: function Render() {
    const [activeId, setActiveId] = useState('calendar');
    return (
      <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
        <div style={{ flex: 1 }} />
        <ModuleBottomNav items={items} activeId={activeId} onSelect={setActiveId} />
      </div>
    );
  },
};

/** Modules followed by an extra toggle, as a host app would add a theme switch. */
export const WithAction: Story = {
  render: function Render() {
    const [activeId, setActiveId] = useState('calendar');
    const [dark, setDark] = useState(false);
    return (
      <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
        <div style={{ flex: 1 }} />
        <ModuleBottomNav
          items={items}
          activeId={activeId}
          onSelect={setActiveId}
          actions={[
            {
              id: 'theme',
              label: 'Theme',
              icon: <MailIcon size={20} />,
              pressed: dark,
              onSelect: () => setDark((value) => !value),
            },
          ]}
        />
      </div>
    );
  },
};
