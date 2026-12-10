import { fireEvent, render, screen } from '@testing-library/react';
import { MailDuckThemeProvider, useThemeMode } from './ThemeProvider';

function Probe() {
  const { mode, scheme, setScheme, toggleMode } = useThemeMode();
  return (
    <div>
      <span data-testid="mode">{mode}</span>
      <span data-testid="scheme">{scheme}</span>
      <button type="button" onClick={() => setScheme('pure-email')}>
        pure-email
      </button>
      <button type="button" onClick={toggleMode}>
        toggle
      </button>
    </div>
  );
}

describe('MailDuckThemeProvider schemes', () => {
  it('defaults to duck light', () => {
    render(
      <MailDuckThemeProvider>
        <Probe />
      </MailDuckThemeProvider>,
    );
    expect(screen.getByTestId('mode')).toHaveTextContent('light');
    expect(screen.getByTestId('scheme')).toHaveTextContent('duck');
  });

  it('switches scheme to pure-email', () => {
    render(
      <MailDuckThemeProvider>
        <Probe />
      </MailDuckThemeProvider>,
    );
    fireEvent.click(screen.getByRole('button', { name: 'pure-email' }));
    expect(screen.getByTestId('scheme')).toHaveTextContent('pure-email');
    expect(document.body.dataset.scheme).toBe('pure-email');
  });

  it('injects scheme CSS including pure-email accent', () => {
    render(
      <MailDuckThemeProvider defaultScheme="pure-email">
        <Probe />
      </MailDuckThemeProvider>,
    );
    const style = document.getElementById('mailduck-scheme-css');
    expect(style?.textContent).toContain("[data-scheme='pure-email']");
    expect(style?.textContent).toContain('--accent-color: #25694e');
  });

  it('supports controlled mode and scheme props', () => {
    render(
      <MailDuckThemeProvider mode="dark" scheme="pure-email">
        <Probe />
      </MailDuckThemeProvider>,
    );
    expect(screen.getByTestId('mode')).toHaveTextContent('dark');
    expect(screen.getByTestId('scheme')).toHaveTextContent('pure-email');
    fireEvent.click(screen.getByRole('button', { name: 'pure-email' }));
    // Controlled scheme ignores internal setScheme
    expect(screen.getByTestId('scheme')).toHaveTextContent('pure-email');
  });
});
