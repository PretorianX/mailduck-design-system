import { createRequire } from 'node:module';
import { resolve } from 'node:path';

const loadModule = createRequire(resolve(process.cwd(), 'package.json'));

describe('Storybook HTML snapshot serializer', () => {
  it('formats HTML with the patched htmlparser2 stack', () => {
    const format = loadModule('diffable-html') as (html: string) => string;

    expect(format('<DIV id="a"><span>Hi</span><br></DIV>')).toBe(
      ['', '<DIV id="a">', '  <span>', '    Hi', '  </span>', '  <br>', '</DIV>', ''].join(
        '\n',
      ),
    );
  });
});
