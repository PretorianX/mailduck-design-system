import { render, screen } from '@testing-library/react';
import { ThemeProvider } from 'styled-components';
import { lightTheme } from '../../theme/theme';
import { ReadOnlyBanner } from './ReadOnlyBanner';
import type { ReadOnlyBannerProps } from './ReadOnlyBanner';

function renderBanner(props: ReadOnlyBannerProps = {}) {
  return render(
    <ThemeProvider theme={lightTheme}>
      <ReadOnlyBanner {...props} />
    </ThemeProvider>,
  );
}

describe('ReadOnlyBanner', () => {
  it('renders a status with the default message', () => {
    renderBanner();
    expect(screen.getByRole('status')).toHaveTextContent('This book is read-only');
  });

  it('mentions the book name', () => {
    renderBanner({ bookName: 'Birthdays' });
    expect(screen.getByRole('status')).toHaveTextContent('Birthdays is read-only');
  });

  it('prefers custom children', () => {
    renderBanner({ children: 'Managed by your admin.' });
    expect(screen.getByRole('status')).toHaveTextContent('Managed by your admin.');
  });
});
