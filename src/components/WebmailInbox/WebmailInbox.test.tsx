import { fireEvent, render, screen } from '@testing-library/react';
import { ThemeProvider } from 'styled-components';
import { lightTheme } from '../../theme/theme';
import { WebmailInbox } from './WebmailInbox';

function renderInbox(props: React.ComponentProps<typeof WebmailInbox> = {}) {
  return render(
    <ThemeProvider theme={lightTheme}>
      <WebmailInbox {...props} />
    </ThemeProvider>,
  );
}

describe('WebmailInbox', () => {
  it('shows the account chip and a sidebar extra', () => {
    renderInbox({
      accountEmail: 'prettox@aelo.email',
      sidebarExtra: <aside>Plus ad</aside>,
    });
    const chips = screen.getAllByTestId('webmail-account-email');
    expect(chips).toHaveLength(2);
    expect(chips[0]).toHaveTextContent('prettox@aelo.email');
    expect(chips[1]).toHaveTextContent('prettox@aelo.email');
    expect(screen.getByTestId('webmail-sidebar-extra')).toHaveTextContent('Plus ad');
  });

  it('renders the thin module NavRail with Mail active and Filters reachable', () => {
    const onModuleSelect = jest.fn();
    renderInbox({ onModuleSelect });

    const nav = screen.getByRole('navigation', { name: 'Main navigation' });
    expect(nav).toBeInTheDocument();
    expect(screen.getByLabelText('Mail')).toHaveAttribute('aria-current', 'page');

    const filtersBtn = screen.getByLabelText('Filters');
    fireEvent.click(filtersBtn);
    expect(onModuleSelect).toHaveBeenCalledWith('filters');
  });

  it('omits NavRail when showNavRail is false', () => {
    renderInbox({ showNavRail: false });
    expect(
      screen.queryByRole('navigation', { name: 'Main navigation' }),
    ).not.toBeInTheDocument();
  });

  it('opens pre-seeded Sieve filter modal from a message actions sheet', () => {
    renderInbox();

    const moreButtons = screen.getAllByRole('button', {
      name: /Open message actions/i,
    });
    fireEvent.click(moreButtons[0]);

    fireEvent.click(
      screen.getByRole('button', { name: 'Filter messages like this…' }),
    );
    expect(
      screen.getByRole('dialog', { name: /Create filter from message/i }),
    ).toBeInTheDocument();
    expect(screen.getByDisplayValue('maya@atelier.studio')).toBeInTheDocument();
  });
});
