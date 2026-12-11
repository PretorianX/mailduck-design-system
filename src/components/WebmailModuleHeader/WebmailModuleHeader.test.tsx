import { ReactElement } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { ThemeProvider } from 'styled-components';
import { lightTheme } from '../../theme/theme';
import { WebmailHeaderEnd, WebmailModuleHeader } from './WebmailModuleHeader';

function renderHeader(ui: ReactElement) {
  return render(<ThemeProvider theme={lightTheme}>{ui}</ThemeProvider>);
}

describe('WebmailModuleHeader', () => {
  it('shows the account email before the trailing control', () => {
    renderHeader(
      <WebmailModuleHeader
        brand={<span>AeloMail</span>}
        search={<input aria-label="Search events" />}
        accountEmail="prettox@aelo.email"
        trailing={<button type="button">Profile</button>}
      />,
    );

    const chip = screen.getByTestId('webmail-account-email');
    expect(chip).toHaveTextContent('prettox@aelo.email');
    expect(chip.compareDocumentPosition(screen.getByRole('button', { name: 'Profile' }))).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING,
    );
  });

  it('hides the chip when the address is blank', () => {
    renderHeader(
      <WebmailHeaderEnd accountEmail="  " trailing={<span>Profile</span>} />,
    );
    expect(screen.queryByTestId('webmail-account-email')).not.toBeInTheDocument();
  });

  it('calls onAccountEmail when the chip is a button', () => {
    const onAccountEmail = jest.fn();
    renderHeader(
      <WebmailHeaderEnd accountEmail="prettox@aelo.email" onAccountEmail={onAccountEmail} />,
    );
    fireEvent.click(screen.getByTestId('webmail-account-email'));
    expect(onAccountEmail).toHaveBeenCalledTimes(1);
  });
});
