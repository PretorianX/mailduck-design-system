import { fireEvent, render, screen } from '@testing-library/react';
import { ThemeProvider } from 'styled-components';
import { lightTheme } from '../../theme/theme';
import { EventForm } from './EventForm';
import type { EventFormProps, EventFormValue } from './EventForm';

const baseValue: EventFormValue = {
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

function renderForm(props: Partial<EventFormProps> = {}) {
  const onChange = props.onChange ?? jest.fn();
  const onSubmit = props.onSubmit ?? jest.fn();
  const onCancel = props.onCancel ?? jest.fn();
  render(
    <ThemeProvider theme={lightTheme}>
      <EventForm
        value={baseValue}
        calendarOptions={[
          { id: 'work', name: 'Work' },
          { id: 'home', name: 'Home' },
        ]}
        onChange={onChange}
        onSubmit={onSubmit}
        onCancel={onCancel}
        {...props}
      />
    </ThemeProvider>,
  );
  return { onChange, onSubmit, onCancel };
}

describe('EventForm', () => {
  it('emits onChange when the title changes', () => {
    const { onChange } = renderForm();
    fireEvent.change(screen.getByLabelText('Title'), {
      target: { value: 'Standup' },
    });
    expect(onChange).toHaveBeenCalledWith({ ...baseValue, title: 'Standup' });
  });

  it('calls onSubmit and onCancel', () => {
    const { onSubmit, onCancel } = renderForm({
      value: { ...baseValue, title: 'Standup' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(onCancel).toHaveBeenCalledTimes(1);
  });

  it('adds an attendee from the invite field', () => {
    const { onChange } = renderForm();
    fireEvent.change(screen.getByLabelText('Add attendee'), {
      target: { value: 'maya@atelier.studio' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Add' }));
    expect(onChange).toHaveBeenCalledWith(
      expect.objectContaining({
        attendees: [
          expect.objectContaining({
            email: 'maya@atelier.studio',
          }),
        ],
      }),
    );
  });

  it('removes an attendee and shows free/busy when invitees exist', () => {
    const { onChange } = renderForm({
      value: {
        ...baseValue,
        attendees: [
          {
            id: 'a1',
            email: 'maya@atelier.studio',
            displayName: 'Maya',
            freeBusy: 'busy',
          },
        ],
      },
      freeBusySegments: [
        {
          start: '2026-11-30T10:15:00',
          end: '2026-11-30T10:45:00',
          status: 'busy',
        },
      ],
    });

    expect(screen.getByText('maya@atelier.studio')).toBeInTheDocument();
    expect(screen.getByText('Busy')).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Availability' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Remove Maya' }));
    expect(onChange).toHaveBeenCalledWith(
      expect.objectContaining({ attendees: [] }),
    );
  });

  it('hides free/busy strip when there are no attendees', () => {
    renderForm();
    expect(screen.queryByRole('img', { name: 'Availability' })).not.toBeInTheDocument();
  });
});
