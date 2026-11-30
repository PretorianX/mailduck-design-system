import { fireEvent, render, screen } from '@testing-library/react';
import { ThemeProvider } from 'styled-components';
import { lightTheme } from '../../theme/theme';
import { ContactDetails } from './ContactDetails';
import type { ContactDetailsProps } from './ContactDetails';

const BASE: ContactDetailsProps = {
  displayName: 'Maya Chen',
  organization: 'Atelier Studio',
  bookName: 'Personal',
  emails: [
    { value: 'maya@atelier.studio', type: 'Work', preferred: true },
    { value: 'maya@home.example', type: 'Home' },
  ],
  phones: [{ value: '+1 415 555 0134', type: 'Mobile' }],
};

function renderDetails(props: Partial<ContactDetailsProps> = {}) {
  return render(
    <ThemeProvider theme={lightTheme}>
      <ContactDetails {...BASE} {...props} />
    </ThemeProvider>,
  );
}

describe('ContactDetails', () => {
  it('renders name, organization, book, emails and phones', () => {
    renderDetails();
    expect(screen.getByRole('heading', { name: 'Maya Chen', level: 2 })).toBeInTheDocument();
    expect(screen.getByText('Atelier Studio')).toBeInTheDocument();
    expect(screen.getByText('Personal')).toBeInTheDocument();
    expect(screen.getByText('maya@atelier.studio')).toBeInTheDocument();
    expect(screen.getByText('+1 415 555 0134')).toBeInTheDocument();
    expect(screen.getByText('Preferred')).toBeInTheDocument();
  });

  it('shows a member count for distribution lists', () => {
    renderDetails({ kind: 'group', organization: undefined, memberCount: 4, emails: [] });
    expect(screen.getByText('Distribution list · 4 members')).toBeInTheDocument();
    expect(screen.queryByText('Email')).not.toBeInTheDocument();
  });

  it('renders no action buttons without callbacks', () => {
    renderDetails();
    expect(screen.queryByRole('button', { name: 'Edit' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Delete' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Write message' })).not.toBeInTheDocument();
    expect(screen.queryByLabelText('Back to contacts')).not.toBeInTheDocument();
  });

  it('calls Edit, Delete and Back callbacks', () => {
    const onEdit = jest.fn();
    const onDelete = jest.fn();
    const onBack = jest.fn();
    renderDetails({ onEdit, onDelete, onBack });
    fireEvent.click(screen.getByRole('button', { name: 'Edit' }));
    fireEvent.click(screen.getByRole('button', { name: 'Delete' }));
    fireEvent.click(screen.getByLabelText('Back to contacts'));
    expect(onEdit).toHaveBeenCalledTimes(1);
    expect(onDelete).toHaveBeenCalledTimes(1);
    expect(onBack).toHaveBeenCalledTimes(1);
  });

  it('composes to the preferred email', () => {
    const onCompose = jest.fn();
    renderDetails({ onCompose });
    fireEvent.click(screen.getByRole('button', { name: 'Write message' }));
    expect(onCompose).toHaveBeenCalledWith(['maya@atelier.studio']);
  });

  it('hides Write message when the contact has no email', () => {
    renderDetails({ onCompose: jest.fn(), emails: [] });
    expect(screen.queryByRole('button', { name: 'Write message' })).not.toBeInTheDocument();
  });
});
