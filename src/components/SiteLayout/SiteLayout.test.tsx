import { render, screen } from '@testing-library/react';
import { ThemeProvider } from 'styled-components';
import { lightTheme } from '../../theme/theme';
import { SiteLayout } from './SiteLayout';

function renderWithTheme(ui: React.ReactElement) {
  return render(<ThemeProvider theme={lightTheme}>{ui}</ThemeProvider>);
}

describe('SiteLayout', () => {
  it('renders children', () => {
    renderWithTheme(
      <SiteLayout>
        <div>Page Content</div>
      </SiteLayout>,
    );
    expect(screen.getByText('Page Content')).toBeInTheDocument();
  });

  it('renders header when provided', () => {
    renderWithTheme(
      <SiteLayout header={<div>Site Header</div>}>
        <div>Content</div>
      </SiteLayout>,
    );
    expect(screen.getByText('Site Header')).toBeInTheDocument();
  });

  it('renders footer when provided', () => {
    renderWithTheme(
      <SiteLayout footer={<div>Site Footer</div>}>
        <div>Content</div>
      </SiteLayout>,
    );
    expect(screen.getByText('Site Footer')).toBeInTheDocument();
  });

  it('has main role on content area', () => {
    renderWithTheme(
      <SiteLayout>
        <div>Content</div>
      </SiteLayout>,
    );
    expect(screen.getByRole('main')).toBeInTheDocument();
  });

  it('applies maxWidth preset via data attribute', () => {
    const { container } = renderWithTheme(
      <SiteLayout maxWidth="sm">
        <div>Content</div>
      </SiteLayout>,
    );
    const wrapper = container.querySelector('[data-max-width="sm"]');
    expect(wrapper).toBeInTheDocument();
  });

  it('uses lg as default maxWidth', () => {
    const { container } = renderWithTheme(
      <SiteLayout>
        <div>Content</div>
      </SiteLayout>,
    );
    const wrapper = container.querySelector('[data-max-width="lg"]');
    expect(wrapper).toBeInTheDocument();
  });
});
