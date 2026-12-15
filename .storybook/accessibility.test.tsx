import { render } from '@testing-library/react';
import axe from 'axe-core';
import { Preview } from './AeloMobilePreview';

jest.mock('./aelo-mobile.css', () => ({}));

// jsdom has no layout engine. Chromium checks color and sizes in test:browser.
it.each(['signIn', 'inbox', 'compose', 'event', 'contacts', 'filter'] as const)(
  'has accessible markup for %s',
  async (initial) => {
    const { container } = render(<Preview ios initial={initial} />);
    const result = await axe.run(container, {
      rules: { 'color-contrast': { enabled: false } },
    });
    expect(
      result.violations.map((v) => ({
        rule: v.id,
        targets: v.nodes.map((n) => n.target),
      })),
    ).toEqual([]);
  },
);
