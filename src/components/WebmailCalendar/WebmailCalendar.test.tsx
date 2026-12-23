import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { ThemeProvider } from 'styled-components';
import { lightTheme } from '../../theme/theme';
import { WebmailCalendar } from './WebmailCalendar';
import type { WebmailCalendarProps } from './WebmailCalendar';

function renderCalendar(props: WebmailCalendarProps = {}) {
  return render(
    <ThemeProvider theme={lightTheme}>
      <WebmailCalendar {...props} />
    </ThemeProvider>,
  );
}

describe('WebmailCalendar', () => {
  it('renders the toolbar and a fixture event title', () => {
    renderCalendar();
    expect(screen.getByRole('toolbar', { name: 'Calendar controls' })).toBeInTheDocument();
    expect(screen.getByText('Weekly planning')).toBeInTheDocument();
  });

  it('shows the signed-in address and a sidebar extra when the host passes them', () => {
    renderCalendar({
      accountEmail: 'prettox@aelo.email',
      sidebarExtra: <aside>Plus ad</aside>,
    });
    expect(screen.getByTestId('webmail-account-email')).toHaveTextContent('prettox@aelo.email');
    expect(screen.getByTestId('webmail-sidebar-extra')).toHaveTextContent('Plus ad');
  });

  it('does not invent an account email when the host omits it', () => {
    renderCalendar();
    expect(screen.queryByTestId('webmail-account-email')).not.toBeInTheDocument();
  });

  it('shows the empty state when empty is set', () => {
    renderCalendar({ empty: true });
    expect(screen.getByText('No events this week')).toBeInTheDocument();
    expect(screen.queryByText('Weekly planning')).not.toBeInTheDocument();
  });

  it('removes events of a hidden calendar from the grid but keeps it in the sidebar', () => {
    renderCalendar();
    expect(screen.getByText('Dentist appointment')).toBeInTheDocument();

    fireEvent.click(screen.getByLabelText('Home'));

    expect(screen.queryByText('Dentist appointment')).not.toBeInTheDocument();
    expect(screen.getByLabelText('Home')).not.toBeChecked();
    expect(screen.getByText('Weekly planning')).toBeInTheDocument();
  });

  it('shows the empty state when every calendar is hidden', () => {
    renderCalendar();
    ['Home', 'Work', 'Design team', 'Public holidays'].forEach((name) =>
      fireEvent.click(screen.getByLabelText(name)),
    );
    expect(screen.getByText('No events this week')).toBeInTheDocument();
  });

  it('marks the calendar module as active in the nav rail and includes Filters', () => {
    renderCalendar();
    expect(screen.getByLabelText('Calendar')).toHaveAttribute('aria-current', 'page');
    expect(screen.getByLabelText('Mail')).not.toHaveAttribute('aria-current');
    expect(screen.getByLabelText('Filters')).toBeInTheDocument();
  });

  it('navigates to the next week and back with Today', () => {
    renderCalendar();
    expect(screen.getByText('Nov 23 – 29, 2026')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Next period' }));
    expect(screen.getByText('Nov 30 – Dec 6, 2026')).toBeInTheDocument();
    expect(screen.getByText('No events this week')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Today' }));
    expect(screen.getByText('Nov 23 – 29, 2026')).toBeInTheDocument();
    expect(screen.getByText('Weekly planning')).toBeInTheDocument();
  });

  it('filters events by the search text', () => {
    renderCalendar();
    fireEvent.change(screen.getByLabelText('Search calendar'), {
      target: { value: 'dentist' },
    });
    expect(screen.getByText('Dentist appointment')).toBeInTheDocument();
    expect(screen.queryByText('Weekly planning')).not.toBeInTheDocument();
  });

  it('renders Month and Day views and switches back to Week', () => {
    renderCalendar({ initialView: 'month' });
    expect(screen.getByRole('button', { name: 'Month' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('grid', { name: 'Month view' })).toBeInTheDocument();
    expect(screen.getByText('November 2026')).toBeInTheDocument();
    expect(screen.getByText('Weekly planning')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Day' }));
    expect(screen.getByRole('group', { name: 'Day view' })).toBeInTheDocument();
    expect(screen.getByText('Weekly planning')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Week' }));
    expect(screen.getByText('Weekly planning')).toBeInTheDocument();
  });

  it('supports controlled calendars/events, clickable event selection, and host callbacks', () => {
    const onSelectEvent = jest.fn();
    const onToggleCalendar = jest.fn();
    const onCreateCalendar = jest.fn();
    const calendars = [
      { id: 'cal1', name: 'Ops', color: '#e67e22', kind: 'personal' as const, writable: true },
    ];
    const events = [
      {
        id: 'ev1',
        calendarId: 'cal1',
        title: 'Release Sync',
        start: '2026-12-01T10:00:00',
        end: '2026-12-01T11:00:00',
      },
    ];

    renderCalendar({
      calendars,
      events,
      initialAnchorDate: new Date(2026, 11, 1),
      brandTitle: 'PureCalendar',
      headerTrailing: <span>HostMenu</span>,
      onSelectEvent,
      onToggleCalendar,
      onCreateCalendar,
    });

    expect(screen.getByText('PureCalendar')).toBeInTheDocument();
    expect(screen.getAllByText('HostMenu').length).toBeGreaterThan(0);

    fireEvent.click(screen.getByRole('button', { name: /Release Sync/ }));
    expect(onSelectEvent).toHaveBeenCalledWith(events[0]);

    fireEvent.click(screen.getByLabelText('Ops'));
    expect(onToggleCalendar).toHaveBeenCalledWith('cal1');

    fireEvent.click(screen.getByRole('button', { name: 'Add calendar', hidden: true }));
    expect(onCreateCalendar).toHaveBeenCalled();
  });

  it('renders the agenda list instead of the empty state for the agenda view', () => {
    renderCalendar({ initialView: 'agenda' });
    expect(screen.getByRole('button', { name: 'Agenda' })).toHaveAttribute('aria-pressed', 'true');
    const agenda = screen.getByRole('region', { name: 'Agenda' });
    expect(within(agenda).getByText('Mon, Nov 23')).toBeInTheDocument();
    expect(within(agenda).getByText('Weekly planning')).toBeInTheDocument();
    expect(screen.queryByText(/not part of the P0 shell/)).not.toBeInTheDocument();
  });

  it('switches to the agenda from the toolbar and respects hidden calendars', () => {
    renderCalendar();
    fireEvent.click(screen.getByRole('button', { name: 'Agenda' }));
    fireEvent.click(screen.getByLabelText('Home'));
    const agenda = screen.getByRole('region', { name: 'Agenda' });
    expect(within(agenda).queryByText('Dentist appointment')).not.toBeInTheDocument();
    expect(within(agenda).getByText('Weekly planning')).toBeInTheDocument();
  });

  it('shows the empty state in the agenda view when nothing is scheduled', () => {
    renderCalendar({ initialView: 'agenda', empty: true });
    expect(screen.getByText('No events this week')).toBeInTheDocument();
    expect(screen.queryByRole('region', { name: 'Agenda' })).not.toBeInTheDocument();
  });

  it('passes working hours and extra time zones into the week grid', () => {
    renderCalendar({
      events: [
        {
          id: 'ev1',
          calendarId: 'cal1',
          title: 'Standup',
          start: '2026-12-02T10:00:00',
          end: '2026-12-02T10:30:00',
        },
      ],
      calendars: [{ id: 'cal1', name: 'Ops', color: '#e67e22', kind: 'personal', writable: true }],
      initialAnchorDate: new Date(2026, 11, 2),
      timeZone: 'UTC',
      additionalTimeZones: ['Asia/Kolkata'],
      workingHours: { enabled: true, startHour: 9, endHour: 18, days: [1, 2, 3, 4, 5] },
    });
    expect(screen.getByTestId('tz-gutter-Asia/Kolkata')).toBeInTheDocument();
    expect(screen.getAllByTestId('non-working-hours').length).toBeGreaterThan(0);
  });

  it('on compact viewports remaps week to agenda and exposes the calendars drawer', async () => {
    const matchMedia = window.matchMedia as jest.Mock;
    matchMedia.mockImplementation((query: string) => ({
      matches: query.includes('max-width'),
      media: query,
      onchange: null,
      addListener: jest.fn(),
      removeListener: jest.fn(),
      addEventListener: jest.fn(),
      removeEventListener: jest.fn(),
      dispatchEvent: jest.fn(),
    }));

    renderCalendar({ initialView: 'week' });

    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Agenda' })).toHaveAttribute('aria-pressed', 'true');
    });
    expect(screen.getByRole('region', { name: 'Agenda' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Week' })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Calendars' }));
    expect(screen.getByRole('dialog', { name: 'Calendars' })).toBeInTheDocument();

    matchMedia.mockImplementation((query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: jest.fn(),
      removeListener: jest.fn(),
      addEventListener: jest.fn(),
      removeEventListener: jest.fn(),
      dispatchEvent: jest.fn(),
    }));
  });

  it('keeps an offset event that falls on the zoned week start', () => {
    renderCalendar({
      calendars: [{ id: 'cal1', name: 'Ops', color: '#e67e22', kind: 'personal', writable: true }],
      events: [
        {
          id: 'tokyo',
          calendarId: 'cal1',
          title: 'Tokyo dawn',
          start: '2026-11-23T01:00:00+09:00',
          end: '2026-11-23T02:00:00+09:00',
        },
      ],
      initialAnchorDate: new Date(2026, 10, 23),
      timeZone: 'Asia/Tokyo',
    });
    expect(screen.getByText('Tokyo dawn')).toBeInTheDocument();
  });

  it('keeps an offset event that falls on the zoned month grid', () => {
    renderCalendar({
      initialView: 'month',
      calendars: [{ id: 'cal1', name: 'Ops', color: '#e67e22', kind: 'personal', writable: true }],
      events: [
        {
          id: 'tokyo',
          calendarId: 'cal1',
          title: 'Tokyo dawn',
          start: '2026-10-26T01:00:00+09:00',
          end: '2026-10-26T02:00:00+09:00',
        },
      ],
      initialAnchorDate: new Date(2026, 10, 23),
      timeZone: 'Asia/Tokyo',
    });
    expect(screen.getByText('Tokyo dawn')).toBeInTheDocument();
  });

  it('scrolls to working hours after an empty week remounts the grid', () => {
    const scrollTo = jest.fn();
    HTMLElement.prototype.scrollTo = scrollTo;
    renderCalendar({
      calendars: [{ id: 'cal1', name: 'Ops', color: '#e67e22', kind: 'personal', writable: true }],
      events: [
        {
          id: 'ev1',
          calendarId: 'cal1',
          title: 'Standup',
          start: '2026-12-02T10:00:00',
          end: '2026-12-02T10:30:00',
        },
      ],
      initialAnchorDate: new Date(2026, 11, 2),
    });
    const afterMount = scrollTo.mock.calls.length;
    expect(afterMount).toBeGreaterThan(0);

    fireEvent.click(screen.getByRole('button', { name: 'Next period' }));
    expect(screen.getByText('No events this week')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Today' }));
    expect(screen.getByText('Standup')).toBeInTheDocument();
    expect(scrollTo.mock.calls.length).toBeGreaterThan(afterMount);
    expect(scrollTo).toHaveBeenCalledWith({ top: 384 });
  });

  it('lets Day view scroll sideways on a compact viewport with extra time zones', async () => {
    const matchMedia = window.matchMedia as jest.Mock;
    matchMedia.mockImplementation((query: string) => ({
      matches: query.includes('max-width'),
      media: query,
      onchange: null,
      addListener: jest.fn(),
      removeListener: jest.fn(),
      addEventListener: jest.fn(),
      removeEventListener: jest.fn(),
      dispatchEvent: jest.fn(),
    }));

    renderCalendar({
      initialView: 'day',
      calendars: [{ id: 'cal1', name: 'Ops', color: '#e67e22', kind: 'personal', writable: true }],
      events: [
        {
          id: 'ev1',
          calendarId: 'cal1',
          title: 'Standup',
          start: '2026-12-02T10:00:00',
          end: '2026-12-02T10:30:00',
        },
      ],
      initialAnchorDate: new Date(2026, 11, 2),
      timeZone: 'UTC',
      additionalTimeZones: ['Asia/Kolkata'],
    });

    await waitFor(() => {
      expect(screen.getByRole('group', { name: 'Day view' })).toBeInTheDocument();
    });
    const scroll = screen.getByRole('group', { name: 'Day view' }).parentElement as HTMLElement;
    expect(scroll).toHaveStyleRule('overflow', 'auto');
    expect(scroll).not.toHaveStyleRule('overflow-x', 'hidden', { media: '(max-width: 880px)' });

    matchMedia.mockImplementation((query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: jest.fn(),
      removeListener: jest.fn(),
      addEventListener: jest.fn(),
      removeEventListener: jest.fn(),
      dispatchEvent: jest.fn(),
    }));
  });
});
