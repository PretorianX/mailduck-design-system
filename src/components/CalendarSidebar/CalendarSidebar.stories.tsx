import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import styled from 'styled-components';
import { colors } from '../../tokens/colors';
import { CalendarSidebar } from './CalendarSidebar';
import type { CalendarSidebarItem } from './CalendarSidebar';

const DEFAULT_CALENDARS: CalendarSidebarItem[] = [
  { id: 'home', name: 'Home', color: colors.primary, kind: 'personal', writable: true },
  { id: 'work', name: 'Work', color: colors.info, kind: 'personal', writable: true },
  { id: 'team', name: 'Design team', color: colors.success, kind: 'shared', writable: true },
  { id: 'holidays', name: 'Public holidays', color: colors.accent, kind: 'subscription', writable: false },
];

const WITH_HIDDEN: CalendarSidebarItem[] = DEFAULT_CALENDARS.map((calendar) =>
  calendar.id === 'work' || calendar.id === 'holidays'
    ? { ...calendar, hidden: true }
    : calendar,
);

const Frame = styled.div`
  width: 260px;
  height: 480px;
  display: flex;
  flex-direction: column;
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
`;

function SidebarDemo({ initial }: { initial: CalendarSidebarItem[] }) {
  const [calendars, setCalendars] = useState(initial);
  return (
    <Frame>
      <CalendarSidebar
        calendars={calendars}
        onToggleCalendar={(id) =>
          setCalendars((prev) =>
            prev.map((calendar) =>
              calendar.id === id ? { ...calendar, hidden: !calendar.hidden } : calendar,
            ),
          )
        }
        onCreateEvent={() => undefined}
        onCreateCalendar={() => undefined}
      />
    </Frame>
  );
}

const meta: Meta<typeof CalendarSidebar> = {
  title: 'Components/CalendarSidebar',
  component: CalendarSidebar,
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Grouped calendar list (Personal / Shared / Subscriptions) with visibility checkboxes and create-event / add-calendar actions. Fully controlled.',
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof CalendarSidebar>;

export const Default: Story = {
  render: () => <SidebarDemo initial={DEFAULT_CALENDARS} />,
};

export const WithHidden: Story = {
  render: () => <SidebarDemo initial={WITH_HIDDEN} />,
};
