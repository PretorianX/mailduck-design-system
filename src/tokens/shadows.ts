export const shadows = {
  sm: '0 1px 5px rgba(0, 0, 0, 0.1)',
  md: '0 2px 10px rgba(0, 0, 0, 0.1)',
  lg: '0 10px 30px rgba(0, 0, 0, 0.12)',
  xl: '0 12px 28px rgba(0, 0, 0, 0.15)',
  '2xl': '0 18px 40px rgba(0, 0, 0, 0.2)',
  none: 'none',
} as const;

export const shadowsDark = {
  sm: '0 1px 5px rgba(0, 0, 0, 0.3)',
  md: '0 2px 10px rgba(0, 0, 0, 0.4)',
  lg: '0 10px 30px rgba(0, 0, 0, 0.5)',
  xl: '0 12px 28px rgba(0, 0, 0, 0.6)',
  '2xl': '0 18px 40px rgba(0, 0, 0, 0.7)',
  none: 'none',
} as const;

export type Shadows = typeof shadows;
