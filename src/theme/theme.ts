import { colors } from '../tokens/colors';
import { typography } from '../tokens/typography';
import { spacing, borderRadius } from '../tokens/spacing';
import { shadows, shadowsDark } from '../tokens/shadows';
import { transitions } from '../tokens/transitions';
import { zIndex } from '../tokens/zIndex';
import { breakpoints } from '../tokens/breakpoints';

/** How wide layout pieces are drawn. A scheme may change these; components also accept a prop. */
export interface ThemeLayout {
  /** `compact`: icon-only rail. `labeled`: wider rail with a text label under each icon. */
  navRail: 'compact' | 'labeled';
  /** `flush`: module content fills the area. `card`: content sits in a rounded bordered panel. */
  workspace: 'flush' | 'card';
}

export const defaultLayout: ThemeLayout = {
  navRail: 'compact',
  workspace: 'flush',
};

/** Glow under a hovered primary button. */
const PRIMARY_GLOW = 'rgba(220, 122, 42, 0.25)';

const baseTheme = {
  typography,
  layout: defaultLayout,
  spacing,
  borderRadius,
  transitions,
  zIndex,
  breakpoints,
  brand: colors.brand,
};

export const lightTheme = {
  ...baseTheme,
  mode: 'light' as const,
  colors: {
    primary: colors.primary,
    primaryLight: colors.primaryLight,
    primaryDark: colors.primaryDark,
    onPrimary: '#1A120C',
    primaryGradientStart: colors.brand.duckOrangeLight,
    primaryGlow: PRIMARY_GLOW,
    secondary: colors.secondary,
    secondaryLight: colors.secondaryLight,
    secondaryDark: colors.secondaryDark,
    accent: colors.accent,
    accentLight: colors.accentLight,
    accentDark: colors.accentDark,
    error: colors.error,
    errorLight: colors.errorLight,
    errorBorder: colors.errorBorder,
    success: colors.success,
    successLight: colors.successLight,
    successBorder: colors.successBorder,
    warning: colors.warning,
    warningLight: colors.warningLight,
    warningBorder: colors.warningBorder,
    info: colors.info,
    infoLight: colors.infoLight,
    infoBorder: colors.infoBorder,
    danger: colors.danger,
    background: colors.background.light,
    surface: colors.surface.light,
    surfaceHover: colors.gray[100],
    track: colors.gray[200],
    meterFill: colors.primaryDark,
    overlay: colors.overlay,
    text: {
      primary: colors.text.light.primary,
      secondary: colors.text.light.secondary,
      muted: colors.text.light.secondary,
      disabled: colors.text.light.disabled,
    },
    border: colors.border.light,
    gray: colors.gray,
    brand: colors.brand,
  },
  shadows,
};

export const darkTheme = {
  ...baseTheme,
  mode: 'dark' as const,
  colors: {
    primary: colors.primary,
    primaryLight: colors.primaryLight,
    primaryDark: colors.primaryDark,
    onPrimary: '#1A120C',
    primaryGradientStart: colors.brand.duckOrangeLight,
    primaryGlow: PRIMARY_GLOW,
    secondary: colors.secondary,
    secondaryLight: colors.secondaryLight,
    secondaryDark: colors.secondaryDark,
    accent: colors.accent,
    accentLight: colors.accentLight,
    accentDark: colors.accentDark,
    error: colors.error,
    errorLight: '#2D1B1B',
    errorBorder: '#5C2828',
    success: colors.success,
    successLight: '#1B2D1E',
    successBorder: '#285C32',
    warning: colors.warning,
    warningLight: '#2D2A1B',
    warningBorder: '#5C5028',
    info: colors.info,
    infoLight: '#1B222D',
    infoBorder: '#28405C',
    danger: colors.danger,
    background: colors.background.dark,
    surface: colors.surface.dark,
    surfaceHover: colors.gray[800],
    track: colors.gray[800],
    meterFill: colors.primary,
    overlay: colors.overlay,
    text: {
      primary: colors.text.dark.primary,
      secondary: colors.text.dark.secondary,
      muted: colors.text.dark.secondary,
      disabled: colors.text.dark.disabled,
    },
    border: colors.border.dark,
    gray: colors.gray,
    brand: colors.brand,
  },
  shadows: shadowsDark,
};

type LightTheme = typeof lightTheme;
type DarkTheme = typeof darkTheme;

interface ThemeColors {
  primary: string;
  primaryLight: string;
  primaryDark: string;
  /** Text and icons drawn on top of `primary`. */
  onPrimary: string;
  /** First stop of the primary button gradient. */
  primaryGradientStart: string;
  /** Glow under a hovered primary button. */
  primaryGlow: string;
  secondary: string;
  secondaryLight: string;
  secondaryDark: string;
  accent: string;
  accentLight: string;
  accentDark: string;
  error: string;
  errorLight: string;
  errorBorder: string;
  success: string;
  successLight: string;
  successBorder: string;
  warning: string;
  warningLight: string;
  warningBorder: string;
  info: string;
  infoLight: string;
  infoBorder: string;
  danger: LightTheme['colors']['danger'];
  background: string;
  surface: string;
  surfaceHover: string;
  track: string;
  meterFill: string;
  overlay: string;
  text: { primary: string; secondary: string; muted: string; disabled: string };
  border: string;
  gray: Record<keyof LightTheme['colors']['gray'], string>;
  brand: {
    duckOrange: string;
    duckOrangeLight: string;
    duckYellow: string;
    duckBlack: string;
    duckGray: string;
    duckWhite: string;
  };
}

export interface Theme {
  mode: string;
  /** Present when created via getTheme / MailDuckThemeProvider. */
  scheme?: string;
  typography: Omit<LightTheme['typography'], 'fontFamily'> & {
    fontFamily: Record<keyof LightTheme['typography']['fontFamily'], string>;
  };
  layout: ThemeLayout;
  spacing: LightTheme['spacing'];
  borderRadius: LightTheme['borderRadius'];
  transitions: LightTheme['transitions'];
  zIndex: LightTheme['zIndex'];
  breakpoints: LightTheme['breakpoints'];
  brand: ThemeColors['brand'];
  colors: ThemeColors;
  shadows: LightTheme['shadows'] | DarkTheme['shadows'];
}
