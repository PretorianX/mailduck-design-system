import { storyScheme } from './storyScheme';

test('keeps a toolbar scheme, including pure-email', () => {
  expect(storyScheme('pure-email', 'duck2')).toBe('pure-email');
  expect(storyScheme('paper', 'duck')).toBe('paper');
  expect(storyScheme('other', 'duck')).toBe('duck');
});
