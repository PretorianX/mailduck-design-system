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

  it('renders extra actions with their label and toggle state', () => {
    const onToggle = jest.fn();
    renderNav({
      ariaLabel: 'Sections',
      actions: [
        { id: 'theme', label: 'Dark theme', icon: <span>☾</span>, onSelect: onToggle, pressed: true },
      ],
    });

    expect(screen.getByRole('navigation', { name: 'Sections' })).toBeInTheDocument();
    const toggle = screen.getByRole('button', { name: 'Dark theme' });
    expect(toggle).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(toggle);
    expect(onToggle).toHaveBeenCalledTimes(1);
  });
});
