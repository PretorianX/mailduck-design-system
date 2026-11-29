import React from 'react';
import type { Preview } from '@storybook/react';
import { ThemeProvider, createGlobalStyle } from 'styled-components';
import { lightTheme, darkTheme } from '../src/theme/theme';
import '@fontsource-variable/google-sans';

const FontReset = createGlobalStyle`
  *, *::before, *::after {
    font-family: 'Google Sans Variable', 'Google Sans', system-ui, sans-serif;
  }

  body {
    background: ${({ theme }) => theme.colors.background};
  }
`;

const preview: Preview = {
  parameters: {
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
    a11y: {
      test: 'error',
    },
  },
  globalTypes: {
    theme: {
      description: 'Theme mode',
      toolbar: {
        title: 'Theme',
        icon: 'paintbrush',
        items: [
          { value: 'light', title: 'Light' },
          { value: 'dark', title: 'Dark' },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: {
    theme: 'light',
  },
  decorators: [
    (Story, context) => {
      const theme = context.globals.theme === 'dark' ? darkTheme : lightTheme;
      const isFullscreen = context.parameters?.layout === 'fullscreen';
      const wrapperStyle: React.CSSProperties = isFullscreen
        ? {
            background: theme.colors.background,
            color: theme.colors.text.primary,
            fontFamily: theme.typography.fontFamily.sans,
          }
        : {
            background: theme.colors.background,
            color: theme.colors.text.primary,
            padding: '24px',
            minHeight: '100vh',
            fontFamily: theme.typography.fontFamily.sans,
          };
      return (
        <ThemeProvider theme={theme}>
          <FontReset />
          <div style={wrapperStyle}>
            <Story />
          </div>
        </ThemeProvider>
      );
    },
  ],
};

export default preview;
