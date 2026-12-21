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
  /** Text on `primary`. Defaults to white. */
  onPrimary?: string;
  /** First stop of the primary button gradient. */
  primaryGradientStart?: string;
  /** Glow under a hovered primary button. */
  primaryGlow?: string;
  secondary?: string;
  accent?: string;
  accentLight?: string;
  accentDark?: string;
  background?: string;
  surface?: string;
  surfaceHover?: string;
  track?: string;
  meterFill?: string;
  border?: string;
  text?: { primary?: string; secondary?: string; muted?: string; disabled?: string };
  /** Neutral scale, 50 (lightest role) to 900. */
  gray?: Partial<Record<50 | 100 | 200 | 300 | 400 | 500 | 600 | 700 | 800 | 900, string>>;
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
  /** Sans font stack for components. Defaults to the package font. */
  fontFamily?: string;
  /** Layout choices for this scheme. Defaults: compact rail, flush workspace. */
  layout?: { navRail?: 'compact' | 'labeled'; workspace?: 'flush' | 'card' };
};

export function isThemeSchemeId(value: unknown): value is ThemeSchemeId {
  return typeof value === 'string' && (THEME_SCHEME_IDS as readonly string[]).includes(value);
}

/** Pure Email uses the system font stack. */
const PURE_EMAIL_FONT = "-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif";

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
      '--bg-color': '#f5f7fa',
      '--surface-color': '#ffffff',
      '--text-primary': '#34485e',
      '--text-secondary': '#6b7c93',
      '--accent-color': '#f4a261',
      '--accent-rgb': '244, 162, 97',
      '--hover-color': 'rgba(244,162,97,0.15)',
      '--border-color': 'rgba(0,0,0,0.06)',
      '--primary-color': '#f4a261',
      '--secondary-color': '#ffffff',
      '--background-color': '#f5f7fa',
      '--card-background': '#ffffff',
      '--text-color': '#34485e',
      '--light-text': '#6b7c93',
      '--shadow-color': 'rgba(0, 0, 0, 0.10)',
      '--duck-orange': '#f4a261',
      '--duck-orange-rgb': '244, 162, 97',
      '--duck-orange-light': '#f7b27d',
      '--duck-black': '#34485e',
      '--duck-gray': '#f5f7fa',
      '--duck-white': '#ffffff',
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
    darkVars: {
      '--bg-color': '#0d1b2a',
      '--surface-color': '#1b263b',
      '--text-primary': '#ccd6e0',
      '--text-secondary': '#7a8ca7',
      '--hover-color': 'rgba(244,162,97,0.2)',
      '--border-color': 'rgba(255,255,255,0.06)',
      '--secondary-color': '#1b263b',
      '--background-color': '#0d1b2a',
      '--card-background': '#1b263b',
      '--text-color': '#ccd6e0',
      '--light-text': '#7a8ca7',
      '--shadow-color': 'rgba(0, 0, 0, 0.55)',
      '--duck-black': '#ccd6e0',
      '--duck-gray': '#1b263b',
      '--duck-white': '#1b263b',
    },
    // Light mode matches the webmail light page. Dark mode stays the night palette.
    lightOverlay: {
      primary: '#f4a261',
      primaryLight: '#f7b27d',
      primaryDark: '#b45309',
      onPrimary: '#1A120C',
      background: '#f5f7fa',
      surface: '#ffffff',
      border: 'rgba(0,0,0,0.06)',
      text: { primary: '#34485e', secondary: '#6b7c93', muted: '#4f6278' },
      brand: {
        duckOrange: '#f4a261',
        duckOrangeLight: '#f7b27d',
        duckYellow: '#ffde59',
        duckBlack: '#34485e',
        duckGray: '#f5f7fa',
        duckWhite: '#ffffff',
      },
    },
    darkOverlay: {
      primary: '#f4a261',
      primaryLight: '#f7b27d',
      primaryDark: '#d4874a',
      onPrimary: '#1A120C',
      background: '#0d1b2a',
      surface: '#1b263b',
      surfaceHover: '#243044',
      track: '#243044',
      border: 'rgba(255,255,255,0.06)',
      text: { primary: '#ccd6e0', secondary: '#7a8ca7', muted: '#9aabc0' },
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
    // Calm green palette. Roles: bg, panel, soft, ink, muted, line, accent, active, button, on.
    vars: {
      '--bg-color': '#fbfcf9',
      '--background-color': '#fbfcf9',
      '--surface-color': '#ffffff',
      '--card-background': '#ffffff',
      '--secondary-color': '#f7f9f6',
      '--surface-soft': '#f7f9f6',
      '--text-primary': '#172e29',
      '--text-color': '#172e29',
      '--text-secondary': '#586962',
      '--light-text': '#586962',
      '--border-color': '#e1e7df',
      '--primary-color': '#145b47',
      '--accent-color': '#145b47',
      '--accent-rgb': '20, 91, 71',
      '--accent-hover': '#0b4535',
      '--hover-color': '#f7f9f6',
      '--active-color': '#e7f0e2',
      '--on-accent-color': '#ffffff',
      '--focus-ring-color': '#518de0',
      '--shadow-color': 'rgba(22, 53, 34, 0.08)',
      '--elevated-shadow': '0 20px 70px rgba(22, 53, 34, 0.125)',
      '--overlay-color': 'rgba(17, 28, 25, 0.4)',
      '--meter-color': '#92b577',
      '--avatar-background': '#e8e4d7',
      '--avatar-color': '#665d45',
      '--duck-orange': '#145b47',
      '--duck-orange-rgb': '20, 91, 71',
      '--duck-orange-light': '#0b4535',
      '--duck-black': '#172e29',
      '--duck-gray': '#f4f6f3',
      '--duck-white': '#ffffff',
      '--duck-yellow': '#e7f0e2',
      '--dark-button-text': '#ffffff',
      '--compose-font-family': PURE_EMAIL_FONT,
      '--compose-font-size': '15px',
      '--compose-line-height': '1.7',
      '--compose-toolbar-bg': '#f7f9f6',
      '--compose-quote-bg': '#f7f9f6',
      '--compose-quote-border': '#145b47',
    },
    darkVars: {
      '--bg-color': '#101712',
      '--background-color': '#101712',
      '--surface-color': '#18201b',
      '--card-background': '#18201b',
      '--secondary-color': '#1d2821',
      '--surface-soft': '#1d2821',
      '--text-primary': '#e5ede6',
      '--text-color': '#e5ede6',
      '--text-secondary': '#a2afa5',
      '--light-text': '#a2afa5',
      '--border-color': '#303e33',
      '--primary-color': '#a9d690',
      '--accent-color': '#a9d690',
      '--accent-rgb': '169, 214, 144',
      '--accent-hover': '#b7df9c',
      '--hover-color': '#1d2821',
      '--active-color': '#2a3d2c',
      '--on-accent-color': '#142b1a',
      '--focus-ring-color': '#518de0',
      '--shadow-color': 'rgba(0, 0, 0, 0.4)',
      '--elevated-shadow': '0 20px 70px rgba(0, 0, 0, 0.4)',
      '--overlay-color': 'rgba(0, 0, 0, 0.5)',
      '--meter-color': '#92b577',
      '--avatar-background': '#2a3d2c',
      '--avatar-color': '#a9d690',
      '--duck-orange': '#b7df9c',
      '--duck-orange-rgb': '183, 223, 156',
      '--duck-orange-light': '#a9d690',
      '--duck-black': '#e5ede6',
      '--duck-gray': '#101712',
      '--duck-white': '#18201b',
      '--duck-yellow': '#2a3d2c',
      '--dark-button-text': '#142b1a',
      '--dark-input-bg': '#1d2821',
      '--dark-border': '#303e33',
      '--compose-toolbar-bg': '#1d2821',
      '--compose-quote-bg': '#1d2821',
      '--compose-quote-border': '#a9d690',
    },
    fontFamily: PURE_EMAIL_FONT,
    layout: { navRail: 'labeled', workspace: 'card' },
    lightOverlay: {
      primary: '#145b47',
      primaryLight: '#e7f0e2',
      primaryDark: '#145b47',
      onPrimary: '#ffffff',
      primaryGlow: 'rgba(22, 53, 34, 0.18)',
      secondary: '#f7f9f6',
      accent: '#145b47',
      accentLight: '#e7f0e2',
      accentDark: '#0b4535',
      background: '#fbfcf9',
      surface: '#ffffff',
      border: '#e1e7df',
      text: { primary: '#172e29', secondary: '#586962', disabled: '#9aa59d' },
      gray: {
        50: '#ffffff',
        100: '#f7f9f6',
        200: '#f4f6f3',
        300: '#e1e7df',
        400: '#c5cfc6',
        500: '#94a097',
        600: '#586962',
        700: '#4d5c53',
        800: '#33463c',
        900: '#172e29',
      },
      brand: {
        duckOrange: '#145b47',
        duckOrangeLight: '#145b47',
        duckYellow: '#e7f0e2',
        duckBlack: '#172e29',
        duckGray: '#f4f6f3',
        duckWhite: '#ffffff',
      },
    },
    darkOverlay: {
      // Light green button with dark text; hover and pressed move to the accent green.
      primary: '#b7df9c',
      primaryLight: '#2a3d2c',
      primaryDark: '#a9d690',
      onPrimary: '#142b1a',
      primaryGlow: 'rgba(0, 0, 0, 0.4)',
      secondary: '#1d2821',
      accent: '#a9d690',
      accentLight: '#2a3d2c',
      accentDark: '#b7df9c',
      background: '#101712',
      surface: '#18201b',
      surfaceHover: '#1d2821',
      track: '#303e33',
      border: '#303e33',
      text: { primary: '#e5ede6', secondary: '#a2afa5', disabled: '#6f7d73' },
      gray: {
        50: '#e5ede6',
        100: '#1d2821',
        200: '#101712',
        300: '#303e33',
        400: '#46564a',
        500: '#6f7d73',
        600: '#a2afa5',
        700: '#c3cdc5',
        800: '#d6dfd8',
        900: '#e5ede6',
      },
      brand: {
        duckOrange: '#b7df9c',
        duckOrangeLight: '#b7df9c',
        duckYellow: '#2a3d2c',
        duckBlack: '#e5ede6',
        duckGray: '#101712',
        duckWhite: '#18201b',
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
      onPrimary: '#FFFFFF',
      primaryGradientStart: '#0f766e',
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
      onPrimary: '#FFFFFF',
      primaryGradientStart: '#2563eb',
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
