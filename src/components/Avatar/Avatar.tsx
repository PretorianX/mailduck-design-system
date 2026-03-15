import styled, { css } from 'styled-components';

export type AvatarSize = 'sm' | 'md' | 'lg';

export interface AvatarProps {
  name: string;
  src?: string;
  size?: AvatarSize;
}

const sizeStyles = {
  sm: css`
    width: 24px;
    height: 24px;
    font-size: 11px;
  `,
  md: css`
    width: 32px;
    height: 32px;
    font-size: 14px;
  `,
  lg: css`
    width: 40px;
    height: 40px;
    font-size: 16px;
  `,
};

const AvatarContainer = styled.span<{ $size: AvatarSize }>`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  overflow: hidden;
  background: ${({ theme }) => theme.colors.brand.duckOrange};
  color: #ffffff;
  font-weight: ${({ theme }) => theme.typography.fontWeight.bold};
  flex-shrink: 0;

  ${({ $size }) => sizeStyles[$size]}
`;

const AvatarImage = styled.img`
  width: 100%;
  height: 100%;
  object-fit: cover;
`;

function getInitial(name: string): string {
  return name.charAt(0).toUpperCase();
}

export function Avatar({ name, src, size = 'md' }: AvatarProps) {
  if (src) {
    return (
      <AvatarContainer $size={size}>
        <AvatarImage src={src} alt={name} />
      </AvatarContainer>
    );
  }

  return (
    <AvatarContainer $size={size} role="img" aria-label={name}>
      {getInitial(name)}
    </AvatarContainer>
  );
}
