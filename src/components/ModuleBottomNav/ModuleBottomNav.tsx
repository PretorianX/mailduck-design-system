import { ReactNode } from 'react';
import styled from 'styled-components';
import { media } from '../../tokens/breakpoints';
import { adaptiveColor } from '../../theme/helpers';

export interface ModuleBottomNavItem {
  id: string;
  label: string;
  icon: ReactNode;
}

export interface ModuleBottomNavProps {
  items: ModuleBottomNavItem[];
  activeId?: string;
  onSelect: (id: string) => void;
}

const Nav = styled.nav`
  display: flex;
  flex: 0 0 auto;
  align-items: stretch;
  justify-content: space-around;
  gap: ${({ theme }) => theme.spacing.xs};
  padding: ${({ theme }) => `${theme.spacing.xs} ${theme.spacing.sm}`};
  padding-bottom: calc(${({ theme }) => theme.spacing.xs} + env(safe-area-inset-bottom, 0px));
  background: ${({ theme }) =>
    adaptiveColor(theme, theme.colors.surface, theme.colors.surface)};
  border-top: 1px solid ${({ theme }) => theme.colors.border};
  z-index: ${({ theme }) => theme.zIndex.sticky};

  ${media.desktop} {
    display: none;
  }
`;

const ItemButton = styled.button<{ $active: boolean }>`
  flex: 1 1 0;
  min-width: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2px;
  padding: ${({ theme }) => `${theme.spacing.xs} ${theme.spacing.sm}`};
  border: 0;
  border-radius: ${({ theme }) => theme.borderRadius.lg};
  background: ${({ theme, $active }) =>
    $active ? theme.colors.primaryLight : 'transparent'};
  color: ${({ theme, $active }) =>
    $active ? theme.colors.primaryDark : theme.colors.text.secondary};
  font-family: ${({ theme }) => theme.typography.fontFamily.sans};
  font-size: ${({ theme }) => theme.typography.fontSize.xs};
  font-weight: ${({ theme }) => theme.typography.fontWeight.semibold};
  cursor: pointer;

  &:focus-visible {
    outline: 3px solid ${({ theme }) => theme.colors.primaryLight};
    outline-offset: 2px;
  }
`;

const IconSlot = styled.span`
  width: 22px;
  height: 22px;
  display: inline-flex;
  align-items: center;
  justify-content: center;

  svg {
    color: currentColor;
  }
`;

export function ModuleBottomNav({ items, activeId, onSelect }: ModuleBottomNavProps) {
  return (
    <Nav aria-label="Modules">
      {items.map((item) => {
        const active = item.id === activeId;
        return (
          <ItemButton
            key={item.id}
            type="button"
            $active={active}
            aria-current={active ? 'page' : undefined}
            aria-label={item.label}
            onClick={() => onSelect(item.id)}
          >
            <IconSlot aria-hidden>{item.icon}</IconSlot>
            <span>{item.label}</span>
          </ItemButton>
        );
      })}
    </Nav>
  );
}
