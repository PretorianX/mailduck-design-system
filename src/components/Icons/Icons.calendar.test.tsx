import { render } from '@testing-library/react';
import { CalendarIcon, ContactsIcon, iconRegistry } from './Icons';

describe('Calendar and contacts icons', () => {
  it('renders CalendarIcon as an svg', () => {
    const { container } = render(<CalendarIcon />);
    expect(container.querySelector('svg')).toBeInTheDocument();
  });

  it('renders ContactsIcon as an svg', () => {
    const { container } = render(<ContactsIcon />);
    expect(container.querySelector('svg')).toBeInTheDocument();
  });

  it('exposes both icons through iconRegistry', () => {
    expect(iconRegistry.Calendar).toBe(CalendarIcon);
    expect(iconRegistry.Contacts).toBe(ContactsIcon);
  });
});
