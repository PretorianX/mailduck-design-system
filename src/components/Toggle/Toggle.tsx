import { ReactNode } from 'react';
import styled, { css } from 'styled-components';
import { adaptiveColor } from '../../theme/helpers';

export type ToggleSize = 'sm' | 'md';

export interface ToggleProps {
  pressed: boolean;
  onToggle: () => void;
  children: ReactNode;
  size?: ToggleSize;
}

const sizeStyles = {
  sm: css`
    height: 26px;
    font-size: 12px;
    padding: 0 10px;
  `,
  md: css`
    height: 32px;
    font-size: 13px;
    padding: 0 14px;
  `,
};

const StyledToggle = styled.button<{
  $pressed: boolean;
  $size: ToggleSize;
}>`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: 1px solid transparent;
  border-radius: ${({ theme }) => theme.borderRadius.sm};
  font-weight: ${({ theme }) => theme.typography.fontWeight.semibold};
  font-family: ${({ theme }) => theme.typography.fontFamily.sans};
  cursor: pointer;
  transition: all 0.2s ease;

  ${({ $pressed, theme }) =>
    $pressed
      ? css`
          background: ${theme.colors.primary};
          color: ${theme.colors.onPrimary};
          box-shadow: ${theme.shadows.sm};
        `
      : css`
          background: ${adaptiveColor(
            theme,
            theme.colors.surface,
            'rgba(255, 255, 255, 0.06)',
          )};
          color: ${theme.colors.text.secondary};
          border-color: ${theme.colors.border};

          &:hover {
            background: ${adaptiveColor(
              theme,
              theme.colors.primaryLight,
              'rgba(255, 255, 255, 0.1)',
            )};
          }
        `}

  &:focus-visible {
    outline: 3px solid ${({ theme }) => theme.colors.primaryLight};
    outline-offset: 3px;
  }

  ${({ $size }) => sizeStyles[$size]}
`;

export function Toggle({
  pressed,
  onToggle,
  children,
  size = 'md',
}: ToggleProps) {
  return (
    <StyledToggle
      $pressed={pressed}
      $size={size}
      aria-pressed={pressed}
      onClick={onToggle}
    >
      {children}
    </StyledToggle>
  );
}
