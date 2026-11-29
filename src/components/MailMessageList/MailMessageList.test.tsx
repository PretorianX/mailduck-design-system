import { fireEvent, render, screen, within } from '@testing-library/react';
import { ThemeProvider } from 'styled-components';
import { lightTheme } from '../../theme/theme';
import { MailMessageList, MailMessageListItem } from './MailMessageList';

function renderWithTheme(ui: React.ReactElement) {
  return render(<ThemeProvider theme={lightTheme}>{ui}</ThemeProvider>);
}

const sampleMessages: MailMessageListItem[] = [
  {
    id: 'm1',
    sender: 'Alice',
    subject: 'Welcome',
    preview: 'Hello there',
    dateLabel: 'Mar 1',
    unread: true,
  },
  {
    id: 'm2',
    sender: 'Bob',
    subject: 'Follow up',
    preview: 'Checking in',
    dateLabel: 'Mar 2',
    starred: true,
  },
];

describe('MailMessageList', () => {
  it('renders messages as a semantic list', () => {
    renderWithTheme(<MailMessageList messages={sampleMessages} />);
    const list = screen.getByRole('list', { name: 'Messages' });
    expect(within(list).getAllByRole('listitem')).toHaveLength(2);
    expect(screen.getByText('Alice')).toBeInTheDocument();
    expect(screen.getByText('Bob')).toBeInTheDocument();
  });

  it('announces message count in a live region', () => {
    renderWithTheme(<MailMessageList messages={sampleMessages} />);
    expect(screen.getByRole('status')).toHaveTextContent('2 messages');
  });

  it('shows empty state when there are no messages', () => {
    renderWithTheme(
      <MailMessageList
        messages={[]}
        emptyTitle="Inbox zero"
        emptyDescription="Nothing to see here"
      />,
    );
    expect(screen.getByRole('heading', { name: 'Inbox zero' })).toBeInTheDocument();
    expect(screen.getByText('Nothing to see here')).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('Inbox zero');
  });

  it('shows loading state when loading with no messages', () => {
    renderWithTheme(<MailMessageList messages={[]} loading />);
    expect(screen.getByText('Loading messages…')).toBeInTheDocument();
  });

  it('expands the matching message and wires row callbacks', () => {
    const onToggleExpanded = jest.fn();
    const onToggleStar = jest.fn();
    const onOpenActions = jest.fn();
    renderWithTheme(
      <MailMessageList
        messages={sampleMessages}
        expandedMessageId="m1"
        onToggleExpanded={onToggleExpanded}
        onToggleStar={onToggleStar}
        onOpenActions={onOpenActions}
      />,
    );
    expect(screen.getByText('Message details preview')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Unstar message/i }));
    expect(onToggleStar).toHaveBeenCalledWith('m2');
    fireEvent.click(screen.getAllByRole('button', { name: /Open message actions/i })[0]);
    expect(onOpenActions).toHaveBeenCalledWith('m1');
  });

  it('renders load more when hasMore is true', () => {
    const onLoadMore = jest.fn();
    renderWithTheme(
      <MailMessageList messages={sampleMessages} hasMore onLoadMore={onLoadMore} />,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Load more' }));
    expect(onLoadMore).toHaveBeenCalledTimes(1);
  });
});
