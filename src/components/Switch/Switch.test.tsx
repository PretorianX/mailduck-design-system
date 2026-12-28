import { createRef } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { ThemeProvider } from 'styled-components';
import { lightTheme } from '../../theme/theme';
import { Switch } from './Switch';

function renderWithTheme(ui: React.ReactElement) {
  return render(<ThemeProvider theme={lightTheme}>{ui}</ThemeProvider>);
}

describe('Switch', () => {
  it('renders with role="switch" and reflects checked state', () => {
    const onChange = jest.fn();
    renderWithTheme(
      <Switch checked={false} onChange={onChange} aria-label="Enable rule" />,
    );
    const control = screen.getByRole('switch', { name: 'Enable rule' });
    expect(control).toHaveAttribute('aria-checked', 'false');

    fireEvent.click(control);
    expect(onChange).toHaveBeenCalledWith(true);
  });

  it('toggles from true to false and renders visible label when provided', () => {
    const onChange = jest.fn();
    renderWithTheme(
      <Switch checked onChange={onChange} label="Stop processing subsequent filters" />,
    );
    const control = screen.getByRole('switch', {
      name: 'Stop processing subsequent filters',
    });
    expect(control).toHaveAttribute('aria-checked', 'true');

    fireEvent.click(control);
    expect(onChange).toHaveBeenCalledWith(false);
  });

  it('does not invoke onChange when disabled', () => {
    const onChange = jest.fn();
    renderWithTheme(
      <Switch checked={false} disabled onChange={onChange} aria-label="Disabled switch" />,
    );
    const control = screen.getByRole('switch', { name: 'Disabled switch' });
    expect(control).toBeDisabled();
    fireEvent.click(control);
    expect(onChange).not.toHaveBeenCalled();
  });

  it('forwards a ref to the switch button', () => {
    const ref = createRef<HTMLButtonElement>();
    renderWithTheme(
      <Switch
        ref={ref}
        checked={false}
        onChange={jest.fn()}
        aria-label="Enable rule"
      />,
    );
    expect(ref.current).toBe(screen.getByRole('switch', { name: 'Enable rule' }));
  });
});
