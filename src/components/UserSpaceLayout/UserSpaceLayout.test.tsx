import { render, screen } from '@testing-library/react';
import { ThemeProvider } from 'styled-components';
import { lightTheme } from '../../theme/theme';
import { UserSpaceLayout } from './UserSpaceLayout';

function renderWithTheme(ui: React.ReactElement) {
  return render(<ThemeProvider theme={lightTheme}>{ui}</ThemeProvider>);
}

describe('UserSpaceLayout', () => {
  it('renders children in main content area', () => {
    renderWithTheme(
      <UserSpaceLayout>
        <div>User Content</div>
      </UserSpaceLayout>,
    );
    expect(screen.getByText('User Content')).toBeInTheDocument();
  });

  it('renders header when provided', () => {
    renderWithTheme(
      <UserSpaceLayout header={<div>User Header</div>}>
        <div>Content</div>
      </UserSpaceLayout>,
    );
    expect(screen.getByText('User Header')).toBeInTheDocument();
  });

  it('renders sidebar when provided', () => {
    renderWithTheme(
      <UserSpaceLayout sidebar={<nav>Settings Nav</nav>}>
        <div>Content</div>
      </UserSpaceLayout>,
    );
    expect(screen.getByText('Settings Nav')).toBeInTheDocument();
  });

  it('renders footer when provided', () => {
    renderWithTheme(
      <UserSpaceLayout footer={<div>Footer Content</div>}>
        <div>Content</div>
      </UserSpaceLayout>,
    );
    expect(screen.getByText('Footer Content')).toBeInTheDocument();
  });

  it('has correct accessibility role on main', () => {
    renderWithTheme(
      <UserSpaceLayout>
        <div>Content</div>
      </UserSpaceLayout>,
    );
    expect(screen.getByRole('main')).toBeInTheDocument();
  });

  it('renders without sidebar', () => {
    const { container } = renderWithTheme(
      <UserSpaceLayout>
        <div>Content</div>
      </UserSpaceLayout>,
    );
    expect(
      container.querySelector('[data-slot="sidebar"]'),
    ).not.toBeInTheDocument();
  });
});
