import React, { useEffect } from 'react';
import type { Preview } from '@storybook/react';
import { ThemeProvider, createGlobalStyle } from 'styled-components';
import { getTheme } from '../src/theme/getTheme';
import {
  THEME_SCHEME_IDS,
  buildSchemeCss,
  type ThemeSchemeId,
} from '../src/theme/schemes';
import '@fontsource-variable/google-sans';

const FontReset = createGlobalStyle`
  body { margin: 0; font-family: ${({ theme }) => theme.typography.fontFamily.sans}; }
  :where(button, input, textarea, select) { font-family: inherit; }
  :where(code, pre, kbd, samp) { font-family: ${({ theme }) => theme.typography.fontFamily.mono}; }

  body {
    background: ${({ theme }) => theme.colors.background};
  }
`;

const SCHEME_STYLE_ID = 'mailduck-scheme-css-storybook';

function ensureSchemeStylesheet(): void {
  if (typeof document === 'undefined') return;
  if (document.getElementById(SCHEME_STYLE_ID)) return;
  const style = document.createElement('style');
  style.id = SCHEME_STYLE_ID;
  style.textContent = buildSchemeCss();
  document.head.appendChild(style);
}

function StoryThemeShell({
  mode,
  scheme,
  children,
}: {
  mode: 'light' | 'dark';
  scheme: ThemeSchemeId;
  children: React.ReactNode;
}) {
  const theme = getTheme(scheme, mode);
  ensureSchemeStylesheet();

  useEffect(() => {
    document.body.dataset.theme = mode;
    document.body.dataset.scheme = scheme;
  }, [mode, scheme]);

  return (
    <ThemeProvider theme={theme}>
      <FontReset />
      {children}
    </ThemeProvider>
  );
}

const preview: Preview = {
  tags: ['autodocs'],
  parameters: {
    viewport: {
      options: {
        mobile1: {
          name: 'Compact 320',
          styles: { width: '320px', height: '640px' },
          type: 'mobile',
        },
        android360: {
          name: 'Android 360',
          styles: { width: '360px', height: '800px' },
          type: 'mobile',
        },
        mobile390: {
          name: 'iPhone 390',
          styles: { width: '390px', height: '844px' },
          type: 'mobile',
        },
        tablet768: {
          name: 'Tablet 768',
          styles: { width: '768px', height: '1024px' },
          type: 'tablet',
        },
      },
    },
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
    scheme: {
      description: 'Color scheme',
      toolbar: {
        title: 'Scheme',
        icon: 'circlehollow',
        items: THEME_SCHEME_IDS.map((id) => ({ value: id, title: id })),
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: {
    theme: 'light',
    scheme: 'duck',
  },
  decorators: [
    (Story, context) => {
      const mode = context.globals.theme === 'dark' ? 'dark' : 'light';
      const scheme = (context.globals.scheme ?? 'duck') as ThemeSchemeId;
      const theme = getTheme(scheme, mode);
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
            padding: 'clamp(8px, 3vw, 24px)',
            minHeight: '100vh',
            fontFamily: theme.typography.fontFamily.sans,
          };
      return (
        <StoryThemeShell mode={mode} scheme={scheme}>
          <div style={wrapperStyle}>
            <Story />
          </div>
        </StoryThemeShell>
      );
    },
  ],
};

export default preview;
