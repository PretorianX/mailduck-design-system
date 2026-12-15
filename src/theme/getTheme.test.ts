import { getTheme, isThemeSchemeId, THEME_SCHEME_IDS } from './getTheme';
import { buildSchemeCss, schemeCssFor } from './schemes';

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
    expect(theme.colors.primary).toBe('#145b47');
    expect(theme.colors.onPrimary).toBe('#ffffff');
    expect(theme.colors.primaryLight).toBe('#e7f0e2');
    expect(theme.colors.background).toBe('#fbfcf9');
    expect(theme.colors.surface).toBe('#ffffff');
    expect(theme.colors.text.primary).toBe('#172e29');
    expect(theme.colors.gray[200]).toBe('#f4f6f3');
    expect(theme.colors.brand.duckOrange).toBe('#145b47');
  });

  it('applies pure-email dark palette with dark text on the light button', () => {
    const theme = getTheme('pure-email', 'dark');
    expect(theme.mode).toBe('dark');
    expect(theme.colors.primary).toBe('#b7df9c');
    expect(theme.colors.onPrimary).toBe('#142b1a');
    expect(theme.colors.primaryDark).toBe('#a9d690');
    expect(theme.colors.background).toBe('#101712');
    expect(theme.colors.surface).toBe('#18201b');
    expect(theme.colors.text.primary).toBe('#e5ede6');
  });

  it('gives pure-email the labeled rail, the card workspace and the system font', () => {
    const theme = getTheme('pure-email', 'light');
    expect(theme.layout).toEqual({ navRail: 'labeled', workspace: 'card' });
    expect(theme.typography.fontFamily.sans).toContain('-apple-system');
    expect(theme.typography.fontFamily.sans).not.toContain('Google Sans');
  });

  it('uses a light card for Duck 2.0 in light mode', () => {
    const theme = getTheme('duck2', 'light');
    expect(theme.colors.background).toBe('#f5f7fa');
    expect(theme.colors.surface).toBe('#ffffff');
    expect(theme.colors.text.primary).toBe('#34485e');
    expect(theme.colors.text.secondary).toBe('#6b7c93');
    expect(theme.colors.primary).toBe('#f4a261');
    expect(theme.colors.primaryDark).toBe('#b45309');
  });

  it('publishes light CSS variables for Duck 2.0 light mode', () => {
    const css = schemeCssFor('duck2', 'light');
    expect(css['--bg-color']).toBe('#f5f7fa');
    expect(css['--card-background']).toBe('#ffffff');
    expect(css['--text-color']).toBe('#34485e');
    expect(css['--light-text']).toBe('#6b7c93');
  });

  it('publishes the night palette for Duck 2.0 dark mode', () => {
    const css = schemeCssFor('duck2', 'dark');
    expect(css['--bg-color']).toBe('#0d1b2a');
    expect(css['--card-background']).toBe('#1b263b');
    expect(css['--text-color']).toBe('#ccd6e0');
    const sheet = buildSchemeCss();
    expect(sheet).toContain("[data-theme='dark'][data-scheme='duck2']");
    expect(sheet).toContain('--bg-color: #0d1b2a');
  });

  it('keeps the night palette for Duck 2.0 in dark mode', () => {
    const theme = getTheme('duck2', 'dark');
    expect(theme.colors.background).toBe('#0d1b2a');
    expect(theme.colors.surface).toBe('#1b263b');
    expect(theme.colors.text.primary).toBe('#ccd6e0');
  });

  it('keeps white text on primary, the compact rail and the flush workspace elsewhere', () => {
    for (const id of ['duck', 'duck2', 'paper', 'mono'] as const) {
      for (const mode of ['light', 'dark'] as const) {
        const theme = getTheme(id, mode);
        expect(theme.colors.onPrimary).toBe('#FFFFFF');
        expect(theme.colors.primaryGlow).toBe('rgba(220, 122, 42, 0.25)');
        expect(theme.layout).toEqual({ navRail: 'compact', workspace: 'flush' });
        expect(theme.typography.fontFamily.sans).toContain('Google Sans');
      }
    }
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
