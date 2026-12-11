import { fireEvent, render, screen } from '@testing-library/react';
import { ThemeProvider } from 'styled-components';
import { lightTheme } from '../../theme/theme';
import { ComposeEmailModal } from './ComposeEmailModal';

// jsdom has no PointerEvent, so fireEvent.pointer* would drop clientX.
function installPointerEvent() {
  if (typeof window.PointerEvent === 'function') return;
  class PointerEventPolyfill extends MouseEvent {
    pointerId: number;
    constructor(type: string, init: PointerEventInit = {}) {
      super(type, init);
      this.pointerId = init.pointerId ?? 0;
    }
  }
  Object.defineProperty(window, 'PointerEvent', {
    configurable: true,
    writable: true,
    value: PointerEventPolyfill,
  });
}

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

  it('shows the From display name', () => {
    renderWithTheme(<ComposeEmailModal {...baseProps} fromName="Ada Lovelace" />);
    expect(screen.getByText('Ada Lovelace')).toBeInTheDocument();
  });

  it('suggests an address book contact from the first letter', () => {
    const onChangeTo = jest.fn();
    renderWithTheme(
      <ComposeEmailModal
        {...baseProps}
        to="a"
        contacts={[{ id: 'ada', displayName: 'Ada Lovelace', emails: ['ada@mail.test'] }]}
        onChangeTo={onChangeTo}
      />,
    );
    fireEvent.click(screen.getByRole('option', { name: /Ada Lovelace/ }));
    expect(onChangeTo).toHaveBeenCalledWith('ada@mail.test');
  });

  it('inserts an address from the address book on Cc', () => {
    const onChangeCc = jest.fn();
    renderWithTheme(
      <ComposeEmailModal
        {...baseProps}
        showCc
        contacts={[{ id: 'ada', displayName: 'Ada Lovelace', emails: ['ada@mail.test'] }]}
        onChangeCc={onChangeCc}
      />,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Address book for CC' }));
    fireEvent.click(screen.getByRole('option', { name: /Ada Lovelace/ }));
    expect(onChangeCc).toHaveBeenCalledWith('ada@mail.test');
  });

  it('puts the signature control next to the font size control', () => {
    const onSelectSignature = jest.fn();
    renderWithTheme(
      <ComposeEmailModal
        {...baseProps}
        signatureLabel="Work"
        onSelectSignature={onSelectSignature}
      />,
    );
    const signature = screen.getByRole('button', { name: 'Signature. Current: Work' });
    const size = screen.getByRole('button', { name: 'Font size. Current: Size' });
    expect(size.compareDocumentPosition(signature)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    fireEvent.click(signature);
    expect(onSelectSignature).toHaveBeenCalledTimes(1);
  });

  it('moves the dialog from the title bar when dragging is enabled', () => {
    installPointerEvent();
    const rect = HTMLElement.prototype.getBoundingClientRect;
    jest.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (this: HTMLElement) {
      if (this.getAttribute('role') === 'dialog') {
        return {
          left: 100,
          top: 80,
          width: 400,
          height: 300,
          right: 500,
          bottom: 380,
          x: 100,
          y: 80,
          toJSON: () => ({}),
        } as DOMRect;
      }
      return rect.call(this);
    });
    Object.defineProperty(window, 'innerWidth', { configurable: true, value: 1200 });
    Object.defineProperty(window, 'innerHeight', { configurable: true, value: 800 });
    renderWithTheme(<ComposeEmailModal {...baseProps} draggable />);
    const dialog = screen.getByRole('dialog');
    const title = screen.getByText('New email');
    fireEvent.pointerDown(title, { pointerId: 1, button: 0, clientX: 120, clientY: 90 });
    fireEvent.pointerMove(title, { pointerId: 1, clientX: 170, clientY: 130 });
    expect(dialog).toHaveStyle({ transform: 'translate(50px, 40px)' });
    jest.restoreAllMocks();
  });

  it('saves a draft from the send menu', () => {
    const onSaveDraft = jest.fn();
    renderWithTheme(<ComposeEmailModal {...baseProps} onSaveDraft={onSaveDraft} />);
    fireEvent.click(screen.getByRole('button', { name: 'Show more send options' }));
    fireEvent.click(screen.getByRole('menuitem', { name: 'Save as draft' }));
    expect(onSaveDraft).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('menuitem', { name: 'Save as draft' })).not.toBeInTheDocument();
  });

  it('closes the send menu on Escape and keeps the dialog open', () => {
    const onCancel = jest.fn();
    renderWithTheme(<ComposeEmailModal {...baseProps} onCancel={onCancel} onSaveDraft={() => undefined} />);
    fireEvent.click(screen.getByRole('button', { name: 'Show more send options' }));
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onCancel).not.toHaveBeenCalled();
    expect(screen.queryByRole('menu', { name: 'Send options' })).not.toBeInTheDocument();
    expect(screen.getByRole('dialog', { name: 'Compose email' })).toBeInTheDocument();
  });

  it('closes the send menu on a click outside it', () => {
    const onCancel = jest.fn();
    renderWithTheme(<ComposeEmailModal {...baseProps} onCancel={onCancel} onSaveDraft={() => undefined} />);
    fireEvent.click(screen.getByRole('button', { name: 'Show more send options' }));
    fireEvent.pointerDown(screen.getByLabelText('Subject'));
    expect(onCancel).not.toHaveBeenCalled();
    expect(screen.queryByRole('menu', { name: 'Send options' })).not.toBeInTheDocument();
  });

  it('hides the address book when the user types a suggestion', () => {
    renderWithTheme(
      <ComposeEmailModal
        {...baseProps}
        to="a"
        contacts={[{ id: 'ada', displayName: 'Ada Lovelace', emails: ['ada@mail.test'] }]}
        onChangeTo={() => undefined}
      />,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Address book for To' }));
    expect(screen.getByRole('listbox', { name: 'Address book for To' })).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText('To'), { target: { value: 'ad' } });
    expect(screen.queryByRole('listbox', { name: 'Address book for To' })).not.toBeInTheDocument();
    expect(screen.getByRole('listbox', { name: 'To suggestions' })).toBeInTheDocument();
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
