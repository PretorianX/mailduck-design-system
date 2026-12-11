import { fireEvent, render, screen, within } from '@testing-library/react';
import { ThemeProvider } from 'styled-components';
import { lightTheme } from '../../theme/theme';
import { WebmailAddressBook } from './WebmailAddressBook';
import type { WebmailAddressBookProps } from './WebmailAddressBook';

function renderBook(props: WebmailAddressBookProps = {}) {
  return render(
    <ThemeProvider theme={lightTheme}>
      <WebmailAddressBook {...props} />
    </ThemeProvider>,
  );
}

const list = () => screen.getByRole('listbox', { name: 'Contacts' });
const details = () => screen.getByRole('region', { name: 'Contact details' });

describe('WebmailAddressBook', () => {
  it('shows the signed-in address and a sidebar extra when the host passes them', () => {
    renderBook({
      accountEmail: 'prettox@aelo.email',
      sidebarExtra: <aside>Plus ad</aside>,
    });
    expect(screen.getByTestId('webmail-account-email')).toHaveTextContent('prettox@aelo.email');
    expect(screen.getByTestId('webmail-sidebar-extra')).toHaveTextContent('Plus ad');
  });

  it('renders fixture contacts of the default book', () => {
    renderBook();
    expect(within(list()).getByText('Maya Chen')).toBeInTheDocument();
    expect(within(list()).queryByText('Priya Nair')).not.toBeInTheDocument();
  });

  it('shows a placeholder until a contact is selected', () => {
    renderBook();
    expect(within(details()).getByText('Select a contact')).toBeInTheDocument();
  });

  it('shows the selected contact name in the detail pane', () => {
    renderBook();
    fireEvent.click(within(list()).getByRole('option', { name: /Maya Chen/ }));
    expect(within(details()).getByRole('heading', { name: 'Maya Chen' })).toBeInTheDocument();
    expect(within(details()).getByText('maya@atelier.studio')).toBeInTheDocument();
    expect(within(list()).getByRole('option', { name: /Maya Chen/ })).toHaveAttribute(
      'aria-selected',
      'true',
    );
  });

  it('updates the detail pane when another contact is selected', () => {
    renderBook();
    fireEvent.click(within(list()).getByRole('option', { name: /Maya Chen/ }));
    fireEvent.click(within(list()).getByRole('option', { name: /Noah Patel/ }));
    expect(within(details()).getByRole('heading', { name: 'Noah Patel' })).toBeInTheDocument();
  });

  it('shows the empty state when empty is set', () => {
    renderBook({ empty: true });
    expect(screen.getByText('This address book is empty')).toBeInTheDocument();
    expect(screen.queryByRole('listbox', { name: 'Contacts' })).not.toBeInTheDocument();
    expect(screen.getByText('Select a contact')).toBeInTheDocument();
  });

  it('shows source book as secondary text in All Contacts', () => {
    renderBook({ initialBookId: 'all' });
    expect(within(list()).getByText('priya@designteam.io · Design team')).toBeInTheDocument();
    expect(within(list()).getByText('maya@atelier.studio · Personal')).toBeInTheDocument();
  });

  it('switches books from the sidebar and clears a selection that is no longer listed', () => {
    renderBook();
    fireEvent.click(within(list()).getByRole('option', { name: /Maya Chen/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Design team', hidden: true }));

    expect(within(list()).getByText('Priya Nair')).toBeInTheDocument();
    expect(within(list()).queryByText('Maya Chen')).not.toBeInTheDocument();
    expect(within(details()).getByText('Select a contact')).toBeInTheDocument();
  });

  it('shows the empty state for a book without contacts without crashing', () => {
    renderBook();
    fireEvent.click(screen.getByRole('button', { name: 'Birthdays', hidden: true }));
    expect(screen.getByText('This address book is empty')).toBeInTheDocument();
  });

  it('labels the search input and restores the full list when cleared', () => {
    renderBook();
    const search = screen.getByLabelText('Search contacts');

    fireEvent.change(search, { target: { value: 'noah' } });
    expect(within(list()).getByText('Noah Patel')).toBeInTheDocument();
    expect(within(list()).queryByText('Maya Chen')).not.toBeInTheDocument();

    fireEvent.change(search, { target: { value: '' } });
    expect(within(list()).getByText('Maya Chen')).toBeInTheDocument();
    expect(within(list()).getByText('Noah Patel')).toBeInTheDocument();
  });

  it('shows a no-match state when search finds nothing', () => {
    renderBook();
    fireEvent.change(screen.getByLabelText('Search contacts'), {
      target: { value: 'zzzz' },
    });
    expect(screen.getByText('No matching contacts')).toBeInTheDocument();
  });

  it('marks the contacts module as active in the nav rail and includes Filters', () => {
    renderBook();
    expect(screen.getByLabelText('Contacts', { selector: 'button' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    expect(screen.getByLabelText('Mail')).not.toHaveAttribute('aria-current');
    expect(screen.getByLabelText('Filters', { selector: 'button' })).toBeInTheDocument();
  });

  it('returns from the detail pane with the back control', () => {
    renderBook();
    fireEvent.click(within(list()).getByRole('option', { name: /Maya Chen/ }));
    fireEvent.click(screen.getByLabelText('Back to contacts'));
    expect(within(details()).getByText('Select a contact')).toBeInTheDocument();
  });

  it('does not show the read-only banner for a writable book', () => {
    renderBook();
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('shows the read-only banner for a non-writable book', () => {
    renderBook({ initialBookId: 'directory' });
    expect(screen.getByRole('status')).toHaveTextContent('Company directory is read-only');
    expect(within(list()).getByText('Ivan Petrov')).toBeInTheDocument();
  });

  it('shows the read-only banner for an empty subscription book', () => {
    renderBook({ initialBookId: 'birthdays' });
    expect(screen.getByRole('status')).toHaveTextContent('Birthdays is read-only');
  });

  it('offers Edit and Delete for writable books', () => {
    renderBook();
    fireEvent.click(within(list()).getByRole('option', { name: /Maya Chen/ }));
    expect(within(details()).getByRole('button', { name: 'Edit' })).toBeInTheDocument();
    expect(within(details()).getByRole('button', { name: 'Delete' })).toBeInTheDocument();
    expect(within(details()).getByRole('button', { name: 'Write message' })).toBeInTheDocument();
  });

  it('hides Edit and Delete for contacts of a read-only book', () => {
    renderBook({ initialBookId: 'directory' });
    fireEvent.click(within(list()).getByRole('option', { name: /Ivan Petrov/ }));
    expect(within(details()).queryByRole('button', { name: 'Edit' })).not.toBeInTheDocument();
    expect(within(details()).queryByRole('button', { name: 'Delete' })).not.toBeInTheDocument();
    expect(within(details()).getByRole('button', { name: 'Write message' })).toBeInTheDocument();
  });

  it('hides Edit and Delete for read-only contacts in All Contacts', () => {
    renderBook({ initialBookId: 'all' });
    fireEvent.click(within(list()).getByRole('option', { name: /Ivan Petrov/ }));
    expect(within(details()).queryByRole('button', { name: 'Edit' })).not.toBeInTheDocument();
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('supports controlled books/contacts, notes rendering, and host action callbacks', () => {
    const onEditContact = jest.fn();
    const onDeleteContact = jest.fn();
    const onComposeToContact = jest.fn();
    const onCreateBook = jest.fn();
    const customBooks = [
      { id: 'b1', name: 'VIP', kind: 'personal' as const, isDefault: true, writable: true },
    ];
    const customContacts = [
      {
        id: 'x1',
        bookId: 'b1',
        kind: 'individual' as const,
        displayName: 'Alex Rivera',
        organization: 'Acme Co',
        emails: [{ value: 'alex@acme.io', type: 'work', preferred: true }],
        notes: 'Prefers async follow-ups',
      },
    ];

    renderBook({
      books: customBooks,
      contacts: customContacts,
      initialBookId: 'b1',
      brandTitle: 'PureEmail',
      headerTrailing: <span>HostMenu</span>,
      onEditContact,
      onDeleteContact,
      onComposeToContact,
      onCreateBook,
    });

    expect(screen.getByText('PureEmail')).toBeInTheDocument();
    expect(screen.getAllByText('HostMenu').length).toBeGreaterThan(0);

    fireEvent.click(within(list()).getByRole('option', { name: /Alex Rivera/ }));
    expect(within(details()).getByText('Prefers async follow-ups')).toBeInTheDocument();

    fireEvent.click(within(details()).getByRole('button', { name: 'Write message' }));
    expect(onComposeToContact).toHaveBeenCalledWith(['alex@acme.io'], customContacts[0]);

    fireEvent.click(within(details()).getByRole('button', { name: 'Edit' }));
    expect(onEditContact).toHaveBeenCalledWith(customContacts[0]);

    fireEvent.click(within(details()).getByRole('button', { name: 'Delete' }));
    expect(onDeleteContact).toHaveBeenCalledWith(customContacts[0]);

    fireEvent.click(screen.getByRole('button', { name: 'Add address book', hidden: true }));
    expect(onCreateBook).toHaveBeenCalled();
  });
});
