import { fireEvent, render, screen } from '@testing-library/react';
import { ThemeProvider } from 'styled-components';
import { lightTheme } from '../../theme/theme';
import { ComposeEmailModal } from './ComposeEmailModal';

function renderWithTheme(ui: React.ReactElement) {
  return render(<ThemeProvider theme={lightTheme}>{ui}</ThemeProvider>);
}

describe('ComposeEmailModal', () => {
  const baseProps = {
    open: true,
    fromEmail: 'me@mailduck.io',
    onCancel: jest.fn(),
  } as const;

  beforeEach(() => {
    baseProps.onCancel.mockClear?.();
  });

  it('does not render when closed', () => {
    renderWithTheme(<ComposeEmailModal {...baseProps} open={false} />);
    expect(screen.queryByLabelText('Compose email')).not.toBeInTheDocument();
  });

  it('renders core fields and the From address', () => {
    renderWithTheme(
      <ComposeEmailModal {...baseProps} fromAccountLabel="Personal" />,
    );
    expect(screen.getByRole('dialog', { name: 'Compose email' })).toBeInTheDocument();
    expect(screen.getByText('Personal')).toBeInTheDocument();
    expect(screen.getByLabelText('From')).toHaveValue('me@mailduck.io');
    expect(screen.getByLabelText('To')).toBeInTheDocument();
    expect(screen.getByLabelText('Subject')).toBeInTheDocument();
    expect(screen.getByLabelText('Message')).toBeInTheDocument();
  });

  it('reveals CC/BCC fields when toggles are pressed', () => {
    const onToggleCc = jest.fn();
    const onToggleBcc = jest.fn();
    renderWithTheme(
      <ComposeEmailModal {...baseProps} onToggleCc={onToggleCc} onToggleBcc={onToggleBcc} />,
    );
    fireEvent.click(screen.getByRole('button', { name: 'CC' }));
    fireEvent.click(screen.getByRole('button', { name: 'BCC' }));
    expect(onToggleCc).toHaveBeenCalledTimes(1);
    expect(onToggleBcc).toHaveBeenCalledTimes(1);
  });

  it('fires onSend when Send is clicked', () => {
    const onSend = jest.fn();
    renderWithTheme(<ComposeEmailModal {...baseProps} onSend={onSend} />);
    fireEvent.click(screen.getByRole('button', { name: 'Send' }));
    expect(onSend).toHaveBeenCalledTimes(1);
  });

  it('disables actions while busy', () => {
    const onSend = jest.fn();
    renderWithTheme(<ComposeEmailModal {...baseProps} busy onSend={onSend} />);
    const sendBtn = screen.getByRole('button', { name: /Sending/i });
    expect(sendBtn).toBeDisabled();
    fireEvent.click(sendBtn);
    expect(onSend).not.toHaveBeenCalled();
  });

  it('reflects message changes via callback', () => {
    const onChangeMessage = jest.fn();
    renderWithTheme(
      <ComposeEmailModal {...baseProps} onChangeMessage={onChangeMessage} />,
    );
    fireEvent.change(screen.getByLabelText('Message'), { target: { value: 'Hello!' } });
    expect(onChangeMessage).toHaveBeenCalledWith('Hello!');
  });
});
