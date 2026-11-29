import { fireEvent, render, screen } from '@testing-library/react';
import { ThemeProvider } from 'styled-components';
import { lightTheme } from '../../theme/theme';
import { MessageActionsSheet } from './MessageActionsSheet';

function renderWithTheme(ui: React.ReactElement) {
  return render(<ThemeProvider theme={lightTheme}>{ui}</ThemeProvider>);
}

describe('MessageActionsSheet', () => {
  it('renders when open and closes on backdrop click', () => {
    const onClose = jest.fn();
    renderWithTheme(<MessageActionsSheet open subject="Welcome" onClose={onClose} />);
    fireEvent.mouseDown(screen.getByRole('dialog'));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('fires reply callback', () => {
    const onReply = jest.fn();
    const onClose = jest.fn();
    renderWithTheme(
      <MessageActionsSheet open subject="Welcome" onReply={onReply} onClose={onClose} />,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Reply' }));
    expect(onReply).toHaveBeenCalledTimes(1);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('omits archive and move when callbacks are not provided', () => {
    renderWithTheme(<MessageActionsSheet open subject="Welcome" onClose={jest.fn()} />);
    expect(screen.queryByRole('button', { name: 'Archive' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Move to…' })).not.toBeInTheDocument();
  });

  it('renders archive and move when callbacks are provided', () => {
    const onArchive = jest.fn();
    const onMove = jest.fn();
    const onClose = jest.fn();
    renderWithTheme(
      <MessageActionsSheet
        open
        subject="Welcome"
        onArchive={onArchive}
        onMove={onMove}
        onClose={onClose}
      />,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Archive' }));
    expect(onArchive).toHaveBeenCalledTimes(1);
    expect(onClose).toHaveBeenCalledTimes(1);

    onClose.mockClear();
    fireEvent.click(screen.getByRole('button', { name: 'Move to…' }));
    expect(onMove).toHaveBeenCalledTimes(1);
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
