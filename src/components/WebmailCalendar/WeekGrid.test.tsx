import { render, screen, within } from '@testing-library/react';
import { ThemeProvider } from 'styled-components';
import { lightTheme } from '../../theme/theme';
import { WeekGrid } from './WeekGrid';

const NOW = new Date(2026, 11, 2, 10, 30, 0);
const WEEK_START = new Date(2026, 10, 30);
const OTHER_WEEK = new Date(2026, 10, 23);

function renderWeek(weekStart: Date = WEEK_START) {
  return render(
    <ThemeProvider theme={lightTheme}>
      <WeekGrid weekStart={weekStart} events={[]} />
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
    expect(todayNumber).toHaveStyleRule('color', lightTheme.colors.surface);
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
    expect(band).toHaveStyleRule('top', '96px');
    expect(band).toHaveStyleRule('height', '48px');
    expect(within(todayColumn).getByTestId('current-hour')).toBe(band);
    expect(screen.getByRole('list', { name: 'Events on Mon 30' })).not.toContainElement(band);

    const line = screen.getByTestId('now-line');
    expect(screen.getAllByTestId('now-line')).toHaveLength(1);
    expect(todayColumn).toContainElement(line);
    expect(screen.getByRole('list', { name: 'Events on Mon 30' })).not.toContainElement(line);
    expect(line).toHaveStyleRule('top', '120px');
    expect(line).toHaveStyleRule('height', '1px');
    expect(line).toHaveStyleRule('background', lightTheme.colors.text.secondary);
  });

  it('draws the now line at the top of the grid at 8:00', () => {
    jest.setSystemTime(new Date(2026, 11, 2, 8, 0, 0));
    renderWeek();

    expect(screen.getByTestId('now-line')).toHaveStyleRule('top', '0px');
    expect(screen.getByTestId('current-hour')).toHaveStyleRule('top', '0px');
  });

  it('hides the hour row and the now line outside 8:00–19:00', () => {
    jest.setSystemTime(new Date(2026, 11, 2, 7, 45, 0));
    const { rerender } = renderWeek();

    expect(screen.queryByTestId('now-line')).not.toBeInTheDocument();
    expect(screen.queryByTestId('current-hour')).not.toBeInTheDocument();
    expect(screen.getByRole('list', { current: 'date' })).toHaveStyleRule(
      'background-color',
      lightTheme.colors.primaryLight,
    );

    jest.setSystemTime(new Date(2026, 11, 2, 19, 0, 0));
    rerender(
      <ThemeProvider theme={lightTheme}>
        <WeekGrid weekStart={WEEK_START} events={[]} />
      </ThemeProvider>,
    );

    expect(screen.queryByTestId('now-line')).not.toBeInTheDocument();
    expect(screen.queryByTestId('current-hour')).not.toBeInTheDocument();
  });

  it('hides the hour row when today is outside the shown week', () => {
    renderWeek(OTHER_WEEK);

    expect(screen.queryByRole('list', { current: 'date' })).not.toBeInTheDocument();
    expect(screen.queryByTestId('now-line')).not.toBeInTheDocument();
    expect(screen.queryByTestId('current-hour')).not.toBeInTheDocument();
  });
});
