import { render, screen } from '@testing-library/react';
import { ThemeProvider } from 'styled-components';
import { lightTheme } from '../../theme/theme';
import { Footer, FooterLinkGroup } from './Footer';

function renderWithTheme(ui: React.ReactElement) {
  return render(<ThemeProvider theme={lightTheme}>{ui}</ThemeProvider>);
}

describe('Footer', () => {
  it('renders as a contentinfo landmark', () => {
    renderWithTheme(<Footer copyright="© 2026 MailDuck" />);
    expect(screen.getByRole('contentinfo')).toBeInTheDocument();
  });

  it('renders copyright text', () => {
    renderWithTheme(<Footer copyright="© 2026 MailDuck" />);
    expect(screen.getByText('© 2026 MailDuck')).toBeInTheDocument();
  });

  it('renders logo slot', () => {
    renderWithTheme(
      <Footer
        logo={<span>MailDuck</span>}
        copyright="© 2026"
      />,
    );
    expect(screen.getByText('MailDuck')).toBeInTheDocument();
  });

  it('renders link groups', () => {
    renderWithTheme(
      <Footer
        copyright="© 2026"
        groups={[
          {
            title: 'Product',
            links: [
              { label: 'Features', href: '/features' },
              { label: 'Pricing', href: '/pricing' },
            ],
          },
          {
            title: 'Company',
            links: [
              { label: 'About', href: '/about' },
            ],
          },
        ]}
      />,
    );
    expect(screen.getByText('Product')).toBeInTheDocument();
    expect(screen.getByText('Features')).toBeInTheDocument();
    expect(screen.getByText('Pricing')).toBeInTheDocument();
    expect(screen.getByText('Company')).toBeInTheDocument();
    expect(screen.getByText('About')).toBeInTheDocument();
  });

  it('renders bottom slot', () => {
    renderWithTheme(
      <Footer
        copyright="© 2026"
        bottom={<span>Built with love</span>}
      />,
    );
    expect(screen.getByText('Built with love')).toBeInTheDocument();
  });

  it('renders social slot', () => {
    renderWithTheme(
      <Footer
        copyright="© 2026"
        social={<a href="https://twitter.com">Twitter</a>}
      />,
    );
    expect(screen.getByText('Twitter')).toBeInTheDocument();
  });
});

describe('FooterLinkGroup', () => {
  it('renders title and links', () => {
    renderWithTheme(
      <FooterLinkGroup
        title="Resources"
        links={[
          { label: 'Docs', href: '/docs' },
          { label: 'Blog', href: '/blog' },
        ]}
      />,
    );
    expect(screen.getByText('Resources')).toBeInTheDocument();
    expect(screen.getByText('Docs')).toBeInTheDocument();
    expect(screen.getByText('Blog')).toBeInTheDocument();
  });

  it('renders links as anchor elements', () => {
    renderWithTheme(
      <FooterLinkGroup
        title="Help"
        links={[{ label: 'Support', href: '/support' }]}
      />,
    );
    const link = screen.getByText('Support');
    expect(link.tagName).toBe('A');
    expect(link).toHaveAttribute('href', '/support');
  });
});
