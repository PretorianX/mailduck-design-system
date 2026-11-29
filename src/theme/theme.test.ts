import { lightTheme } from './theme';

describe('lightTheme', () => {
  it('uses the Apricot Slate palette', () => {
    expect(lightTheme.colors.primary).toBe('#DC7A2A');
    expect(lightTheme.colors.background).toBe('#FBF8F3');
    expect(lightTheme.colors.text.primary).toBe('#2B2F34');
    expect(lightTheme.colors.border).toBe('#DDD6CC');
  });
});
