import { isThemeSchemeId, type ThemeSchemeId } from '../src/theme/schemes';

export function storyScheme(
  value: unknown,
  fallback: ThemeSchemeId,
): ThemeSchemeId {
  return isThemeSchemeId(value) ? value : fallback;
}
