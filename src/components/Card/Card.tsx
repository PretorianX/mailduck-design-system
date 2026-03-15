import { HTMLAttributes, ReactNode } from 'react';
import styled, { css } from 'styled-components';
import { adaptiveColor } from '../../theme/helpers';

export type CardVariant = 'default' | 'elevated';

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: CardVariant;
  padding?: 'sm' | 'md' | 'lg';
  children: ReactNode;
}

const variantStyles = {
  default: css`
    box-shadow:
      0 1px 3px rgba(0, 0, 0, 0.04),
      0 1px 2px rgba(0, 0, 0, 0.02);
    border: 1px solid ${({ theme }) =>
      adaptiveColor(theme, 'rgba(0, 0, 0, 0.04)', 'rgba(255, 255, 255, 0.06)')};
  `,
  elevated: css`
    box-shadow:
      0 4px 6px -1px rgba(0, 0, 0, 0.07),
      0 2px 4px -1px rgba(0, 0, 0, 0.04);
    border: 1px solid ${({ theme }) =>
      adaptiveColor(theme, 'rgba(0, 0, 0, 0.02)', 'rgba(255, 255, 255, 0.04)')};

    &:hover {
      box-shadow:
        0 8px 16px -2px rgba(0, 0, 0, 0.08),
        0 4px 6px -1px rgba(0, 0, 0, 0.04);
    }
  `,
};

const paddingMap = {
  sm: css`
    padding: ${({ theme }) => theme.spacing.md};
  `,
  md: css`
    padding: ${({ theme }) => theme.spacing.lg};
  `,
  lg: css`
    padding: ${({ theme }) => theme.spacing.xl};
  `,
};

const StyledCard = styled.div<{
  $variant: CardVariant;
  $padding: 'sm' | 'md' | 'lg';
}>`
  background: ${({ theme }) => theme.colors.surface};
  border-radius: ${({ theme }) => theme.borderRadius.xl};
  transition: box-shadow 0.25s ease, transform 0.25s ease;

  ${({ $variant }) => variantStyles[$variant]}
  ${({ $padding }) => paddingMap[$padding]}
`;

export function Card({
  variant = 'default',
  padding = 'md',
  children,
  ...props
}: CardProps) {
  return (
    <StyledCard $variant={variant} $padding={padding} {...props}>
      {children}
    </StyledCard>
  );
}
