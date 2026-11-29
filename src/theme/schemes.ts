export const THEME_SCHEME_IDS = ['duck', 'duck2', 'paper', 'mono', 'pure-email'] as const;

export type ThemeSchemeId = (typeof THEME_SCHEME_IDS)[number];

export const DEFAULT_THEME_SCHEME: ThemeSchemeId = 'duck';

export type CssVarName = `--${string}`;
export type CssVars = Record<CssVarName, string>;

export type ThemeSchemeMeta = {
  id: ThemeSchemeId;
  label: string;
  /** Duckwebmail-compatible CSS variables (light). */
  vars: CssVars;
  /** Optional dark overrides. */
  darkVars?: CssVars;
};

/** Color overrides applied on top of Apricot Slate light/dark themes. */
export type SchemeColorOverlay = {
  primary?: string;
  primaryLight?: string;
  primaryDark?: string;
  secondary?: string;
  accent?: string;
  accentLight?: string;
  accentDark?: string;
  background?: string;
  surface?: string;
  border?: string;
  text?: { primary?: string; secondary?: string; disabled?: string };
  brand?: {
    duckOrange?: string;
    duckOrangeLight?: string;
    duckYellow?: string;
    duckBlack?: string;
    duckGray?: string;
    duckWhite?: string;
  };
};

export type SchemeDefinition = ThemeSchemeMeta & {
  lightOverlay?: SchemeColorOverlay;
  darkOverlay?: SchemeColorOverlay;
};

export function isThemeSchemeId(value: unknown): value is ThemeSchemeId {
  return typeof value === 'string' && (THEME_SCHEME_IDS as readonly string[]).includes(value);
}

export const THEME_SCHEMES: Record<ThemeSchemeId, SchemeDefinition> = {
  duck: {
    id: 'duck',
    label: 'Duck',
    // Apricot Slate is the default theme object; CSS vars keep webmail accent yellow.
    vars: {
      '--accent-color': '#ffcc00',
      '--accent-rgb': '255, 204, 0',
      '--duck-yellow': '#ffde59',
      '--duck-orange': '#f7941d',
      '--duck-orange-rgb': '247, 148, 29',
      '--compose-font-family':
        "'Inter', 'Nunito', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
      '--compose-font-size': '16px',
      '--compose-line-height': '1.45',
      '--compose-toolbar-bg': 'rgba(255, 204, 0, 0.06)',
      '--compose-quote-bg': 'rgba(255, 204, 0, 0.06)',
      '--compose-quote-border': 'rgba(255, 204, 0, 0.9)',
    },
  },
  duck2: {
    id: 'duck2',
    label: 'Duck 2.0',
    vars: {
      '--bg-color': '#0d1b2a',
      '--surface-color': '#1b263b',
      '--text-primary': '#ccd6e0',
      '--text-secondary': '#7a8ca7',
      '--accent-color': '#f4a261',
      '--accent-rgb': '244, 162, 97',
      '--hover-color': 'rgba(244,162,97,0.2)',
      '--border-color': 'rgba(255,255,255,0.06)',
      '--primary-color': '#f4a261',
      '--secondary-color': '#1b263b',
      '--background-color': '#0d1b2a',
      '--card-background': '#1b263b',
      '--text-color': '#ccd6e0',
      '--light-text': '#7a8ca7',
      '--shadow-color': 'rgba(0, 0, 0, 0.55)',
      '--duck-orange': '#f4a261',
      '--duck-orange-rgb': '244, 162, 97',
      '--duck-orange-light': '#f7b27d',
      '--duck-black': '#ccd6e0',
      '--duck-gray': '#1b263b',
      '--duck-white': '#1b263b',
      '--duck-yellow': '#ffde59',
      '--dark-button-text': '#0d1b2a',
      '--compose-font-family':
        "'Noto Sans', 'Inter', 'Nunito', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
      '--compose-font-size': '16px',
      '--compose-line-height': '1.45',
      '--compose-toolbar-bg': 'rgba(244,162,97,0.10)',
      '--compose-quote-bg': 'rgba(244,162,97,0.10)',
      '--compose-quote-border': 'rgba(244,162,97,0.90)',
    },
    // duck2 is a dark-forward palette; use same overlay for both modes.
    lightOverlay: {
      primary: '#f4a261',
      primaryLight: '#f7b27d',
      primaryDark: '#d4874a',
      background: '#0d1b2a',
      surface: '#1b263b',
      border: 'rgba(255,255,255,0.06)',
      text: { primary: '#ccd6e0', secondary: '#7a8ca7' },
      brand: {
        duckOrange: '#f4a261',
        duckOrangeLight: '#f7b27d',
        duckYellow: '#ffde59',
        duckBlack: '#ccd6e0',
        duckGray: '#1b263b',
        duckWhite: '#1b263b',
      },
    },
    darkOverlay: {
      primary: '#f4a261',
      primaryLight: '#f7b27d',
      primaryDark: '#d4874a',
      background: '#0d1b2a',
      surface: '#1b263b',
      border: 'rgba(255,255,255,0.06)',
      text: { primary: '#ccd6e0', secondary: '#7a8ca7' },
      brand: {
        duckOrange: '#f4a261',
        duckOrangeLight: '#f7b27d',
        duckYellow: '#ffde59',
        duckBlack: '#ccd6e0',
        duckGray: '#1b263b',
        duckWhite: '#1b263b',
      },
    },
  },
  'pure-email': {
    id: 'pure-email',
    label: 'Pure Email',
    vars: {
      '--primary-color': '#0d9488',
      '--secondary-color': '#ffffff',
      '--accent-color': '#0d9488',
      '--accent-rgb': '13, 148, 136',
      '--text-color': '#111827',
      '--light-text': '#6b7280',
      '--border-color': '#e5e7eb',
      '--background-color': '#ffffff',
      '--card-background': '#ffffff',
      '--shadow-color': 'rgba(17, 24, 39, 0.08)',
      '--duck-orange': '#0d9488',
      '--duck-orange-rgb': '13, 148, 136',
      '--duck-orange-light': '#14b8a6',
      '--duck-black': '#111827',
      '--duck-gray': '#f9fafb',
      '--duck-white': '#ffffff',
      '--duck-yellow': '#ccfbf1',
      '--dark-button-text': '#ffffff',
      '--compose-font-family':
        "'Inter', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
      '--compose-font-size': '16px',
      '--compose-line-height': '1.5',
      '--compose-toolbar-bg': 'rgba(13, 148, 136, 0.06)',
      '--compose-quote-bg': 'rgba(13, 148, 136, 0.08)',
      '--compose-quote-border': 'rgba(13, 148, 136, 0.9)',
    },
    darkVars: {
      '--primary-color': '#14b8a6',
      '--secondary-color': '#0f172a',
      '--accent-color': '#14b8a6',
      '--accent-rgb': '20, 184, 166',
      '--text-color': '#e5e7eb',
      '--light-text': '#94a3b8',
      '--border-color': '#1f2937',
      '--background-color': '#0b1220',
      '--card-background': '#0f172a',
      '--shadow-color': 'rgba(0, 0, 0, 0.55)',
      '--duck-orange': '#14b8a6',
      '--duck-orange-rgb': '20, 184, 166',
      '--duck-orange-light': '#2dd4bf',
      '--duck-black': '#e5e7eb',
      '--duck-gray': '#0b1220',
      '--duck-white': '#0f172a',
      '--duck-yellow': '#134e4a',
      '--dark-button-text': '#ffffff',
      '--dark-input-bg': '#0b1220',
      '--dark-border': '#1f2937',
      '--compose-toolbar-bg': 'rgba(20, 184, 166, 0.10)',
      '--compose-quote-bg': 'rgba(20, 184, 166, 0.12)',
      '--compose-quote-border': 'rgba(20, 184, 166, 0.95)',
    },
    lightOverlay: {
      primary: '#0d9488',
      primaryLight: '#ccfbf1',
      primaryDark: '#0f766e',
      secondary: '#ffffff',
      accent: '#0d9488',
      accentLight: '#ccfbf1',
      accentDark: '#0f766e',
      background: '#ffffff',
      surface: '#ffffff',
      border: '#e5e7eb',
      text: { primary: '#111827', secondary: '#6b7280' },
      brand: {
        duckOrange: '#0d9488',
        duckOrangeLight: '#14b8a6',
        duckYellow: '#ccfbf1',
        duckBlack: '#111827',
        duckGray: '#f9fafb',
        duckWhite: '#ffffff',
      },
    },
    darkOverlay: {
      primary: '#14b8a6',
      primaryLight: '#2dd4bf',
      primaryDark: '#0d9488',
      secondary: '#0f172a',
      accent: '#14b8a6',
      accentLight: '#2dd4bf',
      accentDark: '#0d9488',
      background: '#0b1220',
      surface: '#0f172a',
      border: '#1f2937',
      text: { primary: '#e5e7eb', secondary: '#94a3b8' },
      brand: {
        duckOrange: '#14b8a6',
        duckOrangeLight: '#2dd4bf',
        duckYellow: '#134e4a',
        duckBlack: '#e5e7eb',
        duckGray: '#0b1220',
        duckWhite: '#0f172a',
      },
    },
  },
  paper: {
    id: 'paper',
    label: 'Paper',
    vars: {
      '--background-color': '#f6f1e7',
      '--card-background': '#fffaf2',
      '--border-color': 'rgba(0, 0, 0, 0.12)',
      '--text-color': '#1f2937',
      '--light-text': '#4b5563',
      '--primary-color': '#0f766e',
      '--accent-color': '#ffcc00',
      '--accent-rgb': '255, 204, 0',
      '--shadow-color': 'rgba(0, 0, 0, 0.08)',
      '--duck-orange': '#d4940a',
      '--duck-orange-rgb': '212, 148, 10',
      '--duck-orange-light': '#e6a81c',
      '--duck-black': '#1f2937',
      '--duck-gray': '#f6f1e7',
      '--duck-white': '#fffaf2',
      '--duck-yellow': '#fff3c4',
      '--dark-button-text': '#1f2937',
      '--compose-font-family': "'Georgia', 'Times New Roman', ui-serif, serif",
      '--compose-font-size': '16px',
      '--compose-line-height': '1.55',
      '--compose-toolbar-bg': 'rgba(15, 118, 110, 0.06)',
      '--compose-quote-bg': 'rgba(255, 204, 0, 0.08)',
      '--compose-quote-border': 'rgba(255, 204, 0, 0.95)',
    },
    lightOverlay: {
      primary: '#0f766e',
      primaryLight: '#fff3c4',
      primaryDark: '#0d5f58',
      background: '#f6f1e7',
      surface: '#fffaf2',
      border: 'rgba(0, 0, 0, 0.12)',
      text: { primary: '#1f2937', secondary: '#4b5563' },
      brand: {
        duckOrange: '#d4940a',
        duckOrangeLight: '#e6a81c',
        duckYellow: '#fff3c4',
        duckBlack: '#1f2937',
        duckGray: '#f6f1e7',
        duckWhite: '#fffaf2',
      },
    },
  },
  mono: {
    id: 'mono',
    label: 'Mono',
    vars: {
      '--primary-color': '#2563eb',
      '--accent-color': '#ffcc00',
      '--accent-rgb': '255, 204, 0',
      '--duck-orange': '#2563eb',
      '--duck-orange-rgb': '37, 99, 235',
      '--duck-orange-light': '#3b82f6',
      '--duck-black': '#222222',
      '--duck-gray': '#f0f0f0',
      '--duck-white': '#ffffff',
      '--duck-yellow': '#dbeafe',
      '--dark-button-text': '#ffffff',
      '--compose-font-family':
        "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
      '--compose-font-size': '15px',
      '--compose-line-height': '1.5',
      '--compose-toolbar-bg': 'rgba(37, 99, 235, 0.06)',
      '--compose-quote-bg': 'rgba(255, 204, 0, 0.08)',
      '--compose-quote-border': 'rgba(255, 204, 0, 0.95)',
    },
    lightOverlay: {
      primary: '#2563eb',
      primaryLight: '#dbeafe',
      primaryDark: '#1d4ed8',
      brand: {
        duckOrange: '#2563eb',
        duckOrangeLight: '#3b82f6',
        duckYellow: '#dbeafe',
        duckBlack: '#222222',
        duckGray: '#f0f0f0',
        duckWhite: '#ffffff',
      },
    },
  },
};

export function schemeCssFor(scheme: ThemeSchemeId, mode: 'light' | 'dark'): CssVars {
  const def = THEME_SCHEMES[scheme];
  if (mode === 'dark' && def.darkVars) {
    return { ...def.vars, ...def.darkVars };
  }
  return { ...def.vars };
}

export function buildSchemeCss(): string {
  return Object.values(THEME_SCHEMES)
    .map((scheme) => {
      const base = Object.entries(scheme.vars)
        .map(([k, v]) => `    ${k}: ${v};`)
        .join('\n');
      const dark = scheme.darkVars
        ? Object.entries(scheme.darkVars)
            .map(([k, v]) => `    ${k}: ${v};`)
            .join('\n')
        : '';
      const darkBlock = dark
        ? `
  [data-theme='dark'][data-scheme='${scheme.id}'] {
${dark}
  }`
        : '';
      return `
  [data-scheme='${scheme.id}'] {
${base}
  }${darkBlock}`;
    })
    .join('\n');
}
