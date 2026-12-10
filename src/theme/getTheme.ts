import { darkTheme, lightTheme, type Theme } from './theme';
import {
  DEFAULT_THEME_SCHEME,
  THEME_SCHEME_IDS,
  THEME_SCHEMES,
  isThemeSchemeId,
  type SchemeColorOverlay,
  type ThemeSchemeId,
} from './schemes';

export { THEME_SCHEME_IDS, isThemeSchemeId, DEFAULT_THEME_SCHEME, THEME_SCHEMES };
export type { ThemeSchemeId };

export type ThemeMode = 'light' | 'dark';

export type SchemedTheme = Theme & {
  scheme: ThemeSchemeId;
};

function applyOverlay(base: Theme, overlay?: SchemeColorOverlay): Theme {
  if (!overlay) return base;
  return {
    ...base,
    colors: {
      ...base.colors,
      ...(overlay.primary !== undefined ? { primary: overlay.primary } : {}),
      ...(overlay.primaryLight !== undefined ? { primaryLight: overlay.primaryLight } : {}),
      ...(overlay.primaryDark !== undefined ? { primaryDark: overlay.primaryDark } : {}),
      ...(overlay.onPrimary !== undefined ? { onPrimary: overlay.onPrimary } : {}),
      ...(overlay.primaryGlow !== undefined ? { primaryGlow: overlay.primaryGlow } : {}),
      ...(overlay.secondary !== undefined ? { secondary: overlay.secondary } : {}),
      ...(overlay.accent !== undefined ? { accent: overlay.accent } : {}),
      ...(overlay.accentLight !== undefined ? { accentLight: overlay.accentLight } : {}),
      ...(overlay.accentDark !== undefined ? { accentDark: overlay.accentDark } : {}),
      ...(overlay.background !== undefined ? { background: overlay.background } : {}),
      ...(overlay.surface !== undefined ? { surface: overlay.surface } : {}),
      ...(overlay.border !== undefined ? { border: overlay.border } : {}),
      text: {
        ...base.colors.text,
        ...(overlay.text ?? {}),
      },
      gray: {
        ...base.colors.gray,
        ...(overlay.gray ?? {}),
      },
      brand: {
        ...base.colors.brand,
        ...(overlay.brand ?? {}),
      },
    },
    brand: {
      ...base.brand,
      ...(overlay.brand ?? {}),
    },
  };
}

export function getTheme(scheme: ThemeSchemeId | string, mode: ThemeMode): SchemedTheme {
  const resolved: ThemeSchemeId = isThemeSchemeId(scheme) ? scheme : DEFAULT_THEME_SCHEME;
  const base = mode === 'light' ? lightTheme : darkTheme;
  const def = THEME_SCHEMES[resolved];
  const overlay = mode === 'light' ? def.lightOverlay : def.darkOverlay;
  const themed = applyOverlay(base, overlay);
  return {
    ...themed,
    typography: def.fontFamily
      ? {
          ...themed.typography,
          fontFamily: { ...themed.typography.fontFamily, sans: def.fontFamily },
        }
      : themed.typography,
    layout: def.layout ? { ...themed.layout, ...def.layout } : themed.layout,
    mode,
    scheme: resolved,
  };
}
