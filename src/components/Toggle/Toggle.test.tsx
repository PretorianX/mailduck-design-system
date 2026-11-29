import { render, screen, fireEvent } from '@testing-library/react';
import { ThemeProvider } from 'styled-components';
import { lightTheme } from '../../theme/theme';
import { Toggle } from './Toggle';

function renderWithTheme(ui: React.ReactElement) {
  return render(<ThemeProvider theme={lightTheme}>{ui}</ThemeProvider>);
}

describe('Toggle', () => {
  it('renders with aria-pressed false when unpressed', () => {
    renderWithTheme(
      <Toggle pressed={false} onToggle={() => {}}>
        Filter
      </Toggle>,
    );
    expect(screen.getByRole('button', { name: 'Filter' })).toHaveAttribute(
      'aria-pressed',
      'false',
    );
  });

  it('renders with aria-pressed true when pressed', () => {
    renderWithTheme(
      <Toggle pressed={true} onToggle={() => {}}>
        Filter
      </Toggle>,
    );
    expect(screen.getByRole('button', { name: 'Filter' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });

  it('calls onToggle on click', () => {
    const onToggle = jest.fn();
    renderWithTheme(
      <Toggle pressed={false} onToggle={onToggle}>
        Filter
      </Toggle>,
    );
    fireEvent.click(screen.getByRole('button'));
    expect(onToggle).toHaveBeenCalledTimes(1);
  });

  it('uses Apricot Slate styling when pressed', () => {
    renderWithTheme(
      <Toggle pressed={true} onToggle={() => {}}>
        Filter
      </Toggle>,
    );

    expect(screen.getByRole('button', { name: 'Filter' })).toHaveStyleRule(
      'background',
      lightTheme.colors.primary,
    );
    expect(screen.getByRole('button', { name: 'Filter' })).toHaveStyleRule(
      'box-shadow',
      lightTheme.shadows.sm,
    );
  });
});
