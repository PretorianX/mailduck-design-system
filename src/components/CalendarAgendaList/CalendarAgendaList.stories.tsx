import type { Meta, StoryObj } from '@storybook/react-vite';
import { colors } from '../../tokens/colors';
import { CalendarAgendaList } from './CalendarAgendaList';
import type { CalendarAgendaItem } from './CalendarAgendaList';

const EVENTS: CalendarAgendaItem[] = [
  {
    id: 'e0',
    calendarId: 'holidays',
    title: 'Thanksgiving week',
    start: '2026-11-23T00:00:00',
    end: '2026-11-24T00:00:00',
    allDay: true,
    color: colors.accentDark,
  },
  {
    id: 'e1',
    calendarId: 'work',
    title: 'Weekly planning',
    start: '2026-11-23T10:00:00',
    end: '2026-11-23T11:00:00',
    location: 'Room 4',
    color: colors.info,
  },
  {
    id: 'e2',
    calendarId: 'work',
    title: 'Design review',
    start: '2026-11-24T13:00:00',
    end: '2026-11-24T14:30:00',
    color: colors.info,
  },
  {
    id: 'e3',
    calendarId: 'team',
    title: 'Team lunch',
    start: '2026-11-27T12:00:00',
    end: '2026-11-27T13:00:00',
    location: 'Harbor Cafe',
    color: colors.success,
  },
];

const meta: Meta<typeof CalendarAgendaList> = {
  title: 'Components/CalendarAgendaList',
  component: CalendarAgendaList,
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Schedule list for the calendar agenda view: events grouped by start day, all-day first. Rows become buttons when `onSelectEvent` is provided.',
      },
    },
  },
  args: { events: EVENTS },
};

export default meta;
type Story = StoryObj<typeof CalendarAgendaList>;

export const Default: Story = {};

export const Selectable: Story = {
  args: { onSelectEvent: () => undefined },
};

export const SingleDay: Story = {
  args: { events: EVENTS.slice(0, 2) },
};
