import { render, screen, within } from '@testing-library/react';
import { ThemeProvider } from 'styled-components';
import { lightTheme } from '../../theme/theme';
import { DayGrid } from './DayGrid';

const NOW = new Date(2026, 11, 2, 10, 30, 0);
const TODAY = new Date(2026, 11, 2);
const OTHER_DAY = new Date(2026, 11, 4);

function renderDay(date: Date) {
  return render(
    <ThemeProvider theme={lightTheme}>
      <DayGrid date={date} events={[]} />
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
    expect(dayNumber).toHaveStyleRule('color', lightTheme.colors.surface);
    expect(dayNumber.parentElement).toHaveAttribute('aria-current', 'date');
    expect(dayNumber.parentElement).toHaveStyleRule('background', lightTheme.colors.primaryLight);
  });

  it('highlights the current hour and draws the now line on today', () => {
    renderDay(TODAY);

    const column = screen.getByRole('list', { current: 'date' });
    const band = screen.getByTestId('current-hour');
    expect(band).toHaveStyleRule('background', lightTheme.colors.accentLight);
    expect(band).toHaveStyleRule('top', '96px');
    expect(band).toHaveStyleRule('height', '48px');
    expect(within(column).getByTestId('current-hour')).toBe(band);

    const line = screen.getByTestId('now-line');
    expect(column).toContainElement(line);
    expect(line).toHaveStyleRule('top', '120px');
    expect(line).toHaveStyleRule('height', '2px');
    expect(line).toHaveStyleRule('background', lightTheme.colors.primary);
  });

  it('keeps the hour row on another day and omits the today marks', () => {
    renderDay(OTHER_DAY);

    expect(screen.queryByRole('list', { current: 'date' })).not.toBeInTheDocument();
    expect(screen.queryByTestId('now-line')).not.toBeInTheDocument();
    expect(screen.getByTestId('current-hour')).toHaveStyleRule('top', '96px');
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

  it('hides the hour row and the now line outside 8:00–19:00', () => {
    jest.setSystemTime(new Date(2026, 11, 2, 19, 0, 0));
    renderDay(TODAY);

    expect(screen.queryByTestId('now-line')).not.toBeInTheDocument();
    expect(screen.queryByTestId('current-hour')).not.toBeInTheDocument();
    expect(screen.getByRole('list', { current: 'date' })).toHaveStyleRule(
      'background-color',
      lightTheme.colors.primaryLight,
    );
  });
});
