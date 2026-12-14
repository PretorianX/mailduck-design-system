import { ReactElement } from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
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

  it('shows Copied for two seconds after the chip is clicked', () => {
    jest.useFakeTimers();
    const onAccountEmail = jest.fn();
    renderHeader(
      <WebmailHeaderEnd accountEmail="prettox@aelo.email" onAccountEmail={onAccountEmail} />,
    );

    fireEvent.click(screen.getByTestId('webmail-account-email'));

    expect(onAccountEmail).toHaveBeenCalledTimes(1);
    expect(screen.getByTestId('webmail-account-email')).toHaveTextContent('Copied');
    expect(screen.getByTestId('webmail-account-email')).toHaveAttribute(
      'title',
      'prettox@aelo.email',
    );

    act(() => {
      jest.advanceTimersByTime(1999);
    });
    expect(screen.getByTestId('webmail-account-email')).toHaveTextContent('Copied');

    act(() => {
      jest.advanceTimersByTime(1);
    });
    expect(screen.getByTestId('webmail-account-email')).toHaveTextContent('prettox@aelo.email');
    jest.useRealTimers();
  });

  it('shows the new address when the email changes during Copied', () => {
    jest.useFakeTimers();
    const onAccountEmail = jest.fn();
    const view = renderHeader(
      <WebmailHeaderEnd accountEmail="prettox@aelo.email" onAccountEmail={onAccountEmail} />,
    );
    fireEvent.click(screen.getByTestId('webmail-account-email'));
    expect(screen.getByTestId('webmail-account-email')).toHaveTextContent('Copied');

    view.rerender(
      <ThemeProvider theme={lightTheme}>
        <WebmailHeaderEnd accountEmail="ada@aelo.email" onAccountEmail={onAccountEmail} />
      </ThemeProvider>,
    );

    expect(screen.getByTestId('webmail-account-email')).toHaveTextContent('ada@aelo.email');
    jest.useRealTimers();
  });
});
