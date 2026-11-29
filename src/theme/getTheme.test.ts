import { getTheme, isThemeSchemeId, THEME_SCHEME_IDS } from './getTheme';

describe('getTheme', () => {
  it('keeps duck light as Apricot Slate', () => {
    const theme = getTheme('duck', 'light');
    expect(theme.scheme).toBe('duck');
    expect(theme.mode).toBe('light');
    expect(theme.colors.primary).toBe('#DC7A2A');
    expect(theme.colors.background).toBe('#FBF8F3');
  });

  it('applies pure-email light palette', () => {
    const theme = getTheme('pure-email', 'light');
    expect(theme.scheme).toBe('pure-email');
    expect(theme.colors.primary).toBe('#0d9488');
    expect(theme.colors.background).toBe('#ffffff');
    expect(theme.colors.surface).toBe('#ffffff');
    expect(theme.colors.text.primary).toBe('#111827');
    expect(theme.colors.brand.duckOrange).toBe('#0d9488');
  });

  it('applies pure-email dark palette', () => {
    const theme = getTheme('pure-email', 'dark');
    expect(theme.mode).toBe('dark');
    expect(theme.colors.primary).toBe('#14b8a6');
    expect(theme.colors.background).toBe('#0b1220');
    expect(theme.colors.surface).toBe('#0f172a');
    expect(theme.colors.text.primary).toBe('#e5e7eb');
  });

  it('falls back unknown schemes to duck', () => {
    const theme = getTheme('nope', 'light');
    expect(theme.scheme).toBe('duck');
    expect(theme.colors.primary).toBe('#DC7A2A');
  });
});

describe('scheme ids', () => {
  it('lists all duckwebmail schemes', () => {
    expect(THEME_SCHEME_IDS).toEqual(['duck', 'duck2', 'paper', 'mono', 'pure-email']);
  });

  it('validates scheme ids', () => {
    expect(isThemeSchemeId('pure-email')).toBe(true);
    expect(isThemeSchemeId('nope')).toBe(false);
  });
});
