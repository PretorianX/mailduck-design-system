import { render, screen } from '@testing-library/react';
import { ThemeProvider } from 'styled-components';
import { lightTheme } from '../../theme/theme';
import { Avatar } from './Avatar';

function renderWithTheme(ui: React.ReactElement) {
  return render(<ThemeProvider theme={lightTheme}>{ui}</ThemeProvider>);
}

describe('Avatar', () => {
  it('renders initial when no src provided', () => {
    renderWithTheme(<Avatar name="Alice" />);
    expect(screen.getByText('A')).toBeInTheDocument();
  });

  it('renders img when src is provided', () => {
    renderWithTheme(<Avatar name="Bob" src="https://example.com/avatar.jpg" />);
    const img = screen.getByRole('img', { name: 'Bob' });
    expect(img).toBeInTheDocument();
    expect(screen.getByAltText('Bob')).toHaveAttribute(
      'src',
      'https://example.com/avatar.jpg',
    );
  });

  it('extracts correct uppercase initial', () => {
    renderWithTheme(<Avatar name="charlie" />);
    expect(screen.getByText('C')).toBeInTheDocument();
  });

  it('renders at each size', () => {
    const { rerender } = renderWithTheme(<Avatar name="Dan" size="sm" />);
    expect(screen.getByText('D')).toBeInTheDocument();

    rerender(
      <ThemeProvider theme={lightTheme}>
        <Avatar name="Dan" size="md" />
      </ThemeProvider>,
    );
    expect(screen.getByText('D')).toBeInTheDocument();

    rerender(
      <ThemeProvider theme={lightTheme}>
        <Avatar name="Dan" size="lg" />
      </ThemeProvider>,
    );
    expect(screen.getByText('D')).toBeInTheDocument();
  });
});
