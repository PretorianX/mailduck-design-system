import { createRef } from 'react';
import { render } from '@testing-library/react';
import { iconRegistry } from './index';
import { SearchIcon } from './Icons';

it.each(['InstantMail', 'ShortAddress', 'EnvelopeLock'] as const)(
  'renders %s',
  (name) => {
    const Icon = iconRegistry[name];
    const { container, rerender, getByRole } = render(<Icon />);
    expect(container.querySelector('svg')).toHaveAttribute(
      'aria-hidden',
      'true',
    );
    rerender(<Icon title={name} size={16} />);
    const svg = getByRole('img', { name });
    expect(svg).toHaveAttribute('stroke', 'currentColor');
    expect(svg).toHaveAttribute('width', '16');
  },
);

it('forwards a ref to the icon svg', () => {
  const ref = createRef<SVGSVGElement>();
  const { container } = render(<SearchIcon ref={ref} />);
  expect(ref.current).toBe(container.querySelector('svg'));
});
