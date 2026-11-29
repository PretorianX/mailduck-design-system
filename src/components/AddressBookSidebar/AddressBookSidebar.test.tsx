import { fireEvent, render, screen, within } from '@testing-library/react';
import { ThemeProvider } from 'styled-components';
import { lightTheme } from '../../theme/theme';
import { AddressBookSidebar } from './AddressBookSidebar';
import type { AddressBookSidebarItem, AddressBookSidebarProps } from './AddressBookSidebar';

const BOOKS: AddressBookSidebarItem[] = [
  { id: 'personal', name: 'Personal', kind: 'personal', isDefault: true },
  { id: 'team', name: 'Design team', kind: 'shared' },
  { id: 'birthdays', name: 'Birthdays', kind: 'subscription' },
  { id: 'company', name: 'Company directory', kind: 'global' },
];

function setup(overrides: Partial<AddressBookSidebarProps> = {}) {
  const props: AddressBookSidebarProps = {
    books: BOOKS,
    activeBookId: 'personal',
    onSelectBook: jest.fn(),
    onCreateContact: jest.fn(),
    onCreateBook: jest.fn(),
    ...overrides,
  };
  render(
    <ThemeProvider theme={lightTheme}>
      <AddressBookSidebar {...props} />
    </ThemeProvider>,
  );
  return props;
}

describe('AddressBookSidebar', () => {
  it('lists every book grouped by kind', () => {
    setup();
    expect(
      within(screen.getByRole('group', { name: 'Personal' })).getByRole('button', {
        name: /Personal/,
      }),
    ).toBeInTheDocument();
    expect(
      within(screen.getByRole('group', { name: 'Shared' })).getByRole('button', {
        name: 'Design team',
      }),
    ).toBeInTheDocument();
    expect(
      within(screen.getByRole('group', { name: 'Subscriptions' })).getByRole('button', {
        name: 'Birthdays',
      }),
    ).toBeInTheDocument();
    expect(
      within(screen.getByRole('group', { name: 'Global' })).getByRole('button', {
        name: 'Company directory',
      }),
    ).toBeInTheDocument();
  });

  it('shows the All Contacts row by default and selects the synthetic "all" id', () => {
    const props = setup();
    fireEvent.click(screen.getByRole('button', { name: 'All Contacts' }));
    expect(props.onSelectBook).toHaveBeenCalledWith('all');
  });

  it('omits the All Contacts row when includeAllContacts is false', () => {
    setup({ includeAllContacts: false });
    expect(screen.queryByRole('button', { name: 'All Contacts' })).not.toBeInTheDocument();
  });

  it('calls onSelectBook with the book id', () => {
    const props = setup();
    fireEvent.click(screen.getByRole('button', { name: 'Design team' }));
    expect(props.onSelectBook).toHaveBeenCalledWith('team');
  });

  it('marks only the active book with aria-current', () => {
    setup({ activeBookId: 'team' });
    expect(screen.getByRole('button', { name: 'Design team' })).toHaveAttribute(
      'aria-current',
      'true',
    );
    expect(screen.getByRole('button', { name: 'All Contacts' })).not.toHaveAttribute(
      'aria-current',
    );
  });

  it('marks All Contacts as current when it is active', () => {
    setup({ activeBookId: 'all' });
    expect(screen.getByRole('button', { name: 'All Contacts' })).toHaveAttribute(
      'aria-current',
      'true',
    );
  });

  it('calls onCreateContact when Create contact is clicked', () => {
    const props = setup();
    fireEvent.click(screen.getByRole('button', { name: 'Create contact' }));
    expect(props.onCreateContact).toHaveBeenCalledTimes(1);
  });

  it('calls onCreateBook when Add address book is clicked', () => {
    const props = setup();
    fireEvent.click(screen.getByRole('button', { name: 'Add address book' }));
    expect(props.onCreateBook).toHaveBeenCalledTimes(1);
  });

  it('omits optional actions when callbacks are not provided', () => {
    setup({ onCreateContact: undefined, onCreateBook: undefined });
    expect(screen.queryByRole('button', { name: 'Create contact' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Add address book' })).not.toBeInTheDocument();
  });
});
