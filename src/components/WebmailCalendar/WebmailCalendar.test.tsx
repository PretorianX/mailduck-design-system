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

  it('reflects the selected view in the toolbar and explains views outside P0', () => {
    renderCalendar({ initialView: 'month' });
    expect(screen.getByRole('button', { name: 'Month' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByText('Month view is not part of the P0 shell')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Week' }));
    expect(screen.getByText('Weekly planning')).toBeInTheDocument();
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
});
