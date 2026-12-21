import { contrastRatio, WCAG_AA_NON_TEXT, WCAG_AA_NORMAL } from './contrast';
import { darkTheme, lightTheme } from './theme';
import { getTheme } from './getTheme';
import type { Theme } from './theme';

function isWhite(color: string): boolean {
  const value = color.trim().toLowerCase();
  return value === '#fff' || value === '#ffffff';
}

function primaryButtonFills(theme: Theme): string[] {
  const normal = [theme.colors.primaryGradientStart, theme.colors.primary];
  if (isWhite(theme.colors.onPrimary)) {
    return [...normal, theme.colors.primaryDark];
  }
  return normal;
}

function assertPrimaryContrast(theme: Theme) {
  const text = theme.colors.onPrimary;
  for (const fill of primaryButtonFills(theme)) {
    expect(contrastRatio(text, fill)).toBeGreaterThanOrEqual(WCAG_AA_NORMAL);
  }
}

describe('contrastRatio', () => {
  it('returns 21 for black on white', () => {
    expect(contrastRatio('#000000', '#FFFFFF')).toBeCloseTo(21, 5);
  });

  it('returns 1 for identical colours', () => {
    expect(contrastRatio('#DC7A2A', '#DC7A2A')).toBeCloseTo(1, 5);
  });
});

describe('primary button WCAG AA contrast', () => {
  it('meets 4.5:1 for light theme normal, hover and active fills', () => {
    assertPrimaryContrast(lightTheme);
  });

  it('meets 4.5:1 for dark theme normal, hover and active fills', () => {
    assertPrimaryContrast(darkTheme);
  });

  it('meets 4.5:1 for every supported scheme in both modes', () => {
    for (const scheme of ['duck', 'duck2', 'paper', 'mono', 'pure-email'] as const) {
      for (const mode of ['light', 'dark'] as const) {
        assertPrimaryContrast(getTheme(scheme, mode));
      }
    }
  });
});

describe('admin primitive WCAG contrast', () => {
  it('keeps muted text at 4.5:1 on surface, track and header backgrounds', () => {
    for (const scheme of ['duck', 'duck2', 'paper', 'mono', 'pure-email'] as const) {
      for (const mode of ['light', 'dark'] as const) {
        const theme = getTheme(scheme, mode);
        const headerBg =
          mode === 'light' ? theme.colors.gray[100] : theme.colors.surface;
        expect(
          contrastRatio(theme.colors.text.muted, theme.colors.surface),
        ).toBeGreaterThanOrEqual(WCAG_AA_NORMAL);
        expect(
          contrastRatio(theme.colors.text.muted, theme.colors.track),
        ).toBeGreaterThanOrEqual(WCAG_AA_NORMAL);
        expect(
          contrastRatio(theme.colors.text.muted, headerBg),
        ).toBeGreaterThanOrEqual(WCAG_AA_NORMAL);
        expect(
          contrastRatio(theme.colors.text.muted, theme.colors.background),
        ).toBeGreaterThanOrEqual(WCAG_AA_NORMAL);
      }
    }
  });

  it('keeps the default meter fill at 3:1 against the track', () => {
    for (const scheme of ['duck', 'duck2', 'paper', 'mono', 'pure-email'] as const) {
      for (const mode of ['light', 'dark'] as const) {
        const theme = getTheme(scheme, mode);
        expect(
          contrastRatio(theme.colors.meterFill, theme.colors.track),
        ).toBeGreaterThanOrEqual(WCAG_AA_NON_TEXT);
      }
    }
  });
});
