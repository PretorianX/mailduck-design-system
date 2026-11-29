import { render, screen } from '@testing-library/react';
import { ThemeProvider } from 'styled-components';
import { lightTheme } from '../../theme/theme';
import { WebmailSettingsShell } from './WebmailSettingsShell';

function renderWithTheme(ui: React.ReactElement) {
  return render(<ThemeProvider theme={lightTheme}>{ui}</ThemeProvider>);
}

describe('WebmailSettingsShell', () => {
  it('renders title and back control', () => {
    renderWithTheme(
      <WebmailSettingsShell title="Settings" onBack={() => {}}>
        <p>Content</p>
      </WebmailSettingsShell>,
    );
    expect(screen.getByRole('heading', { name: 'Settings' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Back to inbox' })).toBeInTheDocument();
  });
});
