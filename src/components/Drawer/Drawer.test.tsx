import { render, screen, fireEvent } from '@testing-library/react';
import { ThemeProvider } from 'styled-components';
import { lightTheme } from '../../theme/theme';
import { Drawer } from './Drawer';

function renderWithTheme(ui: React.ReactElement) {
  return render(<ThemeProvider theme={lightTheme}>{ui}</ThemeProvider>);
}

describe('Drawer', () => {
  it('does not render when closed', () => {
    renderWithTheme(
      <Drawer open={false} onClose={jest.fn()} title="Details">
        Body
      </Drawer>,
    );
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('renders an accessible dialog with title and subtitle', () => {
    renderWithTheme(
      <Drawer open onClose={jest.fn()} title="User" subtitle="Mailbox settings">
        Body
      </Drawer>,
    );
    const dialog = screen.getByRole('dialog', { name: 'User' });
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(screen.getByText('Mailbox settings')).toBeInTheDocument();
    expect(screen.getByText('Body')).toBeInTheDocument();
  });

  it('closes on Escape, backdrop click and the close button', () => {
    const onClose = jest.fn();
    renderWithTheme(
      <Drawer open onClose={onClose} title="Details">
        Body
      </Drawer>,
    );
    fireEvent.keyDown(document, { key: 'Escape' });
    fireEvent.click(screen.getByTestId('drawer-backdrop'));
    fireEvent.click(screen.getByRole('button', { name: 'Close' }));
    expect(onClose).toHaveBeenCalledTimes(3);
  });

  it('does not close when the panel is clicked', () => {
    const onClose = jest.fn();
    renderWithTheme(
      <Drawer open onClose={onClose} title="Details">
        Body
      </Drawer>,
    );
    fireEvent.click(screen.getByRole('dialog'));
    expect(onClose).not.toHaveBeenCalled();
  });

  it('moves focus into the drawer and restores it on close', () => {
    const trigger = document.createElement('button');
    trigger.textContent = 'Open';
    document.body.appendChild(trigger);
    trigger.focus();

    const { rerender } = renderWithTheme(
      <Drawer open onClose={jest.fn()} title="Details">
        <button type="button">Inside</button>
      </Drawer>,
    );
    expect(screen.getByRole('dialog', { name: 'Details' })).toHaveFocus();

    rerender(
      <ThemeProvider theme={lightTheme}>
        <Drawer open={false} onClose={jest.fn()} title="Details">
          <button type="button">Inside</button>
        </Drawer>
      </ThemeProvider>,
    );
    expect(trigger).toHaveFocus();
    trigger.remove();
  });

  it('renders header actions', () => {
    renderWithTheme(
      <Drawer
        open
        onClose={jest.fn()}
        title="Details"
        headerActions={<button type="button">Edit</button>}
      >
        Body
      </Drawer>,
    );
    expect(screen.getByRole('button', { name: 'Edit' })).toBeInTheDocument();
  });

  it('wraps Tab and Shift+Tab inside the drawer', () => {
    renderWithTheme(
      <Drawer open onClose={jest.fn()} title="Details">
        <button type="button">First</button>
        <button type="button">Last</button>
      </Drawer>,
    );
    const close = screen.getByRole('button', { name: 'Close' });
    const first = screen.getByRole('button', { name: 'First' });
    const last = screen.getByRole('button', { name: 'Last' });

    last.focus();
    fireEvent.keyDown(document, { key: 'Tab' });
    expect(close).toHaveFocus();

    close.focus();
    fireEvent.keyDown(document, { key: 'Tab', shiftKey: true });
    expect(last).toHaveFocus();
    expect(first).toBeInTheDocument();
  });

  it('keeps focus when the parent recreates onClose', () => {
    const { rerender } = renderWithTheme(
      <Drawer open onClose={() => undefined} title="Details">
        <button type="button">Inside</button>
      </Drawer>,
    );
    const inside = screen.getByRole('button', { name: 'Inside' });
    inside.focus();
    expect(inside).toHaveFocus();

    rerender(
      <ThemeProvider theme={lightTheme}>
        <Drawer open onClose={() => undefined} title="Details">
          <button type="button">Inside</button>
        </Drawer>
      </ThemeProvider>,
    );
    expect(screen.getByRole('button', { name: 'Inside' })).toHaveFocus();
  });

  it('locks body scroll while open and restores it on close', () => {
    document.body.style.overflow = 'auto';
    const { rerender } = renderWithTheme(
      <Drawer open onClose={jest.fn()} title="Details">
        Body
      </Drawer>,
    );
    expect(document.body.style.overflow).toBe('hidden');

    rerender(
      <ThemeProvider theme={lightTheme}>
        <Drawer open={false} onClose={jest.fn()} title="Details">
          Body
        </Drawer>
      </ThemeProvider>,
    );
    expect(document.body.style.overflow).toBe('auto');
    document.body.style.overflow = '';
  });

  it('restores body scroll and trigger focus on unmount', () => {
    document.body.style.overflow = 'scroll';
    const trigger = document.createElement('button');
    trigger.textContent = 'Open';
    document.body.appendChild(trigger);
    trigger.focus();

    const { unmount } = renderWithTheme(
      <Drawer open onClose={jest.fn()} title="Details">
        Body
      </Drawer>,
    );
    expect(document.body.style.overflow).toBe('hidden');
    unmount();
    expect(document.body.style.overflow).toBe('scroll');
    expect(trigger).toHaveFocus();
    trigger.remove();
    document.body.style.overflow = '';
  });
});
