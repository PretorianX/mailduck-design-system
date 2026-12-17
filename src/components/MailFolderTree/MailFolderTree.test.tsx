import { fireEvent, render, screen } from '@testing-library/react';
import { ThemeProvider } from 'styled-components';
import { lightTheme } from '../../theme/theme';
import { MailFolderTree } from './MailFolderTree';

function renderWithTheme(ui: React.ReactElement) {
  return render(<ThemeProvider theme={lightTheme}>{ui}</ThemeProvider>);
}

describe('MailFolderTree', () => {
  const items = [
    { id: 'inbox', name: 'Inbox', unread: 5, active: true, hasChildren: true, expanded: true },
    { id: 'sent', name: 'Sent' },
  ];

  it('renders folder names and unread counters', () => {
    renderWithTheme(<MailFolderTree items={items} />);
    expect(screen.getByText('Inbox')).toBeInTheDocument();
    expect(screen.getByText('5')).toBeInTheDocument();
  });

  it('calls onSelect when folder is clicked', () => {
    const onSelect = jest.fn();
    renderWithTheme(<MailFolderTree items={items} onSelect={onSelect} />);
    fireEvent.click(screen.getByLabelText('Inbox'));
    expect(onSelect).toHaveBeenCalledWith('inbox');
  });
});

describe('folder actions', () => {
  const items = [{ id: 'work', name: 'Work' }];
  const action = jest.fn();
  const mobile = jest.fn();
  const tree = (
    <MailFolderTree
      items={items}
      onMoreActions={mobile}
      desktopActions={(folder) => [{ label: 'Rename', onSelect: () => action(folder.id) }]}
    />
  );

  it('uses the existing callback on mobile', () => {
    renderWithTheme(tree);
    fireEvent.click(screen.getByLabelText('More actions for Work'));
    expect(mobile).toHaveBeenCalledWith('work');
    expect(screen.queryByRole('menu')).toBeNull();
  });

  it('opens the desktop menu at the trigger and restores focus', () => {
    const original = window.matchMedia;
    window.matchMedia = (query) => ({ ...original(query), matches: true });
    try {
      renderWithTheme(tree);
      const trigger = screen.getByLabelText('More actions for Work');
      fireEvent.click(trigger);
      fireEvent.keyDown(screen.getByRole('menu'), { key: 'Escape' });
      expect(trigger).toHaveFocus();
      fireEvent.click(trigger);
      fireEvent.click(screen.getByRole('menuitem', { name: 'Rename' }));
      expect(action).toHaveBeenCalledWith('work');
      expect(screen.queryByRole('menu')).toBeNull();
    } finally {
      window.matchMedia = original;
    }
  });
});

it('keeps the action anchor separate from desktop tree selection', () => {
  const select = jest.fn();
  const trigger = jest.fn();
  renderWithTheme(
    <MailFolderTree
      items={[{ id: 'a', name: 'Work', active: true, depth: 1 }]}
      treeLabel="Folders"
      onSelect={select}
      onActionTrigger={trigger}
    />,
  );
  const row = screen.getByRole('treeitem');
  expect(row).toHaveAttribute('aria-level', '2');
  const button = screen.getByLabelText('More actions for Work');
  fireEvent.click(button);
  expect(trigger).toHaveBeenCalledWith('a', button);
  expect(select).not.toHaveBeenCalled();
  fireEvent.keyDown(row, { key: 'Enter' });
  expect(select).toHaveBeenCalledWith('a');
});
