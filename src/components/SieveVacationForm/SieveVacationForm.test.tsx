import { fireEvent, render, screen } from '@testing-library/react';
import { ThemeProvider } from 'styled-components';
import { lightTheme } from '../../theme/theme';
import { FIXTURE_VACATION_CONFIG } from '../WebmailFilters/WebmailFilters.fixtures';
import { SieveVacationForm } from './SieveVacationForm';

function renderWithTheme(ui: React.ReactElement) {
  return render(<ThemeProvider theme={lightTheme}>{ui}</ThemeProvider>);
}

describe('SieveVacationForm', () => {
  it('renders out-of-office fields and toggles enabled state', () => {
    const onChange = jest.fn();
    renderWithTheme(
      <SieveVacationForm
        value={FIXTURE_VACATION_CONFIG}
        onChange={onChange}
        onSave={jest.fn()}
      />,
    );

    const toggle = screen.getByRole('switch', {
      name: /Enable automatic replies/i,
    });
    expect(toggle).toHaveAttribute('aria-checked', 'false');
    fireEvent.click(toggle);
    expect(onChange).toHaveBeenCalledWith(
      expect.objectContaining({ enabled: true }),
    );
  });

  it('toggles weekday buttons and blocks save when enabled with empty body', () => {
    const onChange = jest.fn();
    const onSave = jest.fn();
    renderWithTheme(
      <SieveVacationForm
        value={{
          ...FIXTURE_VACATION_CONFIG,
          enabled: true,
          body: '',
        }}
        onChange={onChange}
        onSave={onSave}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Sat' }));
    expect(onChange).toHaveBeenCalledWith(
      expect.objectContaining({
        weekdays: expect.arrayContaining(['sat']),
      }),
    );

    fireEvent.click(screen.getByRole('button', { name: /Save auto-reply/i }));
    expect(onSave).not.toHaveBeenCalled();
    expect(screen.getByText(/Enter an auto-reply message/i)).toBeInTheDocument();
  });
});
