import { ReactNode } from 'react';
import styled, { css } from 'styled-components';
import { adaptiveColor } from '../../theme/helpers';

export interface HeaderProps {
  logo: ReactNode;
  nav?: ReactNode;
  actions?: ReactNode;
  sticky?: boolean;
}

const StyledHeader = styled.header<{ $sticky: boolean }>`
  display: flex;
  align-items: center;
  height: 56px;
  padding: 0 ${({ theme }) => theme.spacing.lg};
  background: ${({ theme }) => theme.colors.surface};
  color: ${({ theme }) => theme.colors.text.primary};
  border-bottom: 1px solid
    ${({ theme }) =>
      adaptiveColor(theme, 'rgba(0,0,0,0.06)', 'rgba(255,255,255,0.06)')};
  font-family: ${({ theme }) => theme.typography.fontFamily.sans};

  ${({ $sticky, theme }) =>
    $sticky &&
    css`
      position: sticky;
      top: 0;
      z-index: ${theme.zIndex.sticky};
      backdrop-filter: blur(12px);
      background: ${adaptiveColor(
        theme,
        'rgba(255,255,255,0.85)',
        'rgba(30,38,53,0.85)',
      )};
    `}
`;

const LogoSlot = styled.div`
  display: flex;
  align-items: center;
  flex-shrink: 0;
  gap: ${({ theme }) => theme.spacing.sm};
  font-weight: ${({ theme }) => theme.typography.fontWeight.bold};
  font-size: ${({ theme }) => theme.typography.fontSize.lg};
`;

const Nav = styled.nav`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.md};
  margin-left: ${({ theme }) => theme.spacing.xl};
  flex: 1;
  min-width: 0;

  a {
    color: ${({ theme }) => theme.colors.text.secondary};
    text-decoration: none;
    font-size: ${({ theme }) => theme.typography.fontSize.sm};
    font-weight: ${({ theme }) => theme.typography.fontWeight.medium};
    padding: 6px ${({ theme }) => theme.spacing.sm};
    border-radius: ${({ theme }) => theme.borderRadius.md};
    transition: color 0.15s ease, background 0.15s ease;
    white-space: nowrap;

    &:hover {
      color: ${({ theme }) => theme.colors.text.primary};
      background: ${({ theme }) =>
        adaptiveColor(
          theme,
          'rgba(0,0,0,0.04)',
          'rgba(255,255,255,0.06)',
        )};
    }

    &[aria-current='page'] {
      color: ${({ theme }) => theme.colors.primary};
      font-weight: ${({ theme }) => theme.typography.fontWeight.semibold};
    }
  }
`;

const Spacer = styled.div`
  flex: 1;
  min-width: ${({ theme }) => theme.spacing.md};
`;

const ActionsSlot = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.sm};
  flex-shrink: 0;
`;

export function Header({
  logo,
  nav,
  actions,
  sticky = false,
}: HeaderProps) {
  return (
    <StyledHeader $sticky={sticky}>
      <LogoSlot>{logo}</LogoSlot>
      {nav && <Nav>{nav}</Nav>}
      {!nav && <Spacer />}
      {actions && <ActionsSlot>{actions}</ActionsSlot>}
    </StyledHeader>
  );
}
