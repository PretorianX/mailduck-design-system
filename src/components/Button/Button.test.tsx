import { render, screen, fireEvent } from '@testing-library/react';
import { ThemeProvider } from 'styled-components';
import { lightTheme } from '../../theme/theme';
import { getTheme } from '../../theme/getTheme';
import { Button } from './Button';

function renderWithTheme(ui: React.ReactElement) {
  return render(<ThemeProvider theme={lightTheme}>{ui}</ThemeProvider>);
}

describe('Button', () => {
  it('renders children text', () => {
    renderWithTheme(<Button>Hello</Button>);
    expect(screen.getByRole('button', { name: 'Hello' })).toBeInTheDocument();
  });

  it('handles click events', () => {
    const onClick = jest.fn();
    renderWithTheme(<Button onClick={onClick}>Click</Button>);
    fireEvent.click(screen.getByRole('button'));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('does not fire click when disabled', () => {
    const onClick = jest.fn();
    renderWithTheme(
      <Button onClick={onClick} disabled>
        Disabled
      </Button>,
    );
    fireEvent.click(screen.getByRole('button'));
    expect(onClick).not.toHaveBeenCalled();
  });

  it('applies variant classes', () => {
    const { rerender } = renderWithTheme(
      <Button variant="primary">Primary</Button>,
    );
    expect(screen.getByRole('button')).toBeInTheDocument();

    rerender(
      <ThemeProvider theme={lightTheme}>
        <Button variant="secondary">Secondary</Button>
      </ThemeProvider>,
    );
    expect(screen.getByRole('button')).toBeInTheDocument();

    rerender(
      <ThemeProvider theme={lightTheme}>
        <Button variant="ghost">Ghost</Button>
      </ThemeProvider>,
    );
    expect(screen.getByRole('button')).toBeInTheDocument();
  });

  it('uses restrained Apricot Slate styling for primary actions', () => {
    renderWithTheme(<Button>Send message</Button>);

    expect(screen.getByRole('button')).toHaveStyleRule(
      'background',
      `linear-gradient(180deg, ${lightTheme.colors.primaryGradientStart} 0%, ${lightTheme.colors.primary} 100%)`,
    );
  });

  it('uses warm surface treatment for secondary actions', () => {
    renderWithTheme(<Button variant="secondary">Cancel</Button>);

    expect(screen.getByRole('button')).toHaveStyleRule(
      'border',
      `1px solid ${lightTheme.colors.border}`,
    );
    expect(screen.getByRole('button')).toHaveStyleRule(
      'background',
      'linear-gradient(180deg, #FFFFFF 0%, #FBF8F3 100%)',
    );
  });

  it('draws high-contrast dark text on the primary button by default', () => {
    renderWithTheme(<Button>Save</Button>);
    const button = screen.getByRole('button', { name: 'Save' });
    expect(button).toHaveStyleRule('color', '#1A120C');
    expect(button).toHaveStyleRule('text-shadow', 'none');
  });

  it('uses the scheme on-primary colour, without the text shadow, for dark text', () => {
    render(
      <ThemeProvider theme={getTheme('pure-email', 'dark')}>
        <Button>Save</Button>
      </ThemeProvider>,
    );
    const button = screen.getByRole('button', { name: 'Save' });
    expect(button).toHaveStyleRule('color', '#142b1a');
    expect(button).toHaveStyleRule('text-shadow', 'none');
  });

  it('keeps Pure Email dark hover and active fills on primaryDark', () => {
    const theme = getTheme('pure-email', 'dark');
    render(
      <ThemeProvider theme={theme}>
        <Button>Save</Button>
      </ThemeProvider>,
    );
    const button = screen.getByRole('button', { name: 'Save' });
    expect(button).toHaveStyleRule(
      'background',
      `linear-gradient(180deg, ${theme.colors.primaryGradientStart} 0%, ${theme.colors.primaryDark} 100%)`,
      { modifier: '&:hover:not(:disabled)' },
    );
    expect(button).toHaveStyleRule('background', theme.colors.primaryDark, {
      modifier: '&:active:not(:disabled)',
    });
  });

  it('keeps orange scheme hover on primary when primaryDark fails contrast', () => {
    renderWithTheme(<Button>Save</Button>);
    const button = screen.getByRole('button', { name: 'Save' });
    expect(button).toHaveStyleRule(
      'background',
      `linear-gradient(180deg, ${lightTheme.colors.primary} 0%, ${lightTheme.colors.primary} 100%)`,
      { modifier: '&:hover:not(:disabled)' },
    );
    expect(button).toHaveStyleRule('background', lightTheme.colors.primary, {
      modifier: '&:active:not(:disabled)',
    });
  });
});
