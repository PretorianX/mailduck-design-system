import { fireEvent, render, screen } from '@testing-library/react';
import { ThemeProvider } from 'styled-components';
import { lightTheme } from '../../theme/theme';
import { CalendarToolbar } from './CalendarToolbar';
import type { CalendarToolbarProps } from './CalendarToolbar';

function setup(overrides: Partial<CalendarToolbarProps> = {}) {
  const props: CalendarToolbarProps = {
    label: 'Nov 24 – 30, 2026',
    view: 'week',
    onViewChange: jest.fn(),
    onPrev: jest.fn(),
    onNext: jest.fn(),
    onToday: jest.fn(),
    ...overrides,
  };
  render(
    <ThemeProvider theme={lightTheme}>
      <CalendarToolbar {...props} />
    </ThemeProvider>,
  );
  return props;
}

describe('CalendarToolbar', () => {
  it('renders the period label', () => {
    setup();
    expect(screen.getByText('Nov 24 – 30, 2026')).toBeInTheDocument();
  });

  it.each([
    ['Day', 'day'],
    ['Week', 'week'],
    ['Month', 'month'],
    ['Agenda', 'agenda'],
  ])('calls onViewChange with the exact id when %s is clicked', (name, id) => {
    const props = setup({ view: 'month' });
    fireEvent.click(screen.getByRole('button', { name }));
    expect(props.onViewChange).toHaveBeenCalledWith(id);
  });

  it('marks only the active view as pressed', () => {
    setup({ view: 'week' });
    expect(screen.getByRole('button', { name: 'Week' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: 'Day' })).toHaveAttribute('aria-pressed', 'false');
  });

  it('calls onToday when Today is clicked', () => {
    const props = setup();
    fireEvent.click(screen.getByRole('button', { name: 'Today' }));
    expect(props.onToday).toHaveBeenCalledTimes(1);
  });

  it('calls onPrev and onNext from the navigation buttons', () => {
    const props = setup();
    fireEvent.click(screen.getByRole('button', { name: 'Previous period' }));
    fireEvent.click(screen.getByRole('button', { name: 'Next period' }));
    expect(props.onPrev).toHaveBeenCalledTimes(1);
    expect(props.onNext).toHaveBeenCalledTimes(1);
  });
});
