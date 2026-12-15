import { render } from '@testing-library/react';
import { iconRegistry } from './index';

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
