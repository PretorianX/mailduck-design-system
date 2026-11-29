import { ReactNode, createContext, useContext, useEffect, useMemo, useState } from 'react';
import { ThemeProvider as SCThemeProvider } from 'styled-components';
import { getTheme, type ThemeMode } from './getTheme';
import {
  DEFAULT_THEME_SCHEME,
  buildSchemeCss,
  isThemeSchemeId,
  type ThemeSchemeId,
} from './schemes';

interface ThemeContextValue {
  mode: ThemeMode;
  scheme: ThemeSchemeId;
  toggleMode: () => void;
  setMode: (mode: ThemeMode) => void;
  setScheme: (scheme: ThemeSchemeId) => void;
}

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

interface MailDuckThemeProviderProps {
  children: ReactNode;
  defaultMode?: ThemeMode;
  defaultScheme?: ThemeSchemeId;
  /** Controlled mode — when set, overrides internal mode state. */
  mode?: ThemeMode;
  /** Controlled scheme — when set, overrides internal scheme state. */
  scheme?: ThemeSchemeId;
}

const SCHEME_STYLE_ID = 'mailduck-scheme-css';

function ensureSchemeStylesheet(): void {
  if (typeof document === 'undefined') return;
  if (document.getElementById(SCHEME_STYLE_ID)) return;
  const style = document.createElement('style');
  style.id = SCHEME_STYLE_ID;
  style.textContent = buildSchemeCss();
  document.head.appendChild(style);
}

export function MailDuckThemeProvider({
  children,
  defaultMode = 'light',
  defaultScheme = DEFAULT_THEME_SCHEME,
  mode: modeProp,
  scheme: schemeProp,
}: MailDuckThemeProviderProps) {
  const [modeState, setModeState] = useState<ThemeMode>(defaultMode);
  const [schemeState, setSchemeState] = useState<ThemeSchemeId>(
    isThemeSchemeId(defaultScheme) ? defaultScheme : DEFAULT_THEME_SCHEME,
  );

  const mode = modeProp ?? modeState;
  const scheme =
    schemeProp !== undefined && isThemeSchemeId(schemeProp) ? schemeProp : schemeState;

  const theme = useMemo(() => getTheme(scheme, mode), [scheme, mode]);

  useEffect(() => {
    ensureSchemeStylesheet();
  }, []);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    document.body.dataset.theme = mode;
    document.body.dataset.scheme = scheme;
    document.body.classList.toggle('light-theme', mode === 'light');
  }, [mode, scheme]);

  const contextValue = useMemo<ThemeContextValue>(
    () => ({
      mode,
      scheme,
      toggleMode: () => {
        if (modeProp !== undefined) return;
        setModeState((m) => (m === 'light' ? 'dark' : 'light'));
      },
      setMode: (next) => {
        if (modeProp !== undefined) return;
        setModeState(next);
      },
      setScheme: (next) => {
        if (schemeProp !== undefined) return;
        if (isThemeSchemeId(next)) setSchemeState(next);
      },
    }),
    [mode, scheme, modeProp, schemeProp],
  );

  return (
    <ThemeContext.Provider value={contextValue}>
      <SCThemeProvider theme={theme}>{children}</SCThemeProvider>
    </ThemeContext.Provider>
  );
}

export function useThemeMode(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useThemeMode must be used within a MailDuckThemeProvider');
  }
  return ctx;
}
