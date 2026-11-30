import { fireEvent, render, screen } from '@testing-library/react';
import { ThemeProvider } from 'styled-components';
import { lightTheme } from '../../theme/theme';
import { CalendarIcon, ContactsIcon, MailIcon } from '../Icons';
import { ModuleBottomNav } from './ModuleBottomNav';
import type { ModuleBottomNavProps } from './ModuleBottomNav';

function renderNav(props: Partial<ModuleBottomNavProps> = {}) {
  return render(
    <ThemeProvider theme={lightTheme}>
      <ModuleBottomNav
        items={[
          { id: 'mail', label: 'Mail', icon: <MailIcon size={20} /> },
          { id: 'calendar', label: 'Calendar', icon: <CalendarIcon size={20} /> },
          { id: 'contacts', label: 'Contacts', icon: <ContactsIcon size={20} /> },
        ]}
        activeId="calendar"
        onSelect={() => undefined}
        {...props}
      />
    </ThemeProvider>,
  );
}

describe('ModuleBottomNav', () => {
  it('marks the active module and calls onSelect', () => {
    const onSelect = jest.fn();
    renderNav({ onSelect });

    expect(screen.getByRole('button', { name: 'Calendar' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    fireEvent.click(screen.getByRole('button', { name: 'Mail' }));
    expect(onSelect).toHaveBeenCalledWith('mail');
  });
});
