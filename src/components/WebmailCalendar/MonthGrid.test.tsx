import type { ComponentProps } from 'react';
import { render, screen, within } from '@testing-library/react';
import { ThemeProvider } from 'styled-components';
import { getTheme } from '../../theme/getTheme';
import { lightTheme } from '../../theme/theme';
import { MonthGrid } from './MonthGrid';
import type { WeekGridEvent } from './WeekGrid';

const NOW = new Date(2026, 11, 2, 10, 30, 0);
const DECEMBER = new Date(2026, 11, 1);

function renderMonth(
  anchorDate: Date = DECEMBER,
  events: WeekGridEvent[] = [],
  extra: Partial<ComponentProps<typeof MonthGrid>> = {},
) {
  return render(
    <ThemeProvider theme={lightTheme}>
      <MonthGrid anchorDate={anchorDate} events={events} {...extra} />
    </ThemeProvider>,
  );
}

describe('MonthGrid current day', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    jest.setSystemTime(NOW);
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('gives today a distinct cell and day number', () => {
    renderMonth();

    const today = screen.getByRole('gridcell', { current: 'date' });
    expect(today).toHaveStyleRule('background', lightTheme.colors.primaryLight);

    const dayNumber = within(today).getByText('2');
    expect(dayNumber).toHaveStyleRule('background', lightTheme.colors.primary);
    expect(dayNumber).toHaveStyleRule('color', lightTheme.colors.onPrimary);
  });

  it('does not mark another cell that shows the same day number', () => {
    renderMonth();

    const other = screen
      .getAllByRole('gridcell')
      .find((cell) => cell.getAttribute('aria-current') !== 'date' && within(cell).queryByText('2'));

    expect(other).toBeTruthy();
    expect(within(other as HTMLElement).getByText('2')).not.toHaveStyleRule(
      'background',
      lightTheme.colors.primary,
    );
    expect(other).not.toHaveStyleRule('background', lightTheme.colors.primaryLight);
  });

  it('marks today when it is a leading day outside the shown month', () => {
    jest.setSystemTime(new Date(2026, 10, 30, 11, 0, 0));
    renderMonth();

    const today = screen.getByRole('gridcell', { current: 'date' });
    expect(within(today).getByText('30')).toBeInTheDocument();
    expect(today).toHaveStyleRule('background', lightTheme.colors.primaryLight);
    expect(within(today).getByText('30')).toHaveStyleRule('background', lightTheme.colors.primary);
    expect(within(today).getByText('30')).toHaveStyleRule('color', lightTheme.colors.onPrimary);
  });

  it('marks no cell when today is outside the month grid', () => {
    jest.setSystemTime(new Date(2026, 0, 15, 10, 0, 0));
    renderMonth();

    expect(screen.queryByRole('gridcell', { current: 'date' })).not.toBeInTheDocument();
  });

  it('does not leak the light pastel today fill in duck dark theme', () => {
    const duckDark = getTheme('duck', 'dark');
    render(
      <ThemeProvider theme={duckDark}>
        <MonthGrid anchorDate={DECEMBER} events={[]} />
      </ThemeProvider>,
    );
    const today = screen.getByRole('gridcell', { current: 'date' });
    expect(today).not.toHaveStyleRule('background', duckDark.colors.primaryLight);
    expect(within(today).getByText('2')).toHaveStyleRule('color', duckDark.colors.onPrimary);
  });

  it('marks today from the zoned date of now in America/New_York', () => {
    jest.setSystemTime(new Date('2026-12-02T01:00:00Z'));
    renderMonth(DECEMBER, [], { timeZone: 'America/New_York' });

    const today = screen.getByRole('gridcell', { current: 'date' });
    expect(within(today).getByText('1')).toBeInTheDocument();
    expect(
      screen
        .getAllByRole('gridcell')
        .find((cell) => within(cell).queryByText('2') && cell.getAttribute('aria-current') === 'date'),
    ).toBeUndefined();
  });

  it('places an event on the local grid day in America/New_York', () => {
    renderMonth(DECEMBER, [
      {
        id: 'standup',
        calendarId: 'work',
        title: 'Standup',
        start: '2026-12-02T10:00:00',
        end: '2026-12-02T10:30:00',
        color: '#e67e22',
      },
    ], { timeZone: 'America/New_York' });

    const cell = screen.getAllByRole('gridcell').find((item) => within(item).queryByText('2'));
    expect(within(cell as HTMLElement).getByText('Standup')).toBeInTheDocument();
  });

  it('darkens an event pill on hover against the surface', () => {
    renderMonth(DECEMBER, [
      {
        id: 'standup',
        calendarId: 'work',
        title: 'Standup',
        start: '2026-12-02T10:00:00',
        end: '2026-12-02T10:30:00',
        color: '#e67e22',
      },
    ]);
    expect(screen.getByRole('button', { name: 'Standup' })).toHaveStyleRule(
      'background',
      `color-mix(in srgb, #e67e22 24%, ${lightTheme.colors.surface})`,
      { modifier: ':hover' },
    );
  });
});
