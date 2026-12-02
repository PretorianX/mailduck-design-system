import { fireEvent, render, screen } from '@testing-library/react';
import { ThemeProvider } from 'styled-components';
import { lightTheme } from '../../theme/theme';
import { SieveScriptViewer } from './SieveScriptViewer';

function renderWithTheme(ui: React.ReactElement) {
  return render(<ThemeProvider theme={lightTheme}>{ui}</ThemeProvider>);
}

describe('SieveScriptViewer', () => {
  it('renders extension badges, line-numbered code, and valid status', () => {
    renderWithTheme(
      <SieveScriptViewer
        script={'require ["fileinto"];\nfileinto "Billing";'}
        extensions={['fileinto']}
        validationStatus="valid"
      />,
    );

    expect(screen.getByText('fileinto')).toBeInTheDocument();
    expect(screen.getByText(/Valid RFC 5228 Sieve/i)).toBeInTheDocument();
    expect(screen.getByText(/fileinto "Billing";/)).toBeInTheDocument();
  });

  it('shows validation error alert and fires onCopy / onValidate callbacks', () => {
    const onCopy = jest.fn();
    const onValidate = jest.fn();
    renderWithTheme(
      <SieveScriptViewer
        script="invalid_command;"
        extensions={[]}
        validationStatus="invalid"
        validationError="Line 1: unknown command 'invalid_command'"
        onCopy={onCopy}
        onValidate={onValidate}
      />,
    );

    expect(screen.getByRole('alert')).toHaveTextContent(/unknown command/i);
    fireEvent.click(screen.getByRole('button', { name: /Copy script/i }));
    expect(onCopy).toHaveBeenCalledWith('invalid_command;');

    fireEvent.click(screen.getByRole('button', { name: /Validate/i }));
    expect(onValidate).toHaveBeenCalledTimes(1);
  });
});
