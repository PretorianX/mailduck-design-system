import { render, screen } from '@testing-library/react';
import { ThemeProvider } from 'styled-components';
import { lightTheme } from '../../theme/theme';
import { getTheme } from '../../theme/getTheme';
import { WebmailLayout } from './WebmailLayout';

function renderWithTheme(ui: React.ReactElement) {
  return render(<ThemeProvider theme={lightTheme}>{ui}</ThemeProvider>);
}

describe('WebmailLayout', () => {
  it('renders children in content area', () => {
    renderWithTheme(
      <WebmailLayout sidebar={<div>Side</div>}>
        <div>Message List</div>
      </WebmailLayout>,
    );
    expect(screen.getByText('Message List')).toBeInTheDocument();
  });

  it('renders sidebar content', () => {
    renderWithTheme(
      <WebmailLayout sidebar={<div>Folder Tree</div>}>
        <div>List</div>
      </WebmailLayout>,
    );
    expect(screen.getByText('Folder Tree')).toBeInTheDocument();
  });

  it('renders header when provided', () => {
    renderWithTheme(
      <WebmailLayout
        sidebar={<div>Side</div>}
        header={<div>Mail Header</div>}
      >
        <div>List</div>
      </WebmailLayout>,
    );
    expect(screen.getByText('Mail Header')).toBeInTheDocument();
  });

  it('renders mobileTopbar when provided', () => {
    renderWithTheme(
      <WebmailLayout
        sidebar={<div>Side</div>}
        mobileTopbar={<div>Folder Switcher</div>}
      >
        <div>List</div>
      </WebmailLayout>,
    );
    expect(screen.getByText('Folder Switcher')).toBeInTheDocument();
  });

  it('renders footer when provided', () => {
    renderWithTheme(
      <WebmailLayout
        sidebar={<div>Side</div>}
        footer={<div>Quota Info</div>}
      >
        <div>List</div>
      </WebmailLayout>,
    );
    expect(screen.getByText('Quota Info')).toBeInTheDocument();
  });

  it('renders composeSlot when provided', () => {
    renderWithTheme(
      <WebmailLayout
        sidebar={<div>Side</div>}
        composeSlot={<div>Compose Button</div>}
      >
        <div>List</div>
      </WebmailLayout>,
    );
    expect(screen.getByText('Compose Button')).toBeInTheDocument();
  });

  it('has correct grid area data attributes', () => {
    const { container } = renderWithTheme(
      <WebmailLayout sidebar={<div>S</div>}>
        <div>C</div>
      </WebmailLayout>,
    );
    expect(container.querySelector('[data-area="sidebar"]')).toBeInTheDocument();
    expect(container.querySelector('[data-area="content"]')).toBeInTheDocument();
  });

  it('has main landmark on content section', () => {
    renderWithTheme(
      <WebmailLayout sidebar={<div>S</div>}>
        <div>C</div>
      </WebmailLayout>,
    );
    expect(screen.getByRole('main')).toBeInTheDocument();
  });

  it('is flush by default', () => {
    const { container } = renderWithTheme(
      <WebmailLayout sidebar={<div>Side</div>}>
        <div>List</div>
      </WebmailLayout>,
    );
    expect(container.firstChild).toHaveAttribute('data-workspace', 'flush');
    expect(screen.getByText('List').parentElement).not.toHaveStyleRule('border-radius', expect.anything(), {
      media: '(min-width: 880px)',
    });
  });

  it('draws the content as a bordered card when asked', () => {
    const { container } = renderWithTheme(
      <WebmailLayout sidebar={<div>Side</div>} workspace="card">
        <div>List</div>
      </WebmailLayout>,
    );
    expect(container.firstChild).toHaveAttribute('data-workspace', 'card');
    const body = screen.getByText('List').parentElement;
    expect(body).toHaveStyleRule('border-radius', lightTheme.borderRadius['2xl'], {
      media: '(min-width: 880px)',
    });
    expect(body).toHaveStyleRule('background', lightTheme.colors.surface);
  });

  it('takes the workspace from the scheme and lets the prop override it', () => {
    const { container, unmount } = render(
      <ThemeProvider theme={getTheme('pure-email', 'light')}>
        <WebmailLayout sidebar={<div>Side</div>}>
          <div>List</div>
        </WebmailLayout>
      </ThemeProvider>,
    );
    expect(container.firstChild).toHaveAttribute('data-workspace', 'card');
    unmount();

    const second = render(
      <ThemeProvider theme={getTheme('pure-email', 'light')}>
        <WebmailLayout sidebar={<div>Side</div>} workspace="flush">
          <div>List</div>
        </WebmailLayout>
      </ThemeProvider>,
    );
    expect(second.container.firstChild).toHaveAttribute('data-workspace', 'flush');
  });
});
