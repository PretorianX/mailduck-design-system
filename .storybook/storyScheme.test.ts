import { storyAppearance, storyScheme } from './storyScheme';

test('keeps a toolbar scheme, including pure-email', () => {
  expect(storyScheme('pure-email', 'duck')).toBe('pure-email');
  expect(storyScheme('paper', 'duck')).toBe('paper');
  expect(storyScheme('other', 'duck')).toBe('duck');
});

test('a pure-email toolbar selection is not replaced', () => {
  expect(storyAppearance({ scheme: 'pure-email' })).toEqual({
    scheme: 'pure-email',
    theme: 'light',
  });
  expect(storyAppearance({ scheme: 'pure-email', theme: 'dark' })).toEqual({
    scheme: 'pure-email',
    theme: 'dark',
  });
  expect(storyAppearance(undefined).scheme).toBe('duck');
});
