export const colors = {
  primary: '#FF6B00',
  primaryLight: '#FF8C3A',
  primaryDark: '#CC5500',

  secondary: '#1A1A2E',
  secondaryLight: '#2D2D44',
  secondaryDark: '#0F0F1A',

  accent: '#4ECDC4',
  accentLight: '#7EDDD6',
  accentDark: '#36B0A8',

  error: '#E74C3C',
  errorLight: '#FEF2F2',
  errorBorder: '#FECACA',
  success: '#2ECC71',
  successLight: '#F0FDF4',
  successBorder: '#BBF7D0',
  warning: '#F39C12',
  warningLight: '#FFFBEB',
  warningBorder: '#FDE68A',
  info: '#4A90E2',
  infoLight: '#EFF6FF',
  infoBorder: '#BFDBFE',

  brand: {
    duckOrange: '#F7941D',
    duckOrangeLight: '#FFA940',
    duckYellow: '#FFDE59',
    duckBlack: '#222222',
    duckGray: '#F0F0F0',
    duckWhite: '#FFFFFF',
  },

  danger: {
    subtle: 'rgba(255, 86, 86, 0.08)',
    light: 'rgba(255, 86, 86, 0.35)',
    base: 'rgba(255, 86, 86, 0.7)',
    strong: 'rgba(255, 86, 86, 0.85)',
  },

  white: '#FFFFFF',
  black: '#000000',

  gray: {
    50: '#FAFAFA',
    100: '#F5F5F5',
    200: '#EEEEEE',
    300: '#E0E0E0',
    400: '#BDBDBD',
    500: '#9E9E9E',
    600: '#757575',
    700: '#616161',
    800: '#424242',
    900: '#212121',
  },

  overlay: 'rgba(0, 0, 0, 0.55)',

  background: {
    light: '#F0F0F0',
    dark: '#121620',
  },

  surface: {
    light: '#FFFFFF',
    dark: '#1E2635',
  },

  text: {
    light: {
      primary: '#333333',
      secondary: '#666666',
      disabled: '#9E9E9E',
    },
    dark: {
      primary: '#E2E8F0',
      secondary: '#A0AEC0',
      disabled: '#757575',
    },
  },

  border: {
    light: '#DDDDDD',
    dark: '#4A5568',
  },
} as const;

export type Colors = typeof colors;
