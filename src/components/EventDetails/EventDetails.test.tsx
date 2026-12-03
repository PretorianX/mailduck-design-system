import { fireEvent, render, screen } from '@testing-library/react';
import { ThemeProvider } from 'styled-components';
import { lightTheme } from '../../theme/theme';
import { EventDetails } from './EventDetails';
import type { EventDetailsProps } from './EventDetails';

const EVENT: EventDetailsProps['event'] = {
  id: 'e1',
  calendarId: 'work',
  title: 'Weekly planning',
  start: '2026-11-23T10:00:00',
  end: '2026-11-23T11:00:00',
  location: 'Room 4',
  description: 'Plan the sprint.',
  recurring: true,
};

function renderDetails(props: Partial<EventDetailsProps> = {}) {
  return render(
    <ThemeProvider theme={lightTheme}>
      <EventDetails event={EVENT} {...props} />
    </ThemeProvider>,
  );
}

describe('EventDetails', () => {
  it('renders title, when, location, description and calendar name', () => {
    renderDetails({ calendarName: 'Work', calendarColor: '#123456' });
    expect(screen.getByRole('heading', { name: 'Weekly planning' })).toBeInTheDocument();
    expect(screen.getByText('Mon, Nov 23, 2026 · 10:00 – 11:00')).toBeInTheDocument();
    expect(screen.getByText('Room 4')).toBeInTheDocument();
    expect(screen.getByText('Plan the sprint.')).toBeInTheDocument();
    expect(screen.getByText('Work')).toBeInTheDocument();
    expect(screen.getByText('Repeats')).toBeInTheDocument();
  });

  it('shows the organizer, the reminder and each guest reply', () => {
    renderDetails({
      event: {
        ...EVENT,
        reminder: '15m',
        organizerEmail: 'ada@example.com',
        attendees: [
          {
            id: 'g1',
            email: 'grace@example.com',
            displayName: 'Grace',
            reply: 'needs-action',
          },
          { id: 'g2', email: 'lin@example.com', reply: 'accepted' },
        ],
      },
    });
    expect(screen.getByText('ada@example.com')).toBeInTheDocument();
    expect(screen.getByText('15 minutes before')).toBeInTheDocument();
    expect(screen.getByText('Grace')).toBeInTheDocument();
    expect(screen.getByText('grace@example.com')).toBeInTheDocument();
    expect(screen.getByText('No reply')).toBeInTheDocument();
    expect(screen.getByText('lin@example.com')).toBeInTheDocument();
    expect(screen.getByText('Accepted')).toBeInTheDocument();
  });

  it('omits optional sections when absent', () => {
    renderDetails({
      event: { id: 'x', calendarId: 'c', title: 'Bare', start: '2026-11-23T10:00:00', end: '2026-11-23T11:00:00' },
    });
    expect(screen.queryByText('Location')).not.toBeInTheDocument();
    expect(screen.queryByText('Description')).not.toBeInTheDocument();
    expect(screen.queryByText('Repeats')).not.toBeInTheDocument();
    expect(screen.queryByText('Guests')).not.toBeInTheDocument();
    expect(screen.queryByText('Organizer')).not.toBeInTheDocument();
    expect(screen.queryByText('Reminder')).not.toBeInTheDocument();
  });

  it('renders no action buttons without callbacks', () => {
    renderDetails();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('calls Edit and Delete callbacks', () => {
    const onEdit = jest.fn();
    const onDelete = jest.fn();
    renderDetails({ onEdit, onDelete });
    fireEvent.click(screen.getByRole('button', { name: 'Edit' }));
    fireEvent.click(screen.getByRole('button', { name: 'Delete' }));
    expect(onEdit).toHaveBeenCalledTimes(1);
    expect(onDelete).toHaveBeenCalledTimes(1);
  });

  it('calls onRsvp with the chosen response and marks the current status', () => {
    const onRsvp = jest.fn();
    renderDetails({ onRsvp, rsvpStatus: 'tentative' });
    expect(screen.getByRole('button', { name: 'Maybe' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: 'Accept' })).toHaveAttribute('aria-pressed', 'false');
    fireEvent.click(screen.getByRole('button', { name: 'Decline' }));
    expect(onRsvp).toHaveBeenCalledWith('declined');
  });

  it('does not infer reply from freeBusy when reply is absent', () => {
    renderDetails({
      event: {
        ...EVENT,
        attendees: [
          { id: 'g1', email: 'busy@example.com', freeBusy: 'busy' },
          { id: 'g2', email: 'tentative@example.com', freeBusy: 'tentative' },
          { id: 'g3', email: 'free@example.com', freeBusy: 'free' },
        ],
      },
    });
    const replies = screen.getAllByText('No reply');
    expect(replies).toHaveLength(3);
  });
});
