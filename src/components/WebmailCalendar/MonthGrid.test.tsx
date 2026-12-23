import { render, screen, within } from '@testing-library/react';
import { ThemeProvider } from 'styled-components';
import { getTheme } from '../../theme/getTheme';
import { lightTheme } from '../../theme/theme';
import { MonthGrid } from './MonthGrid';

const NOW = new Date(2026, 11, 2, 10, 30, 0);
const DECEMBER = new Date(2026, 11, 1);

function renderMonth(anchorDate: Date = DECEMBER) {
  return render(
    <ThemeProvider theme={lightTheme}>
      <MonthGrid anchorDate={anchorDate} events={[]} />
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
});
