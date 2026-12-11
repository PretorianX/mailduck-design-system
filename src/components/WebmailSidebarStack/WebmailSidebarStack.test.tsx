import { render, screen } from '@testing-library/react';
import { ThemeProvider } from 'styled-components';
import { lightTheme } from '../../theme/theme';
import { WebmailSidebarStack } from './WebmailSidebarStack';

describe('WebmailSidebarStack', () => {
  it('renders only the sidebar when extra is omitted', () => {
    render(
      <ThemeProvider theme={lightTheme}>
        <WebmailSidebarStack>
          <div>Calendars</div>
        </WebmailSidebarStack>
      </ThemeProvider>,
    );
    expect(screen.getByText('Calendars')).toBeInTheDocument();
    expect(screen.queryByTestId('webmail-sidebar-extra')).not.toBeInTheDocument();
  });

  it('pins extra content under the sidebar', () => {
    render(
      <ThemeProvider theme={lightTheme}>
        <WebmailSidebarStack extra={<aside>Advertisement</aside>}>
          <div>Calendars</div>
        </WebmailSidebarStack>
      </ThemeProvider>,
    );
    expect(screen.getByTestId('webmail-sidebar-extra')).toHaveTextContent('Advertisement');
  });
});
