import { fireEvent, render, screen } from '@testing-library/react';
import { ThemeProvider } from 'styled-components';
import { lightTheme } from '../../theme/theme';
import {
  MAIL_MESSAGE_ROW_COLLAPSED_HEIGHT_DESKTOP,
  MailMessageRow,
} from './MailMessageRow';

function renderWithTheme(ui: React.ReactElement) {
  return render(<ThemeProvider theme={lightTheme}>{ui}</ThemeProvider>);
}

describe('MailMessageRow', () => {
  it('exports the desktop collapsed height for virtualization', () => {
    expect(MAIL_MESSAGE_ROW_COLLAPSED_HEIGHT_DESKTOP).toBe(44);
  });

  it('renders core message data', () => {
    renderWithTheme(
      <MailMessageRow
        sender="Alice"
        subject="Welcome"
        preview="Preview text"
        dateLabel="Apr 1"
      />,
    );
    expect(screen.getByText('Alice')).toBeInTheDocument();
    expect(screen.getByText('Welcome')).toBeInTheDocument();
    expect(screen.getByText('Apr 1')).toBeInTheDocument();
  });

  it('shows body preview in expanded state', () => {
    renderWithTheme(
      <MailMessageRow
        sender="Alice"
        subject="Welcome"
        dateLabel="Apr 1"
        expanded
        bodyPreview="Expanded body content"
      />,
    );
    expect(screen.getByText('Expanded body content')).toBeInTheDocument();
  });

  it('triggers star action callback', () => {
    const onToggleStar = jest.fn();
    renderWithTheme(
      <MailMessageRow sender="Alice" subject="Welcome" dateLabel="Apr 1" onToggleStar={onToggleStar} />,
    );
    fireEvent.click(screen.getByRole('button', { name: /Star message/i }));
    expect(onToggleStar).toHaveBeenCalledTimes(1);
  });

  it('keeps star and more-actions in the accessibility tree when quiet', () => {
    renderWithTheme(
      <MailMessageRow
        sender="Alice"
        subject="Welcome"
        dateLabel="Apr 1"
        onToggleStar={jest.fn()}
        onOpenActions={jest.fn()}
      />,
    );
    expect(screen.getByRole('button', { name: /Star message/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Open message actions/i })).toBeInTheDocument();
    expect(screen.getByText('Apr 1')).toBeInTheDocument();
  });
});
