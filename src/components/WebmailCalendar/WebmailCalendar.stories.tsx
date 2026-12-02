import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { EventFormModal } from '../EventForm';
import type { EventFormValue } from '../EventForm';
import { WebmailCalendar } from './WebmailCalendar';

const meta: Meta<typeof WebmailCalendar> = {
  title: 'Layouts/WebmailCalendar',
  component: WebmailCalendar,
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'Composed webmail calendar shell (P0): NavRail with the calendar module active, CalendarSidebar with visibility toggles, CalendarToolbar and a fixture-driven week grid. Presentational only — no CalDAV.',
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof WebmailCalendar>;

const emptyEvent: EventFormValue = {
  calendarId: 'work',
  title: '',
  allDay: false,
  start: '2026-11-30T10:00:00',
  end: '2026-11-30T11:00:00',
  location: '',
  description: '',
  attendees: [],
  reminder: 'none',
  recurrence: 'none',
};

export const DesktopWeek: Story = {
  name: 'DesktopWeek',
  render: () => <WebmailCalendar initialView="week" />,
};

export const Day: Story = {
  name: 'Day',
  render: () => <WebmailCalendar initialView="day" />,
};

export const Month: Story = {
  name: 'Month',
  render: () => <WebmailCalendar initialView="month" />,
};

export const Agenda: Story = {
  name: 'Agenda',
  render: () => <WebmailCalendar initialView="agenda" />,
};

export const Empty: Story = {
  name: 'Empty',
  render: () => <WebmailCalendar empty />,
};

export const Mobile: Story = {
  name: 'Mobile',
  parameters: {
    layout: 'fullscreen',
    viewport: {
      defaultViewport: 'mobile390',
      viewports: {
        mobile390: {
          name: 'Mobile 390×844',
          styles: { width: '390px', height: '844px' },
          type: 'mobile',
        },
      },
    },
    chromatic: { viewports: [390] },
  },
  render: () => <WebmailCalendar initialView="agenda" />,
};

export const EventCreate: Story = {
  name: 'EventCreate',
  render: function EventCreateStory() {
    const [open, setOpen] = useState(true);
    const [value, setValue] = useState(emptyEvent);
    return (
      <>
        <WebmailCalendar
          initialView="week"
          onCreateEvent={() => setOpen(true)}
        />
        <EventFormModal
          open={open}
          title="Create event"
          value={value}
          calendarOptions={[
            { id: 'work', name: 'Work' },
            { id: 'home', name: 'Home' },
          ]}
          freeBusySegments={
            value.attendees.length > 0
              ? [
                  {
                    start: '2026-11-30T10:15:00',
                    end: '2026-11-30T10:45:00',
                    status: 'busy',
                  },
                ]
              : []
          }
          onChange={setValue}
          onSubmit={() => setOpen(false)}
          onCancel={() => setOpen(false)}
        />
      </>
    );
  },
};
