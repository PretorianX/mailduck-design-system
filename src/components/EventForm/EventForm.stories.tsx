import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import styled from 'styled-components';
import { EventForm } from './EventForm';
import { EventFormModal } from './EventFormModal';
import type { EventFormValue } from './EventForm';

const Frame = styled.div`
  max-width: 640px;
  padding: ${({ theme }) => theme.spacing.xl};
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.borderRadius.lg};
`;

const emptyValue: EventFormValue = {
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

const inviteValue: EventFormValue = {
  ...emptyValue,
  title: 'Design review',
  location: 'Room 4',
  attendees: [
    {
      id: 'a1',
      email: 'maya@atelier.studio',
      displayName: 'Maya Chen',
      freeBusy: 'busy',
    },
    {
      id: 'a2',
      email: 'jon@atelier.studio',
      displayName: 'Jon Park',
      freeBusy: 'free',
    },
    {
      id: 'a3',
      email: 'sam@atelier.studio',
      displayName: 'Sam Ortiz',
      freeBusy: 'tentative',
    },
  ],
};

const calendarOptions = [
  { id: 'work', name: 'Work' },
  { id: 'home', name: 'Home' },
];

const freeBusySegments = [
  {
    start: '2026-11-30T10:15:00',
    end: '2026-11-30T10:45:00',
    status: 'busy' as const,
  },
  {
    start: '2026-11-30T10:50:00',
    end: '2026-11-30T11:00:00',
    status: 'tentative' as const,
  },
];

const meta: Meta<typeof EventForm> = {
  title: 'Components/EventForm',
  component: EventForm,
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Controlled create/edit event form. Invitees show Free/Busy/Tentative/Unknown; FreeBusyStrip appears when guests are present.',
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof EventForm>;

function StatefulForm({
  initial,
  withFreeBusy = false,
}: {
  initial: EventFormValue;
  withFreeBusy?: boolean;
}) {
  const [value, setValue] = useState(initial);
  return (
    <Frame>
      <EventForm
        value={value}
        calendarOptions={calendarOptions}
        freeBusySegments={withFreeBusy ? freeBusySegments : []}
        onChange={setValue}
        onSubmit={() => undefined}
        onCancel={() => undefined}
      />
    </Frame>
  );
}

export const Default: Story = {
  render: () => <StatefulForm initial={emptyValue} />,
};

export const WithAttendeesFreeBusy: Story = {
  name: 'With attendees + free/busy',
  render: () => <StatefulForm initial={inviteValue} withFreeBusy />,
};

export const Edit: Story = {
  render: () => (
    <StatefulForm
      initial={{
        ...inviteValue,
        title: 'Design review (reschedule)',
        reminder: '15m',
        recurrence: 'weekly',
      }}
      withFreeBusy
    />
  ),
};

export const CreateModal: Story = {
  render: function CreateModalStory() {
    const [open, setOpen] = useState(true);
    const [value, setValue] = useState(emptyValue);
    return (
      <EventFormModal
        open={open}
        title="Create event"
        value={value}
        calendarOptions={calendarOptions}
        onChange={setValue}
        onSubmit={() => setOpen(false)}
        onCancel={() => setOpen(false)}
      />
    );
  },
};
