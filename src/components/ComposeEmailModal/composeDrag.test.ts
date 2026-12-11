import { canStartComposeDrag, clampDragOffset, dragFrame } from './composeDrag';

describe('compose drag', () => {
  it('keeps the dialog inside the viewport', () => {
    const frame = dragFrame({ left: 100, top: 80, width: 200, height: 100 }, { x: 0, y: 0 });
    expect(clampDragOffset({ x: 5000, y: -500 }, frame, { width: 400, height: 300 })).toEqual({
      x: 100,
      y: -80,
    });
  });

  it('does not start a drag from a field', () => {
    const input = document.createElement('input');
    const header = document.createElement('div');
    header.appendChild(input);
    expect(canStartComposeDrag(input)).toBe(false);
    expect(canStartComposeDrag(header)).toBe(true);
  });
});
