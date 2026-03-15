import { ButtonHTMLAttributes, ReactNode } from 'react';
import styled, { css } from 'styled-components';
import { adaptiveColor } from '../../theme/helpers';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  children: ReactNode;
}

const sizeStyles = {
  sm: css`
    height: 36px;
    padding: 0 ${({ theme }) => theme.spacing.md};
    font-size: ${({ theme }) => theme.typography.fontSize.sm};
  `,
  md: css`
    height: 44px;
    padding: 0 ${({ theme }) => theme.spacing.xl};
    font-size: ${({ theme }) => theme.typography.fontSize.md};
  `,
  lg: css`
    height: 52px;
    padding: 0 ${({ theme }) => theme.spacing['2xl']};
    font-size: ${({ theme }) => theme.typography.fontSize.lg};
  `,
};

const variantStyles = {
  primary: css`
    background: ${({ theme }) => theme.colors.primary};
    color: #fff;
    box-shadow:
      0 4px 6px -1px rgba(255, 107, 0, 0.3),
      0 2px 4px -1px rgba(255, 107, 0, 0.15);

    &:hover:not(:disabled) {
      background: ${({ theme }) => theme.colors.primaryDark};
      box-shadow:
        0 6px 10px -1px rgba(255, 107, 0, 0.35),
        0 3px 6px -1px rgba(255, 107, 0, 0.2);
      transform: translateY(-1px);
    }

    &:active:not(:disabled) {
      transform: translateY(0);
      box-shadow: 0 2px 4px -1px rgba(255, 107, 0, 0.25);
    }
  `,
  secondary: css`
    background: ${({ theme }) => theme.colors.surface};
    color: ${({ theme }) => theme.colors.text.primary};
    box-shadow:
      0 4px 6px -1px rgba(0, 0, 0, 0.07),
      0 2px 4px -1px rgba(0, 0, 0, 0.04);

    &:hover:not(:disabled) {
      box-shadow:
        0 6px 10px -1px rgba(0, 0, 0, 0.1),
        0 3px 6px -1px rgba(0, 0, 0, 0.06);
      transform: translateY(-1px);
    }

    &:active:not(:disabled) {
      transform: translateY(0);
      box-shadow: 0 2px 4px -1px rgba(0, 0, 0, 0.06);
    }
  `,
  ghost: css`
    background: transparent;
    color: ${({ theme }) => theme.colors.text.primary};
    box-shadow: none;

    &:hover:not(:disabled) {
      background: ${({ theme }) =>
        adaptiveColor(theme, 'rgba(0, 0, 0, 0.04)', 'rgba(255, 255, 255, 0.06)')};
    }

    &:active:not(:disabled) {
      background: ${({ theme }) =>
        adaptiveColor(theme, 'rgba(0, 0, 0, 0.07)', 'rgba(255, 255, 255, 0.1)')};
    }
  `,
  danger: css`
    background: ${({ theme }) => theme.colors.error};
    color: #fff;
    box-shadow:
      0 4px 6px -1px rgba(231, 76, 60, 0.3),
      0 2px 4px -1px rgba(231, 76, 60, 0.15);

    &:hover:not(:disabled) {
      filter: brightness(0.9);
      box-shadow:
        0 6px 10px -1px rgba(231, 76, 60, 0.35),
        0 3px 6px -1px rgba(231, 76, 60, 0.2);
      transform: translateY(-1px);
    }

    &:active:not(:disabled) {
      transform: translateY(0);
      box-shadow: 0 2px 4px -1px rgba(231, 76, 60, 0.25);
    }
  `,
};

const StyledButton = styled.button<{
  $variant: ButtonVariant;
  $size: ButtonSize;
}>`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: ${({ theme }) => theme.spacing.sm};
  font-family: ${({ theme }) => theme.typography.fontFamily.sans};
  font-weight: ${({ theme }) => theme.typography.fontWeight.semibold};
  line-height: 1;
  letter-spacing: 0.01em;
  border: none;
  border-radius: ${({ theme }) => theme.borderRadius.lg};
  cursor: pointer;
  user-select: none;
  transition: all 0.2s ease;

  &:disabled {
    opacity: 0.45;
    cursor: not-allowed;
    transform: none;
    filter: none;
  }

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.colors.accent};
    outline-offset: 2px;
  }

  ${({ $variant }) => variantStyles[$variant]}
  ${({ $size }) => sizeStyles[$size]}
`;

export function Button({
  variant = 'primary',
  size = 'md',
  children,
  ...props
}: ButtonProps) {
  return (
    <StyledButton $variant={variant} $size={size} {...props}>
      {children}
    </StyledButton>
  );
}
