import { fireEvent, render, screen } from '@testing-library/react';
import { ThemeProvider } from 'styled-components';
import { lightTheme } from '../../theme/theme';
import { FIXTURE_FORWARD_CONFIG } from '../WebmailFilters/WebmailFilters.fixtures';
import { SieveForwardForm } from './SieveForwardForm';

function renderWithTheme(ui: React.ReactElement) {
  return render(<ThemeProvider theme={lightTheme}>{ui}</ThemeProvider>);
}

describe('SieveForwardForm', () => {
  it('adds and removes recipient email chips', () => {
    const onChange = jest.fn();
    renderWithTheme(
      <SieveForwardForm
        value={FIXTURE_FORWARD_CONFIG}
        onChange={onChange}
        onSave={jest.fn()}
      />,
    );

    expect(screen.getByText('archive@atelier.studio')).toBeInTheDocument();
    const input = screen.getByLabelText(/Add forwarding address/i);
    fireEvent.change(input, { target: { value: 'ops@atelier.studio' } });
    fireEvent.click(screen.getByRole('button', { name: /Add address/i }));

    expect(onChange).toHaveBeenCalledWith({
      ...FIXTURE_FORWARD_CONFIG,
      addresses: ['archive@atelier.studio', 'ops@atelier.studio'],
    });

    fireEvent.click(
      screen.getByRole('button', { name: /Remove archive@atelier\.studio/i }),
    );
    expect(onChange).toHaveBeenCalledWith({
      ...FIXTURE_FORWARD_CONFIG,
      addresses: [],
    });
  });

  it('shows warning alert when forwarding is enabled without keeping a local copy', () => {
    renderWithTheme(
      <SieveForwardForm
        value={{
          ...FIXTURE_FORWARD_CONFIG,
          enabled: true,
          keepCopy: false,
        }}
        onChange={jest.fn()}
        onSave={jest.fn()}
      />,
    );

    expect(screen.getByRole('alert')).toHaveTextContent(
      /Messages will not be kept in your Inbox/i,
    );
  });
});
