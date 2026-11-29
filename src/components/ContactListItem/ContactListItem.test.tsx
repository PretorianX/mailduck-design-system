import { fireEvent, render, screen } from '@testing-library/react';
import { ThemeProvider } from 'styled-components';
import { lightTheme } from '../../theme/theme';
import { ContactListItem } from './ContactListItem';
import type { ContactListItemProps } from './ContactListItem';

function setup(overrides: Partial<ContactListItemProps> = {}) {
  const props: ContactListItemProps = {
    id: 'c1',
    displayName: 'Maya Chen',
    secondary: 'maya@atelier.studio',
    onSelect: jest.fn(),
    ...overrides,
  };
  render(
    <ThemeProvider theme={lightTheme}>
      <ContactListItem {...props} />
    </ThemeProvider>,
  );
  return props;
}

describe('ContactListItem', () => {
  it('renders the display name and secondary text', () => {
    setup();
    expect(screen.getByText('Maya Chen')).toBeInTheDocument();
    expect(screen.getByText('maya@atelier.studio')).toBeInTheDocument();
  });

  it('calls onSelect with the contact id when clicked', () => {
    const props = setup();
    fireEvent.click(screen.getByRole('option', { name: /Maya Chen/ }));
    expect(props.onSelect).toHaveBeenCalledWith('c1');
  });

  it('exposes the selected state through aria-selected', () => {
    setup({ selected: true });
    expect(screen.getByRole('option', { name: /Maya Chen/ })).toHaveAttribute(
      'aria-selected',
      'true',
    );
  });

  it('is not selected by default', () => {
    setup();
    expect(screen.getByRole('option', { name: /Maya Chen/ })).toHaveAttribute(
      'aria-selected',
      'false',
    );
  });

  it('labels distribution lists with a group marker instead of an initial avatar', () => {
    setup({ isGroup: true, displayName: 'Family', secondary: '4 members' });
    expect(screen.getByRole('option', { name: /Family/ })).toBeInTheDocument();
    expect(screen.getByLabelText('Distribution list')).toBeInTheDocument();
    expect(screen.queryByRole('img', { name: 'Family' })).not.toBeInTheDocument();
  });
});
