import { fireEvent, render, screen, within } from '@testing-library/react';
import { ThemeProvider } from 'styled-components';
import { getTheme } from '../../theme/getTheme';
import { lightTheme } from '../../theme/theme';
import { CalendarSidebar } from './CalendarSidebar';
import type { CalendarSidebarItem, CalendarSidebarProps } from './CalendarSidebar';

const CALENDARS: CalendarSidebarItem[] = [
  { id: 'home', name: 'Home', color: '#DC7A2A', kind: 'personal', writable: true },
  { id: 'work', name: 'Work', color: '#2662A6', kind: 'personal', writable: true, hidden: true },
  { id: 'team', name: 'Team', color: '#1A7A41', kind: 'shared', writable: true },
  { id: 'holidays', name: 'Holidays', color: '#6E8F8A', kind: 'subscription' },
];

function setup(overrides: Partial<CalendarSidebarProps> = {}) {
  const props: CalendarSidebarProps = {
    calendars: CALENDARS,
    onToggleCalendar: jest.fn(),
    onCreateEvent: jest.fn(),
    onCreateCalendar: jest.fn(),
    ...overrides,
  };
  render(
    <ThemeProvider theme={lightTheme}>
      <CalendarSidebar {...props} />
    </ThemeProvider>,
  );
  return props;
}

describe('CalendarSidebar', () => {
  it('groups personal and subscription calendars under separate headings', () => {
    setup();
    const personal = screen.getByRole('group', { name: 'Personal' });
    const subscriptions = screen.getByRole('group', { name: 'Subscriptions' });
    expect(within(personal).getByLabelText('Home')).toBeInTheDocument();
    expect(within(personal).getByLabelText('Work')).toBeInTheDocument();
    expect(within(subscriptions).getByLabelText('Holidays')).toBeInTheDocument();
    expect(within(personal).queryByLabelText('Holidays')).not.toBeInTheDocument();
  });

  it('lists shared calendars in their own group', () => {
    setup();
    const shared = screen.getByRole('group', { name: 'Shared' });
    expect(within(shared).getByLabelText('Team')).toBeInTheDocument();
  });

  it('reflects hidden state through the visibility checkbox', () => {
    setup();
    expect(screen.getByRole('checkbox', { name: 'Home' })).toBeChecked();
    expect(screen.getByRole('checkbox', { name: 'Work' })).not.toBeChecked();
  });

  it('calls onToggleCalendar with the calendar id', () => {
    const props = setup();
    fireEvent.click(screen.getByRole('checkbox', { name: 'Work' }));
    expect(props.onToggleCalendar).toHaveBeenCalledWith('work');
  });

  it('calls onCreateEvent when Create event is clicked', () => {
    const props = setup();
    fireEvent.click(screen.getByRole('button', { name: 'Create event' }));
    expect(props.onCreateEvent).toHaveBeenCalledTimes(1);
  });

  it('calls onCreateCalendar when Add calendar is clicked', () => {
    const props = setup();
    fireEvent.click(screen.getByRole('button', { name: 'Add calendar' }));
    expect(props.onCreateCalendar).toHaveBeenCalledTimes(1);
  });

  it('omits empty groups and optional actions', () => {
    setup({
      calendars: [CALENDARS[0]],
      onCreateEvent: undefined,
      onCreateCalendar: undefined,
    });
    expect(screen.queryByRole('group', { name: 'Shared' })).not.toBeInTheDocument();
    expect(screen.queryByRole('group', { name: 'Subscriptions' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Create event' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Add calendar' })).not.toBeInTheDocument();
  });

  it('uses surfaceHover for row hover in duck dark theme', () => {
    const duckDark = getTheme('duck', 'dark');
    render(
      <ThemeProvider theme={duckDark}>
        <CalendarSidebar calendars={CALENDARS} onToggleCalendar={jest.fn()} />
      </ThemeProvider>,
    );
    const row = screen.getByLabelText('Home').closest('label')?.parentElement;
    expect(row).toHaveStyleRule('background', duckDark.colors.surfaceHover, { modifier: ':hover' });
    expect(row).not.toHaveStyleRule('background', duckDark.colors.gray[100], { modifier: ':hover' });
  });
});
