import { render, screen, fireEvent } from '@testing-library/react';
import { ThemeProvider } from 'styled-components';
import { contrastRatio, WCAG_AA_NORMAL } from '../../theme/contrast';
import { darkTheme, lightTheme } from '../../theme/theme';
import { getTheme } from '../../theme/getTheme';
import { NavRail } from './NavRail';

function renderWithTheme(
  ui: React.ReactElement,
  theme: typeof lightTheme | typeof darkTheme = lightTheme,
) {
  return render(<ThemeProvider theme={theme}>{ui}</ThemeProvider>);
}

const mockItems = [
  { id: 'inbox', icon: <span data-testid="icon-inbox">📥</span>, label: 'Inbox' },
  { id: 'sent', icon: <span data-testid="icon-sent">📤</span>, label: 'Sent' },
  { id: 'drafts', icon: <span data-testid="icon-drafts">📝</span>, label: 'Drafts' },
];

describe('NavRail', () => {
  it('renders all items as buttons', () => {
    const onSelect = jest.fn();
    renderWithTheme(
      <NavRail items={mockItems} onSelect={onSelect} />,
    );

    expect(screen.getByRole('button', { name: 'Inbox' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Sent' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Drafts' })).toBeInTheDocument();
  });

  it('active item has aria-current="page"', () => {
    const onSelect = jest.fn();
    renderWithTheme(
      <NavRail items={mockItems} activeId="sent" onSelect={onSelect} />,
    );

    expect(screen.getByRole('button', { name: 'Sent' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    expect(screen.getByRole('button', { name: 'Inbox' })).not.toHaveAttribute(
      'aria-current',
    );
  });

  it('calls onSelect when clicked', () => {
    const onSelect = jest.fn();
    renderWithTheme(
      <NavRail items={mockItems} onSelect={onSelect} />,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Drafts' }));
    expect(onSelect).toHaveBeenCalledWith('drafts');

    fireEvent.click(screen.getByRole('button', { name: 'Inbox' }));
    expect(onSelect).toHaveBeenCalledWith('inbox');
  });

  it('renders logo when provided', () => {
    const onSelect = jest.fn();
    const logo = <span data-testid="logo">Logo</span>;
    renderWithTheme(
      <NavRail items={mockItems} onSelect={onSelect} logo={logo} />,
    );

    expect(screen.getByTestId('logo')).toBeInTheDocument();
  });

  it('is compact by default: icon-only buttons named by aria-label', () => {
    renderWithTheme(<NavRail items={mockItems} onSelect={jest.fn()} />);

    expect(screen.getByRole('navigation')).toHaveAttribute('data-variant', 'compact');
    expect(screen.getByRole('button', { name: 'Inbox' })).toHaveAttribute('aria-label', 'Inbox');
    expect(screen.queryByText('Inbox')).not.toBeInTheDocument();
  });

  it('shows the label under each icon in the labeled variant', () => {
    const onSelect = jest.fn();
    renderWithTheme(
      <NavRail items={mockItems} activeId="sent" onSelect={onSelect} variant="labeled" />,
    );

    expect(screen.getByRole('navigation')).toHaveAttribute('data-variant', 'labeled');
    expect(screen.getByText('Inbox')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Sent' })).toHaveAttribute('aria-current', 'page');
    fireEvent.click(screen.getByRole('button', { name: 'Drafts' }));
    expect(onSelect).toHaveBeenCalledWith('drafts');
  });

  it('takes the variant from the scheme and lets the prop override it', () => {
    const { unmount } = render(
      <ThemeProvider theme={getTheme('pure-email', 'light')}>
        <NavRail items={mockItems} onSelect={jest.fn()} />
      </ThemeProvider>,
    );
    expect(screen.getByRole('navigation')).toHaveAttribute('data-variant', 'labeled');
    unmount();

    render(
      <ThemeProvider theme={getTheme('pure-email', 'light')}>
        <NavRail items={mockItems} onSelect={jest.fn()} variant="compact" />
      </ThemeProvider>,
    );
    expect(screen.getByRole('navigation')).toHaveAttribute('data-variant', 'compact');
  });

  it('renders actions after the modules and reports a toggle state', () => {
    const onToggle = jest.fn();
    renderWithTheme(
      <NavRail
        items={mockItems}
        onSelect={jest.fn()}
        variant="labeled"
        ariaLabel="Modules"
        actions={[
          { id: 'theme', icon: <span>☾</span>, label: 'Dark theme', onSelect: onToggle, pressed: false },
        ]}
      />,
    );

    expect(screen.getByRole('navigation', { name: 'Modules' })).toBeInTheDocument();
    const toggle = screen.getByRole('button', { name: 'Dark theme' });
    expect(toggle).toHaveAttribute('aria-pressed', 'false');
    expect(toggle).not.toHaveAttribute('aria-current');
    fireEvent.click(toggle);
    expect(onToggle).toHaveBeenCalledTimes(1);
  });

  it('uses dark-mode-safe active colors without the light primaryLight slab', () => {
    renderWithTheme(
      <NavRail items={mockItems} activeId="sent" onSelect={jest.fn()} />,
      darkTheme,
    );

    const active = screen.getByRole('button', { name: 'Sent' });
    expect(active).toHaveStyleRule('background', 'rgba(220, 122, 42, 0.16)');
    expect(active).toHaveStyleRule('color', darkTheme.colors.text.primary);
    expect(active).not.toHaveStyleRule(
      'background',
      darkTheme.colors.primaryLight,
    );
    expect(active).toHaveStyleRule(
      'outline',
      `3px solid ${darkTheme.colors.primary}`,
      { modifier: ':focus-visible' },
    );
    expect(
      contrastRatio(darkTheme.colors.text.primary, '#111827'),
    ).toBeGreaterThanOrEqual(WCAG_AA_NORMAL);
    expect(
      contrastRatio(darkTheme.colors.text.primary, '#1F2937'),
    ).toBeGreaterThanOrEqual(WCAG_AA_NORMAL);
  });
});
