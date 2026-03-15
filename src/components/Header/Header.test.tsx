import { render, screen } from '@testing-library/react';
import { ThemeProvider } from 'styled-components';
import { lightTheme } from '../../theme/theme';
import { Header } from './Header';

function renderWithTheme(ui: React.ReactElement) {
  return render(<ThemeProvider theme={lightTheme}>{ui}</ThemeProvider>);
}

describe('Header', () => {
  it('renders as a banner landmark', () => {
    renderWithTheme(<Header logo={<span>Logo</span>} />);
    expect(screen.getByRole('banner')).toBeInTheDocument();
  });

  it('renders logo slot', () => {
    renderWithTheme(<Header logo={<span>MailDuck</span>} />);
    expect(screen.getByText('MailDuck')).toBeInTheDocument();
  });

  it('renders navigation items', () => {
    renderWithTheme(
      <Header
        logo={<span>Logo</span>}
        nav={
          <>
            <a href="/inbox">Inbox</a>
            <a href="/sent">Sent</a>
          </>
        }
      />,
    );
    expect(screen.getByRole('navigation')).toBeInTheDocument();
    expect(screen.getByText('Inbox')).toBeInTheDocument();
    expect(screen.getByText('Sent')).toBeInTheDocument();
  });

  it('renders actions slot', () => {
    renderWithTheme(
      <Header
        logo={<span>Logo</span>}
        actions={<button>Sign in</button>}
      />,
    );
    expect(screen.getByText('Sign in')).toBeInTheDocument();
  });

  it('renders all three slots together', () => {
    renderWithTheme(
      <Header
        logo={<span>Brand</span>}
        nav={<a href="/">Home</a>}
        actions={<button>Profile</button>}
      />,
    );
    expect(screen.getByText('Brand')).toBeInTheDocument();
    expect(screen.getByText('Home')).toBeInTheDocument();
    expect(screen.getByText('Profile')).toBeInTheDocument();
  });

  it('applies sticky variant', () => {
    renderWithTheme(
      <Header logo={<span>Logo</span>} sticky />,
    );
    const banner = screen.getByRole('banner');
    expect(banner).toBeInTheDocument();
  });

  it('renders without nav or actions', () => {
    renderWithTheme(<Header logo={<span>Solo</span>} />);
    expect(screen.getByText('Solo')).toBeInTheDocument();
    expect(screen.queryByRole('navigation')).not.toBeInTheDocument();
  });
});
