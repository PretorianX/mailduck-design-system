import { render } from '@testing-library/react';
import { CopyIcon, CodeIcon, GripVerticalIcon, iconRegistry } from './Icons';

describe('Sieve and utility icons', () => {
  it('renders GripVerticalIcon as an svg', () => {
    const { container } = render(<GripVerticalIcon />);
    expect(container.querySelector('svg')).toBeInTheDocument();
  });

  it('renders CopyIcon and CodeIcon as svgs', () => {
    const { container: c1 } = render(<CopyIcon />);
    const { container: c2 } = render(<CodeIcon />);
    expect(c1.querySelector('svg')).toBeInTheDocument();
    expect(c2.querySelector('svg')).toBeInTheDocument();
  });

  it('exposes sieve icons through iconRegistry', () => {
    expect(iconRegistry.GripVertical).toBe(GripVerticalIcon);
    expect(iconRegistry.Copy).toBe(CopyIcon);
    expect(iconRegistry.Code).toBe(CodeIcon);
  });
});
