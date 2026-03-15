import { ReactNode, useState } from 'react';
import styled from 'styled-components';
import { adaptiveColor } from '../../theme/helpers';

export interface SideMenuItem {
  id: string;
  icon?: ReactNode;
  label: string;
  badge?: ReactNode;
  action?: ReactNode;
  children?: SideMenuItem[];
}

export interface SideMenuProps {
  items: SideMenuItem[];
  activeId?: string;
  onSelect: (id: string) => void;
  header?: ReactNode;
  defaultExpandedIds?: string[];
}

const StyledNav = styled.nav`
  width: 260px;
  height: 100%;
  display: flex;
  flex-direction: column;
  background: ${({ theme }) => theme.colors.surface};
  overflow-y: auto;
  padding: ${({ theme }) => theme.spacing.lg} ${({ theme }) => theme.spacing.md};
  border-right: 1px solid
    ${({ theme }) =>
      adaptiveColor(theme, 'rgba(0,0,0,0.06)', 'rgba(255,255,255,0.06)')};
`;

const HeaderSlot = styled.div`
  padding: 0 ${({ theme }) => theme.spacing.xs} ${({ theme }) => theme.spacing.lg};
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.sm};
`;

const ItemsList = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.xs};
`;

const ItemButton = styled.button<{
  $active: boolean;
  $isChild?: boolean;
}>`
  display: flex;
  align-items: center;
  width: 100%;
  padding: ${({ $isChild, theme }) =>
    $isChild ? `6px ${theme.spacing.md}` : `${theme.spacing.sm} ${theme.spacing.md}`};
  gap: 10px;
  border: none;
  background: transparent;
  cursor: pointer;
  border-radius: ${({ theme }) => theme.borderRadius.lg};
  font-family: ${({ theme }) => theme.typography.fontFamily.sans};
  font-size: ${({ theme, $isChild }) =>
    $isChild ? theme.typography.fontSize.sm : theme.typography.fontSize.sm};
  font-weight: ${({ theme, $active }) =>
    $active ? theme.typography.fontWeight.bold : theme.typography.fontWeight.medium};
  color: ${({ theme, $active }) =>
    $active ? '#fff' : theme.colors.text.primary};
  transition: all 0.15s ease;

  ${({ $active, theme }) =>
    $active &&
    `
    background: ${theme.colors.primary};
  `}

  &:hover {
    background: ${({ theme, $active }) =>
      $active
        ? theme.colors.primaryDark
        : adaptiveColor(theme, 'rgba(0,0,0,0.04)', 'rgba(255,255,255,0.06)')};
  }

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.colors.accent};
    outline-offset: 2px;
  }
`;

const ChildItemButton = styled(ItemButton)<{ $activeChild: boolean }>`
  padding: 6px ${({ theme }) => theme.spacing.md};

  ${({ $activeChild, theme }) =>
    $activeChild &&
    `
    background: ${adaptiveColor(theme, 'rgba(255,107,0,0.06)', 'rgba(255,107,0,0.1)')} !important;
    color: ${theme.colors.primary} !important;
    font-weight: ${theme.typography.fontWeight.bold} !important;
  `}

  &:hover {
    background: ${({ theme, $activeChild }) =>
      $activeChild
        ? adaptiveColor(theme, 'rgba(255,107,0,0.06)', 'rgba(255,107,0,0.1)')
        : adaptiveColor(theme, 'rgba(0,0,0,0.04)', 'rgba(255,255,255,0.06)')} !important;
  }
`;

const IconSlot = styled.span<{ $active: boolean }>`
  width: 20px;
  height: 20px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: ${({ $active }) => ($active ? 1 : 0.7)};
`;

const LabelSlot = styled.span`
  flex: 1;
  text-align: left;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

const BadgeSlot = styled.span`
  flex-shrink: 0;
`;

const ActionSlot = styled.span`
  flex-shrink: 0;
`;

const Chevron = styled.span<{ $expanded: boolean }>`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 16px;
  height: 16px;
  transform: rotate(${({ $expanded }) => ($expanded ? 90 : 0)}deg);
  transition: transform ${({ theme }) => theme.transitions.fast};
  font-size: 12px;
  line-height: 1;
`;

const ChildrenWrapper = styled.div`
  padding-left: 36px;
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.xs};
`;

function hasActiveChild(items: SideMenuItem[], activeId?: string): boolean {
  if (!activeId) return false;
  return items.some(
    (item) =>
      item.id === activeId ||
      (item.children && hasActiveChild(item.children, activeId))
  );
}

export function SideMenu({
  items,
  activeId,
  onSelect,
  header,
  defaultExpandedIds = [],
}: SideMenuProps) {
  const [expandedIds, setExpandedIds] = useState<Set<string>>(
    () => new Set(defaultExpandedIds)
  );

  const toggleExpanded = (id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  return (
    <StyledNav role="navigation" aria-label="Sidebar">
      {header && <HeaderSlot>{header}</HeaderSlot>}
      <ItemsList>
        {items.map((item) => {
          const hasChildren = item.children && item.children.length > 0;
          const isExpanded = expandedIds.has(item.id);
          const isParentActive = activeId === item.id;
          const isChildActive =
            hasChildren && hasActiveChild(item.children!, activeId);

          if (hasChildren) {
            return (
              <div key={item.id}>
                <ItemButton
                  type="button"
                  $active={isParentActive}
                  $isChild={false}
                  aria-label={item.label}
                  aria-expanded={isExpanded}
                  aria-current={isParentActive ? 'page' : undefined}
                  onClick={() => toggleExpanded(item.id)}
                >
                  {item.icon && (
                    <IconSlot $active={isParentActive}>{item.icon}</IconSlot>
                  )}
                  <LabelSlot>{item.label}</LabelSlot>
                  {item.badge && <BadgeSlot>{item.badge}</BadgeSlot>}
                  <ActionSlot>
                    <Chevron $expanded={isExpanded}>▸</Chevron>
                  </ActionSlot>
                </ItemButton>
                {isExpanded && (
                  <ChildrenWrapper>
                    {item.children!.map((child) => {
                      const isChildItemActive = activeId === child.id;
                      return (
                        <ChildItemButton
                          key={child.id}
                          type="button"
                          $active={false}
                          $activeChild={isChildItemActive}
                          $isChild
                          aria-label={child.label}
                          aria-current={isChildItemActive ? 'page' : undefined}
                          onClick={(e) => {
                            e.stopPropagation();
                            onSelect(child.id);
                          }}
                        >
                          {child.icon && (
                            <IconSlot $active={isChildItemActive}>
                              {child.icon}
                            </IconSlot>
                          )}
                          <LabelSlot>{child.label}</LabelSlot>
                          {child.badge && <BadgeSlot>{child.badge}</BadgeSlot>}
                          {child.action && (
                            <ActionSlot
                              onClick={(e) => e.stopPropagation()}
                            >
                              {child.action}
                            </ActionSlot>
                          )}
                        </ChildItemButton>
                      );
                    })}
                  </ChildrenWrapper>
                )}
              </div>
            );
          }

          return (
            <ItemButton
              key={item.id}
              type="button"
              $active={isParentActive}
              $isChild={false}
              aria-label={item.label}
              aria-current={isParentActive ? 'page' : undefined}
              onClick={() => onSelect(item.id)}
            >
              {item.icon && (
                <IconSlot $active={isParentActive}>{item.icon}</IconSlot>
              )}
              <LabelSlot>{item.label}</LabelSlot>
              {item.badge && <BadgeSlot>{item.badge}</BadgeSlot>}
              {item.action && <ActionSlot>{item.action}</ActionSlot>}
            </ItemButton>
          );
        })}
      </ItemsList>
    </StyledNav>
  );
}
