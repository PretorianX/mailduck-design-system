import { render, screen } from '@testing-library/react';
import { ThemeProvider } from 'styled-components';
import { lightTheme } from '../../theme/theme';
import { Meter, ProgressBar } from './Meter';

function renderWithTheme(ui: React.ReactElement) {
  return render(<ThemeProvider theme={lightTheme}>{ui}</ThemeProvider>);
}

describe('Meter', () => {
  it('exposes meter semantics and values', () => {
    renderWithTheme(
      <Meter value={40} min={0} max={80} aria-label="Quota" />,
    );
    const meter = screen.getByRole('meter', { name: 'Quota' });
    expect(meter).toHaveAttribute('aria-valuenow', '40');
    expect(meter).toHaveAttribute('aria-valuemin', '0');
    expect(meter).toHaveAttribute('aria-valuemax', '80');
  });

  it('renders label and value text', () => {
    renderWithTheme(
      <Meter value={12} label="Storage" valueText="12 GB of 50 GB" />,
    );
    expect(screen.getByText('Storage')).toBeInTheDocument();
    expect(screen.getByText('12 GB of 50 GB')).toBeInTheDocument();
    expect(screen.getByRole('meter', { name: 'Storage' })).toBeInTheDocument();
  });

  it('exports ProgressBar as an alias', () => {
    expect(ProgressBar).toBe(Meter);
  });

  it('normalizes inverted bounds for fill and ARIA values', () => {
    renderWithTheme(
      <Meter value={4} min={10} max={2} aria-label="Quota" />,
    );
    const meter = screen.getByRole('meter', { name: 'Quota' });
    expect(meter).toHaveAttribute('aria-valuemin', '10');
    expect(meter).toHaveAttribute('aria-valuemax', '11');
    expect(meter).toHaveAttribute('aria-valuenow', '10');
  });

  it('falls back when value or bounds are not finite', () => {
    renderWithTheme(
      <Meter
        value={Number.NaN}
        min={Number.NEGATIVE_INFINITY}
        max={Number.POSITIVE_INFINITY}
        aria-label="Quota"
      />,
    );
    const meter = screen.getByRole('meter', { name: 'Quota' });
    expect(meter).toHaveAttribute('aria-valuemin', '0');
    expect(meter).toHaveAttribute('aria-valuemax', '100');
    expect(meter).toHaveAttribute('aria-valuenow', '0');
  });
});
