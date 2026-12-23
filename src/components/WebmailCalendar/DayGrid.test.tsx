import type { ComponentProps } from 'react';
import { render, screen, within } from '@testing-library/react';
import { ThemeProvider } from 'styled-components';
import { getTheme } from '../../theme/getTheme';
import { lightTheme } from '../../theme/theme';
import { DayGrid } from './DayGrid';
import type { WeekGridEvent } from './WeekGrid';

const NOW = new Date(2026, 11, 2, 10, 30, 0);
const TODAY = new Date(2026, 11, 2);
const OTHER_DAY = new Date(2026, 11, 4);
const duckDark = getTheme('duck', 'dark');

function renderDay(
  date: Date,
  events: WeekGridEvent[] = [],
  extra: Partial<ComponentProps<typeof DayGrid>> = {},
  theme: typeof lightTheme | typeof duckDark = lightTheme,
) {
  return render(
    <ThemeProvider theme={theme}>
      <DayGrid date={date} events={events} {...extra} />
    </ThemeProvider>,
  );
}

describe('DayGrid current day and hour', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    jest.setSystemTime(NOW);
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('gives today a distinct column, heading, and day number', () => {
    renderDay(TODAY);

    const column = screen.getByRole('list', { current: 'date' });
    expect(column).toHaveAccessibleName('Events on Wed, Dec 2');
    expect(column).toHaveStyleRule('background-color', lightTheme.colors.primaryLight);

    const dayNumber = screen.getByText('2');
    expect(dayNumber).toHaveStyleRule('background', lightTheme.colors.primary);
    expect(dayNumber).toHaveStyleRule('color', lightTheme.colors.onPrimary);
    expect(dayNumber.parentElement).toHaveAttribute('aria-current', 'date');
    expect(dayNumber.parentElement).toHaveStyleRule('background', lightTheme.colors.primaryLight);
  });

  it('highlights the current hour and draws the now line on today', () => {
    renderDay(TODAY);

    const column = screen.getByRole('list', { current: 'date' });
    const band = screen.getByTestId('current-hour');
    expect(band).toHaveStyleRule('background', lightTheme.colors.accentLight);
    expect(band).toHaveStyleRule('top', '480px');
    expect(band).toHaveStyleRule('height', '48px');
    expect(within(column).getByTestId('current-hour')).toBe(band);

    const line = screen.getByTestId('now-line');
    expect(column).toContainElement(line);
    expect(line).toHaveStyleRule('top', '504px');
    expect(line).toHaveStyleRule('height', '1px');
    expect(line).toHaveStyleRule('background', lightTheme.colors.text.secondary);
  });

  it('omits the hour row and the now line on another day', () => {
    renderDay(OTHER_DAY);

    expect(screen.queryByRole('list', { current: 'date' })).not.toBeInTheDocument();
    expect(screen.queryByTestId('now-line')).not.toBeInTheDocument();
    expect(screen.queryByTestId('current-hour')).not.toBeInTheDocument();
    expect(screen.getByRole('list')).not.toHaveStyleRule(
      'background-color',
      lightTheme.colors.primaryLight,
    );
    expect(screen.getByText('4')).not.toHaveStyleRule('background', lightTheme.colors.primary);
    expect(screen.getByText('4').parentElement).not.toHaveStyleRule(
      'background',
      lightTheme.colors.primaryLight,
    );
  });

  it('keeps the hour row and the now line at 19:00', () => {
    jest.setSystemTime(new Date(2026, 11, 2, 19, 0, 0));
    renderDay(TODAY);

    expect(screen.getByTestId('now-line')).toBeInTheDocument();
    expect(screen.getByTestId('current-hour')).toBeInTheDocument();
  });
});

describe('DayGrid 24h, working hours, time zones, and dark theme', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    jest.setSystemTime(NOW);
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('places events at 01:00 and 22:30', () => {
    const events: WeekGridEvent[] = [
      {
        id: 'early',
        calendarId: 'work',
        title: 'Early call',
        start: '2026-12-02T01:00:00',
        end: '2026-12-02T02:00:00',
        color: '#e67e22',
      },
      {
        id: 'late',
        calendarId: 'work',
        title: 'Late review',
        start: '2026-12-02T22:30:00',
        end: '2026-12-02T23:00:00',
        color: '#e67e22',
      },
    ];
    renderDay(TODAY, events);
    expect(screen.getByText('Early call').closest('li')).toHaveStyleRule('top', '48px');
    expect(screen.getByText('Late review').closest('li')).toHaveStyleRule('top', '1080px');
  });

  it('shades working hours and can disable the shade', () => {
    const { rerender } = renderDay(TODAY);
    expect(screen.getAllByTestId('non-working-hours')).toHaveLength(2);

    rerender(
      <ThemeProvider theme={lightTheme}>
        <DayGrid
          date={TODAY}
          events={[]}
          workingHours={{ enabled: false, startHour: 9, endHour: 18, days: [1, 2, 3, 4, 5] }}
        />
      </ThemeProvider>,
    );
    expect(screen.queryByTestId('non-working-hours')).not.toBeInTheDocument();
  });

  it('renders extra timezone gutters', () => {
    renderDay(TODAY, [], { timeZone: 'UTC', additionalTimeZones: ['Asia/Kolkata'] });
    expect(screen.getByTestId('tz-gutter-Asia/Kolkata')).toHaveTextContent('2:30 PM');
    expect(screen.getByTitle('Asia/Kolkata')).toBeInTheDocument();
    const gutterLabels = screen.getByTestId('tz-gutter-Asia/Kolkata').querySelectorAll('span');
    expect(gutterLabels[0]).toBeEmptyDOMElement();
  });

  it('keeps the local day heading and today mark in America/New_York', () => {
    jest.setSystemTime(new Date('2026-12-02T01:00:00Z'));
    renderDay(new Date(2026, 11, 1), [], { timeZone: 'America/New_York' });
    expect(screen.getByRole('list', { current: 'date' })).toHaveAccessibleName('Events on Tue, Dec 1');

    renderDay(TODAY, [], { timeZone: 'America/New_York' });
    expect(screen.getByRole('list', { name: 'Events on Wed, Dec 2' })).not.toHaveAttribute(
      'aria-current',
    );
  });

  it('pins the day header and all-day strip while the hours scroll', () => {
    renderDay(TODAY, [
      {
        id: 'holiday',
        calendarId: 'work',
        title: 'Holiday',
        start: '2026-12-02T00:00:00',
        end: '2026-12-03T00:00:00',
        allDay: true,
        color: '#e67e22',
      },
    ]);
    const dayView = screen.getByRole('group', { name: 'Day view' });
    const sticky = dayView.firstElementChild as HTMLElement;
    expect(sticky).toHaveStyleRule('position', 'sticky');
    expect(sticky).toHaveStyleRule('top', '0');
    expect(sticky).toHaveTextContent('Holiday');
  });

  it('stretches a midnight-ending event to the bottom of the day', () => {
    renderDay(TODAY, [
      {
        id: 'night',
        calendarId: 'work',
        title: 'Night shift',
        start: '2026-12-02T22:00:00',
        end: '2026-12-03T00:00:00',
        color: '#e67e22',
      },
    ]);
    expect(screen.getByText('Night shift').closest('li')).toHaveStyleRule('top', '1056px');
    expect(screen.getByText('Night shift').closest('li')).toHaveStyleRule('height', '94px');
  });

  it('does not leak the light pastel today fill in duck dark theme', () => {
    renderDay(TODAY, [], {}, duckDark);
    const column = screen.getByRole('list', { current: 'date' });
    expect(column).not.toHaveStyleRule('background-color', duckDark.colors.primaryLight);
    expect(screen.getByText('2').parentElement).not.toHaveStyleRule(
      'background',
      duckDark.colors.primaryLight,
    );
    expect(screen.getByTestId('now-line')).toHaveStyleRule('background', duckDark.colors.primary);
  });
});
