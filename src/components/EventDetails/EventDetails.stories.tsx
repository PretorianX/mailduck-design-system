import type { Meta, StoryObj } from '@storybook/react-vite';
import styled from 'styled-components';
import { colors } from '../../tokens/colors';
import { EventDetails } from './EventDetails';

const Frame = styled.div`
  max-width: 420px;
  padding: ${({ theme }) => theme.spacing.xl};
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.borderRadius.lg};
`;

const meta: Meta<typeof EventDetails> = {
  title: 'Components/EventDetails',
  component: EventDetails,
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Read-only event visualization. Edit, Delete and RSVP buttons render only when their callbacks are provided.',
      },
    },
  },
  decorators: [
    (Story) => (
      <Frame>
        <Story />
      </Frame>
    ),
  ],
  args: {
    event: {
      id: 'e1',
      calendarId: 'work',
      title: 'Weekly planning',
      start: '2026-11-23T10:00:00',
      end: '2026-11-23T11:00:00',
      location: 'Room 4',
      description: 'Plan the sprint and review open risks.',
      recurring: true,
    },
    calendarName: 'Work',
    calendarColor: colors.info,
  },
};

export default meta;
type Story = StoryObj<typeof EventDetails>;

export const ReadOnly: Story = {};

export const WithActions: Story = {
  args: { onEdit: () => undefined, onDelete: () => undefined },
};

export const WithRsvp: Story = {
  args: { onRsvp: () => undefined, rsvpStatus: 'needs-action' },
};

export const AllDay: Story = {
  args: {
    event: {
      id: 'e9',
      calendarId: 'holidays',
      title: 'Thanksgiving',
      start: '2026-11-26T00:00:00',
      end: '2026-11-26T23:59:00',
      allDay: true,
    },
    calendarName: 'Public holidays',
    calendarColor: colors.accentDark,
  },
};
