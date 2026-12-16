import { fireEvent, render, screen, within } from '@testing-library/react';
import { ReaderLab } from './ReaderLab';

const click = (name: RegExp) =>
  fireEvent.click(screen.getByRole('button', { name }));

test('shared inbox, progressive disclosure and classic comparison', () => {
  render(<ReaderLab />);
  expect(screen.getAllByRole('listitem')).toHaveLength(30);
  click(/12 attachments/);
  const files = () =>
    within(screen.getByRole('group', { name: 'Attached files' })).getAllByRole(
      'link',
    );
  expect(files()).toHaveLength(3);
  click(/Show 9 more/);
  expect(files()).toHaveLength(12);
  click(/Show fewer/);
  click(/^Classic$/);
  expect(files()).toHaveLength(12);
  click(/12 attachments/);
  expect(screen.queryByRole('group', { name: 'Attached files' })).toBeNull();
});

test('adaptive remembers the message scroll offset and lets other messages stay open', () => {
  render(<ReaderLab />);
  const reader = () => screen.getByRole('region', { name: /Field notes/ });
  reader().scrollTop = 240;
  fireEvent.scroll(reader());
  click(/Field notes .*winter issue/);
  click(/Lunch tomorrow/);
  click(/Field notes .*winter issue/);
  expect(reader().scrollTop).toBe(240);
  expect(screen.getAllByRole('region')).toHaveLength(2);
});

test('Escape restores inbox position and the focus control', () => {
  render(<ReaderLab initial="focus" />);
  const inbox = screen.getByRole('list');
  inbox.scrollTop = 72;
  click(/Enter focus/);
  expect(screen.getByRole('button', { name: /Exit focus/ })).toHaveFocus();
  fireEvent.keyDown(document.activeElement!, { key: 'Escape' });
  expect(screen.getByRole('button', { name: /Enter focus/ })).toHaveFocus();
  expect(inbox.scrollTop).toBe(72);
});

test('overflow cues track both boundaries and focus isolates one message', () => {
  render(<ReaderLab initial="focus" />);
  const reader = screen.getByRole('region');
  Object.defineProperties(reader, {
    scrollHeight: { value: 900 },
    clientHeight: { value: 400 },
  });
  for (const [offset, above, below] of [
    [0, false, true],
    [200, true, true],
    [500, true, false],
  ] as const) {
    reader.scrollTop = offset;
    fireEvent.scroll(reader);
    expect(reader.dataset.top).toBe(String(above));
    expect(reader.dataset.bottom).toBe(String(below));
  }
  click(/Enter focus/);
  expect(screen.getAllByRole('listitem')).toHaveLength(1);
  click(/Exit focus/);
  expect(screen.getAllByRole('listitem')).toHaveLength(30);
});

test('inspecting files returns to the previous reading position', () => {
  render(<ReaderLab />);
  const reader = screen.getByRole('region');
  reader.scrollTop = 360;
  fireEvent.scroll(reader);
  click(/12 attachments/);
  expect(reader.scrollTop).toBe(0);
  click(/12 attachments/);
  expect(reader.scrollTop).toBe(360);
});

test('actions preserve the row, dismiss with Escape and restore focus', () => {
  render(<ReaderLab />);
  const trigger = screen.getByRole('button', {
    name: 'More actions for Eli Park',
  });
  fireEvent.click(trigger);
  const menu = screen.getByRole('menu');
  expect(screen.getAllByRole('region')).toHaveLength(1);
  fireEvent.keyDown(menu, { key: 'ArrowDown' });
  expect(screen.getByRole('menuitem', { name: 'Reply' })).toHaveFocus();
  fireEvent.keyDown(menu, { key: 'Escape' });
  expect(trigger).toHaveFocus();
  expect(screen.queryByRole('menu')).toBeNull();
  fireEvent.click(trigger);
  fireEvent.click(screen.getByRole('menuitem', { name: 'Star' }));
  fireEvent.click(trigger);
  expect(
    screen.getByRole('menuitem', { name: 'Remove star' }),
  ).toBeInTheDocument();
  fireEvent.mouseDown(document.body);
  expect(screen.queryByRole('menu')).toBeNull();
});

test('actions work in focus mode without Escape leaving the reader', () => {
  render(<ReaderLab initial="focus" />);
  click(/Enter focus/);
  click(/More actions/);
  fireEvent.keyDown(screen.getByRole('menu'), { key: 'Escape' });
  expect(
    screen.getByRole('button', { name: /Exit focus/ }),
  ).toBeInTheDocument();
  click(/More actions/);
  fireEvent.click(screen.getByRole('menuitem', { name: 'Forward' }));
  expect(screen.getByRole('textbox', { name: 'Forward draft' })).toHaveFocus();
});

test('an open draft keeps keyboard focus when the action changes', () => {
  render(<ReaderLab />);
  click(/↩ Reply/);
  const row = screen
    .getByRole('region', { name: /Field notes/ })
    .closest('li')!;
  fireEvent.click(within(row).getByRole('button', { name: /More actions/ }));
  const menu = screen.getByRole('menu');
  fireEvent.keyDown(menu, { key: 'ArrowDown' });
  fireEvent.keyDown(menu, { key: 'ArrowDown' });
  fireEvent.keyDown(screen.getByRole('menuitem', { name: 'Forward' }), {
    key: 'Enter',
  });
  expect(screen.getByRole('textbox', { name: 'Forward draft' })).toHaveFocus();
});

test('trashing a message with the keyboard moves focus to Undo', () => {
  render(<ReaderLab />);
  fireEvent.click(
    screen.getByRole('button', { name: 'More actions for Eli Park' }),
  );
  const menu = screen.getByRole('menu');
  for (const name of [
    'Reply',
    'Forward',
    'Star',
    'Mark as unread',
    'Move to trash',
  ]) {
    fireEvent.keyDown(menu, { key: 'ArrowDown' });
    expect(screen.getByRole('menuitem', { name })).toHaveFocus();
  }
  fireEvent.keyDown(
    screen.getByRole('menuitem', { name: 'Move to trash' }),
    { key: 'Enter' },
  );
  expect(screen.getByRole('button', { name: 'Undo' })).toHaveFocus();
});

test('the action menu opens inward when the trigger is on the left', () => {
  const real = HTMLElement.prototype.getBoundingClientRect;
  const triggerBox = {
    width: 32,
    height: 32,
    left: 412,
    right: 444,
    top: 40,
    bottom: 72,
  } as DOMRect;
  HTMLElement.prototype.getBoundingClientRect = function () {
    if (this.getAttribute('role') === 'menu') {
      return {
        width: 206,
        height: 240,
        left: 400,
        right: 606,
        top: 0,
        bottom: 240,
      } as DOMRect;
    }
    if (this.getAttribute('aria-label')?.startsWith('More actions')) {
      return triggerBox;
    }
    if (this.firstElementChild?.getAttribute('aria-label')?.startsWith('More actions')) {
      return triggerBox;
    }
    if (this.tagName === 'OL') {
      return {
        width: 320,
        height: 640,
        left: 400,
        right: 720,
        top: 0,
        bottom: 640,
      } as DOMRect;
    }
    return real.call(this);
  };
  try {
    render(<ReaderLab initial="focus" />);
    click(/Enter focus/);
    click(/More actions/);
    const menu = screen.getByRole('menu');
    expect(menu.style.left).toBe('0px');
    expect(menu.style.right).toBe('');
  } finally {
    HTMLElement.prototype.getBoundingClientRect = real;
  }
});

test('paper dark mode uses the dark page', () => {
  const { unmount } = render(<ReaderLab scheme="paper" theme="dark" />);
  expect(screen.getByRole('main')).toHaveStyle({ '--page': '#121620' });
  unmount();
  render(<ReaderLab scheme="paper" />);
  expect(screen.getByRole('main')).toHaveStyle({ '--page': '#f6f1e7' });
});

test('pure-email keeps its page instead of the duck2 page', () => {
  render(<ReaderLab scheme="pure-email" />);
  const main = screen.getByRole('main');
  expect(screen.getByLabelText('Color scheme')).toHaveValue('pure-email');
  expect(main).toHaveStyle({ '--page': '#fbfcf9', '--accent': '#145b47' });
  expect(main).toHaveAttribute('data-scheme', 'pure-email');
});

test('the lab lists Pure Email with the other schemes', () => {
  render(<ReaderLab />);
  expect(screen.getByRole('option', { name: 'Pure Email' })).toBeInTheDocument();
});

test('bottom row opens upward, preserves the time and supports undo', () => {
  render(<ReaderLab />);
  const inbox = screen.getByRole('list');
  const trigger = screen.getByRole('button', {
    name: 'More actions for Local Post',
  });
  const last = trigger.closest('li')!;
  const time = last.querySelector('time')!;
  inbox.getBoundingClientRect = () => ({ top: 80, bottom: 710 }) as DOMRect;
  trigger.getBoundingClientRect = () => ({ top: 670, bottom: 705 }) as DOMRect;
  fireEvent.click(trigger);
  expect(screen.getByRole('menu').style.bottom).toBe('calc(100% + 4px)');
  expect(time).toBeVisible();
  fireEvent.click(screen.getByRole('menuitem', { name: 'Move to trash' }));
  click(/^Undo$/);
  expect(
    screen.getByRole('button', { name: 'More actions for Local Post' }),
  ).toBeVisible();
});
