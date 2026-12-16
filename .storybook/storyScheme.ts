import { isThemeSchemeId, type ThemeSchemeId } from '../src/theme/schemes';
import type { ThemeMode } from '../src/theme/getTheme';

export function storyScheme(
  value: unknown,
  fallback: ThemeSchemeId,
): ThemeSchemeId {
  return isThemeSchemeId(value) ? value : fallback;
}

export function storyAppearance(globals: { scheme?: unknown; theme?: unknown } | undefined): {
  scheme: ThemeSchemeId;
  theme: ThemeMode;
} {
  return {
    scheme: storyScheme(globals?.scheme, 'duck'),
    theme: globals?.theme === 'dark' ? 'dark' : 'light',
  };
}
