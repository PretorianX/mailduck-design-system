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
