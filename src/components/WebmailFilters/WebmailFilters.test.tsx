import { fireEvent, render, screen } from '@testing-library/react';
import { ThemeProvider } from 'styled-components';
import { lightTheme } from '../../theme/theme';
import { WebmailFilters } from './WebmailFilters';

function renderWithTheme(ui: React.ReactElement) {
  return render(<ThemeProvider theme={lightTheme}>{ui}</ThemeProvider>);
}

describe('WebmailFilters', () => {
  it('shows the signed-in address and a sidebar extra when the host passes them', () => {
    renderWithTheme(
      <WebmailFilters
        accountEmail="prettox@aelo.email"
        sidebarExtra={<aside>Plus ad</aside>}
      />,
    );
    expect(screen.getByTestId('webmail-account-email')).toHaveTextContent('prettox@aelo.email');
    expect(screen.getByTestId('webmail-sidebar-extra')).toHaveTextContent('Plus ad');
  });

  it('renders filter rules list, pipeline bar, and filters by search query', () => {
    renderWithTheme(<WebmailFilters />);

    expect(
      screen.getByRole('navigation', { name: 'Mail delivery pipeline' }),
    ).toBeInTheDocument();
    expect(
      screen.getByText('Stripe & cloud provider invoices'),
    ).toBeInTheDocument();

    const searchInput = screen.getByLabelText('Search filter rules');
    fireEvent.change(searchInput, { target: { value: 'dmarc' } });

    expect(screen.getByText('DMARC forensic subaddress router')).toBeInTheDocument();
    expect(
      screen.queryByText('Stripe & cloud provider invoices'),
    ).not.toBeInTheDocument();
  });

  it('opens create-filter modal from empty state and adds the new rule immediately', () => {
    renderWithTheme(<WebmailFilters empty />);

    expect(screen.getByText('No filter rules yet')).toBeInTheDocument();
    fireEvent.click(
      screen.getByRole('button', { name: /Create your first filter/i }),
    );

    expect(
      screen.getByRole('dialog', { name: /Create filter/i }),
    ).toBeInTheDocument();

    fireEvent.change(screen.getByPlaceholderText(/Stripe invoices to Billing/i), {
      target: { value: 'GitHub notifications' },
    });
    fireEvent.change(screen.getByLabelText('Condition 1 value'), {
      target: { value: 'notifications@github.com' },
    });
    fireEvent.change(screen.getByLabelText('Action 1 destination folder'), {
      target: { value: 'Engineering' },
    });

    fireEvent.click(screen.getByRole('button', { name: /Create filter/i }));

    expect(screen.getByText('GitHub notifications')).toBeInTheDocument();
  });

  it('navigates between Filters, Auto-reply, Forwarding, and Sieve script sections', () => {
    renderWithTheme(<WebmailFilters />);

    fireEvent.click(screen.getAllByRole('button', { name: /Auto-reply/i })[0]);
    expect(
      screen.getByRole('heading', { name: /Auto-reply \(Vacation\)/i }),
    ).toBeInTheDocument();

    fireEvent.click(screen.getAllByRole('button', { name: /Forwarding/i })[0]);
    expect(
      screen.getByRole('heading', { name: /Mail forwarding/i }),
    ).toBeInTheDocument();

    fireEvent.click(screen.getAllByRole('button', { name: /Compiled Sieve/i })[0]);
    expect(
      screen.getByRole('heading', { name: /Compiled Sieve script/i }),
    ).toBeInTheDocument();
  });

  it('renders administrator-disabled banner when disabledByAdmin is true', () => {
    renderWithTheme(<WebmailFilters disabledByAdmin />);
    expect(screen.getByRole('alert')).toHaveTextContent(
      /disabled by your domain administrator/i,
    );
  });

  it('omits NavRail when showNavRail is false for app-shell embedding', () => {
    renderWithTheme(<WebmailFilters showNavRail={false} />);
    expect(
      screen.queryByRole('navigation', { name: 'Main navigation' }),
    ).not.toBeInTheDocument();
  });

  it('on compact mobile viewports renders bottom ModuleBottomNav and 1-tap section tabs', () => {
    const matchMedia = window.matchMedia as jest.Mock;
    const prevImpl = matchMedia.getMockImplementation();
    matchMedia.mockImplementation((query: string) => ({
      matches: query.includes('max-width'),
      media: query,
      onchange: null,
      addListener: jest.fn(),
      removeListener: jest.fn(),
      addEventListener: jest.fn(),
      removeEventListener: jest.fn(),
      dispatchEvent: jest.fn(),
    }));

    try {
      const onModuleSelect = jest.fn();
      renderWithTheme(<WebmailFilters onModuleSelect={onModuleSelect} />);

      const bottomModules = screen.getByRole('navigation', { name: 'Modules' });
      expect(bottomModules).toBeInTheDocument();

      const sectionTabs = screen.getByRole('navigation', {
        name: 'Sieve sections',
      });
      expect(sectionTabs).toBeInTheDocument();

      fireEvent.click(
        screen.getByRole('button', {
          name: /Switch section\. Current: Filter rules/i,
        }),
      );
      expect(
        screen.getByRole('dialog', { name: 'Mail automation' }),
      ).toBeInTheDocument();
    } finally {
      if (prevImpl) {
        matchMedia.mockImplementation(prevImpl);
      } else {
        matchMedia.mockImplementation((query: string) => ({
          matches: false,
          media: query,
          onchange: null,
          addListener: jest.fn(),
          removeListener: jest.fn(),
          addEventListener: jest.fn(),
          removeEventListener: jest.fn(),
          dispatchEvent: jest.fn(),
        }));
      }
    }
  });

  it('supports controlled app-host props (brandTitle, headerTrailing, onFiltersChange)', () => {
    const onFiltersChange = jest.fn();
    renderWithTheme(
      <WebmailFilters
        brandTitle="PureEmail"
        headerTrailing={<button type="button">Host Profile</button>}
        onFiltersChange={onFiltersChange}
      />,
    );

    expect(screen.getByText('PureEmail')).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Host Profile', hidden: true }),
    ).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('switch', {
        name: /Enable filter Stripe & cloud provider invoices/i,
      }),
    );
    expect(onFiltersChange).toHaveBeenCalledTimes(1);
  });
});
