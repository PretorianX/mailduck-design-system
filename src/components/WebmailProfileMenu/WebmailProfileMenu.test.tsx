import { fireEvent, render, screen } from '@testing-library/react';
import { ThemeProvider } from 'styled-components';
import { lightTheme } from '../../theme/theme';
import { WebmailProfileMenu } from './WebmailProfileMenu';

function renderWithTheme(ui: React.ReactElement) {
  return render(<ThemeProvider theme={lightTheme}>{ui}</ThemeProvider>);
}

describe('WebmailProfileMenu', () => {
  const profiles = [
    { id: 'a', name: 'Alpha', signedIn: true },
    { id: 'b', name: 'Beta', signedIn: false },
  ];

  it('opens menu and shows settings action', () => {
    const onSettings = jest.fn();
    renderWithTheme(
      <WebmailProfileMenu
        activeProfileName="Alpha"
        activeProfileId="a"
        profiles={profiles}
        onSettings={onSettings}
      />,
    );
    fireEvent.click(screen.getByRole('button', { name: /Profile menu/i }));
    fireEvent.click(screen.getByRole('menuitem', { name: /Settings/i }));
    expect(onSettings).toHaveBeenCalledTimes(1);
  });
});
