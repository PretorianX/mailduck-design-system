import type { ComponentProps } from 'react';
import { render, screen, within } from '@testing-library/react';
import { ThemeProvider } from 'styled-components';
import { getTheme } from '../../theme/getTheme';
import { lightTheme } from '../../theme/theme';
import { WeekGrid } from './WeekGrid';
import type { WeekGridEvent } from './WeekGrid';

const NOW = new Date(2026, 11, 2, 10, 30, 0);
const WEEK_START = new Date(2026, 10, 30);
const OTHER_WEEK = new Date(2026, 10, 23);
const duckDark = getTheme('duck', 'dark');

function renderWeek(
  weekStart: Date = WEEK_START,
  events: WeekGridEvent[] = [],
  extra: Partial<ComponentProps<typeof WeekGrid>> = {},
  theme: typeof lightTheme | typeof duckDark = lightTheme,
) {
  return render(
    <ThemeProvider theme={theme}>
      <WeekGrid weekStart={weekStart} events={events} {...extra} />
    </ThemeProvider>,
  );
}

describe('WeekGrid current day and hour', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    jest.setSystemTime(NOW);
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('gives today a distinct column, heading, and day number', () => {
    renderWeek();

    const todayColumn = screen.getByRole('list', { current: 'date' });
    expect(todayColumn).toHaveAccessibleName('Events on Wed 2');
    expect(todayColumn).toHaveStyleRule('background-color', lightTheme.colors.primaryLight);

    const todayNumber = screen.getByText('2');
    expect(todayNumber).toHaveStyleRule('background', lightTheme.colors.primary);
    expect(todayNumber).toHaveStyleRule('color', lightTheme.colors.onPrimary);
    expect(todayNumber.parentElement).toHaveAttribute('aria-current', 'date');
    expect(todayNumber.parentElement).toHaveStyleRule('background', lightTheme.colors.primaryLight);

    const mondayColumn = screen.getByRole('list', { name: 'Events on Mon 30' });
    const mondayNumber = screen.getByText('30');
    expect(mondayColumn).not.toHaveStyleRule('background-color', lightTheme.colors.primaryLight);
    expect(mondayNumber).toHaveStyleRule('color', lightTheme.colors.text.primary);
    expect(mondayNumber).not.toHaveStyleRule('background', lightTheme.colors.primary);
    expect(mondayNumber.parentElement).toHaveStyleRule('background', lightTheme.colors.surface);
    expect(mondayNumber.parentElement).not.toHaveAttribute('aria-current');
  });

  it('highlights the current hour row and draws the now line in today', () => {
    renderWeek();

    const todayColumn = screen.getByRole('list', { current: 'date' });
    const band = screen.getByTestId('current-hour');
    expect(band).toHaveStyleRule('background', lightTheme.colors.accentLight);
    expect(band).toHaveStyleRule('top', '480px');
    expect(band).toHaveStyleRule('height', '48px');
    expect(within(todayColumn).getByTestId('current-hour')).toBe(band);
    expect(screen.getByRole('list', { name: 'Events on Mon 30' })).not.toContainElement(band);

    const line = screen.getByTestId('now-line');
    expect(screen.getAllByTestId('now-line')).toHaveLength(1);
    expect(todayColumn).toContainElement(line);
    expect(screen.getByRole('list', { name: 'Events on Mon 30' })).not.toContainElement(line);
    expect(line).toHaveStyleRule('top', '504px');
    expect(line).toHaveStyleRule('height', '1px');
    expect(line).toHaveStyleRule('background', lightTheme.colors.text.secondary);
  });

  it('draws the now line at 00:30 and 23:15', () => {
    jest.setSystemTime(new Date(2026, 11, 2, 0, 30, 0));
    const { rerender } = renderWeek();
    expect(screen.getByTestId('now-line')).toHaveStyleRule('top', '24px');
    expect(screen.getByTestId('current-hour')).toHaveStyleRule('top', '0px');

    jest.setSystemTime(new Date(2026, 11, 2, 23, 15, 0));
    rerender(
      <ThemeProvider theme={lightTheme}>
        <WeekGrid weekStart={WEEK_START} events={[]} />
      </ThemeProvider>,
    );
    expect(screen.getByTestId('now-line')).toHaveStyleRule(
      'top',
      `${((23 * 60 + 15) / 60) * 48}px`,
    );
  });

  it('keeps the hour row and the now line at 7:45 and 19:00', () => {
    jest.setSystemTime(new Date(2026, 11, 2, 7, 45, 0));
    const { rerender } = renderWeek();

    expect(screen.getByTestId('now-line')).toBeInTheDocument();
    expect(screen.getByTestId('current-hour')).toBeInTheDocument();

    jest.setSystemTime(new Date(2026, 11, 2, 19, 0, 0));
    rerender(
      <ThemeProvider theme={lightTheme}>
        <WeekGrid weekStart={WEEK_START} events={[]} />
      </ThemeProvider>,
    );

    expect(screen.getByTestId('now-line')).toBeInTheDocument();
    expect(screen.getByTestId('current-hour')).toBeInTheDocument();
  });

  it('hides the hour row when today is outside the shown week', () => {
    renderWeek(OTHER_WEEK);

    expect(screen.queryByRole('list', { current: 'date' })).not.toBeInTheDocument();
    expect(screen.queryByTestId('now-line')).not.toBeInTheDocument();
    expect(screen.queryByTestId('current-hour')).not.toBeInTheDocument();
  });
});

describe('WeekGrid 24h, working hours, time zones, and dark theme', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    jest.setSystemTime(NOW);
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('places events at 01:00 and 22:30 on the 24-hour grid', () => {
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
    renderWeek(WEEK_START, events);

    expect(screen.getByText('Early call').closest('li')).toHaveStyleRule('top', '48px');
    expect(screen.getByText('Late review').closest('li')).toHaveStyleRule('top', '1080px');
  });

  it('shades non-working hours on a weekday and the full weekend day', () => {
    renderWeek();
    const wednesday = screen.getByRole('list', { name: 'Events on Wed 2' });
    const bands = within(wednesday).getAllByTestId('non-working-hours');
    expect(bands).toHaveLength(2);
    expect(bands[0]).toHaveStyleRule('height', `${9 * 48}px`);
    expect(bands[1]).toHaveStyleRule('top', `${18 * 48}px`);

    const sunday = screen.getByRole('list', { name: 'Events on Sun 6' });
    const weekend = within(sunday).getByTestId('non-working-hours');
    expect(weekend).toHaveStyleRule('top', '0px');
    expect(weekend).toHaveStyleRule('height', `${24 * 48}px`);
  });

  it('hides working-hours shading when it is disabled', () => {
    renderWeek(WEEK_START, [], {
      workingHours: { enabled: false, startHour: 9, endHour: 18, days: [1, 2, 3, 4, 5] },
    });
    expect(screen.queryByTestId('non-working-hours')).not.toBeInTheDocument();
  });

  it('uses custom working hours', () => {
    renderWeek(WEEK_START, [], {
      workingHours: { enabled: true, startHour: 8, endHour: 16, days: [1, 2, 3, 4, 5] },
    });
    const wednesday = screen.getByRole('list', { name: 'Events on Wed 2' });
    const bands = within(wednesday).getAllByTestId('non-working-hours');
    expect(bands[0]).toHaveStyleRule('height', `${8 * 48}px`);
    expect(bands[1]).toHaveStyleRule('top', `${16 * 48}px`);
  });

  it('renders extra timezone gutters including Asia/Kolkata', () => {
    renderWeek(WEEK_START, [], {
      timeZone: 'UTC',
      additionalTimeZones: ['Asia/Kolkata', 'UTC', 'Nope/Zone'],
    });
    expect(screen.getByTestId('tz-gutter-Asia/Kolkata')).toBeInTheDocument();
    expect(screen.getByTitle('Asia/Kolkata')).toBeInTheDocument();
    expect(screen.getByTitle('UTC')).toBeInTheDocument();
    expect(screen.getByTestId('tz-gutter-Asia/Kolkata')).toHaveTextContent('2:30 PM');
    const gutterLabels = screen.getByTestId('tz-gutter-Asia/Kolkata').querySelectorAll('span');
    expect(gutterLabels[0]).toBeEmptyDOMElement();
  });

  it('keeps local week dates and today in America/New_York', () => {
    jest.setSystemTime(new Date('2026-12-02T01:00:00Z'));
    renderWeek(WEEK_START, [], { timeZone: 'America/New_York' });

    expect(screen.getByRole('list', { name: 'Events on Tue 1' })).toHaveAttribute(
      'aria-current',
      'date',
    );
    expect(screen.getByRole('list', { name: 'Events on Wed 2' })).not.toHaveAttribute('aria-current');
    expect(screen.getByText('1').parentElement).toHaveAttribute('aria-current', 'date');
  });

  it('stretches a midnight-ending event to the bottom of the day', () => {
    renderWeek(WEEK_START, [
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
    renderWeek(WEEK_START, [], {}, duckDark);
    const todayColumn = screen.getByRole('list', { current: 'date' });
    expect(todayColumn).not.toHaveStyleRule('background-color', duckDark.colors.primaryLight);
    expect(todayColumn).toHaveStyleRule(
      'background-color',
      `color-mix(in srgb, ${duckDark.colors.primary} 10%, transparent)`,
    );
    const todayNumber = screen.getByText('2');
    expect(todayNumber.parentElement).not.toHaveStyleRule(
      'background',
      duckDark.colors.primaryLight,
    );
    expect(screen.getByTestId('now-line')).toHaveStyleRule('background', duckDark.colors.primary);
    expect(screen.getByTestId('current-hour')).toHaveStyleRule(
      'background',
      `color-mix(in srgb, ${duckDark.colors.accent} 20%, transparent)`,
    );
  });
});
