import { ReactNode } from 'react';
import styled, { css, useTheme } from 'styled-components';
import { adaptiveColor } from '../../theme/helpers';

export interface NavRailItem {
  id: string;
  icon: ReactNode;
  label: string;
}

/** A control that is not a module, such as a theme switch. Shown at the bottom of the rail. */
export interface NavRailAction {
  id: string;
  icon: ReactNode;
  /** Visible in the labeled rail, the accessible name in both. Pass translated text. */
  label: string;
  onSelect: () => void;
  /** Set for a toggle; rendered as `aria-pressed`. */
  pressed?: boolean;
}

/** `compact`: icon-only, 56px. `labeled`: 76px with the label under each icon. */
export type NavRailVariant = 'compact' | 'labeled';

export interface NavRailProps {
  items: NavRailItem[];
  activeId?: string;
  onSelect: (id: string) => void;
  logo?: ReactNode;
  /** Defaults to the active scheme's choice (`theme.layout.navRail`), which is `compact` unless a scheme says otherwise. */
  variant?: NavRailVariant;
  /** Controls pinned to the bottom of the rail. */
  actions?: NavRailAction[];
  /** Accessible name of the rail. Defaults to "Main navigation"; pass translated text. */
  ariaLabel?: string;
}

const StyledNav = styled.nav<{ $variant: NavRailVariant }>`
  height: 100%;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  align-items: center;
  color: ${({ theme }) => theme.colors.text.primary};
  border-right: 1px solid ${({ theme }) => theme.colors.border};

  ${({ $variant }) =>
    $variant === 'labeled'
      ? css`
          width: 76px;
          padding: 22px ${({ theme }) => theme.spacing.sm} ${({ theme }) => theme.spacing.md};
          gap: ${({ theme }) => theme.spacing.md};
          background: ${({ theme }) => theme.colors.background};
        `
      : css`
          width: 56px;
          padding: ${({ theme }) => theme.spacing.md} 0;
          gap: ${({ theme }) => theme.spacing.xs};
          background: ${({ theme }) =>
            adaptiveColor(theme, theme.colors.gray[200], theme.colors.surface)};
        `}
`;

const LogoSlot = styled.div<{ $variant: NavRailVariant }>`
  width: 40px;
  height: 40px;
  margin-bottom: ${({ theme, $variant }) =>
    $variant === 'labeled' ? theme.spacing.lg : theme.spacing.md};
  display: flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 auto;
`;

const StyledButton = styled.button<{ $active: boolean; $variant: NavRailVariant }>`
  border: 1px solid
    ${({ theme, $active }) =>
      $active
        ? adaptiveColor(theme, theme.colors.primaryDark, theme.colors.primary)
        : 'transparent'};
  background: ${({ theme, $active }) =>
    $active
      ? adaptiveColor(theme, theme.colors.primaryLight, 'rgba(220, 122, 42, 0.16)')
      : 'transparent'};
  color: ${({ theme, $active }) =>
    $active
      ? adaptiveColor(theme, theme.colors.onPrimary, theme.colors.text.primary)
      : theme.colors.text.secondary};
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 auto;
  transition: all ${({ theme }) => theme.transitions.normal};

  ${({ $variant }) =>
    $variant === 'labeled'
      ? css`
          width: 100%;
          min-height: 54px;
          padding: ${({ theme }) => theme.spacing.xs} 0;
          flex-direction: column;
          gap: ${({ theme }) => theme.spacing.xs};
          border-radius: ${({ theme }) => theme.borderRadius.xl};
          font-family: ${({ theme }) => theme.typography.fontFamily.sans};
          font-size: 10px;
          line-height: ${({ theme }) => theme.typography.lineHeight.tight};
        `
      : css`
          width: 40px;
          height: 40px;
          border-radius: ${({ theme }) => theme.borderRadius.lg};
        `}

  &:hover {
    background: ${({ theme, $active, $variant }) =>
      $active || $variant === 'labeled'
        ? adaptiveColor(theme, theme.colors.primaryLight, 'rgba(220, 122, 42, 0.16)')
        : adaptiveColor(theme, 'rgba(255,255,255,0.62)', 'rgba(255,255,255,0.06)')};
  }

  &:focus-visible {
    outline: 3px solid ${({ theme }) => adaptiveColor(theme, theme.colors.primaryDark, theme.colors.primary)};
    outline-offset: 2px;
  }
`;

const IconContainer = styled.span`
  width: 20px;
  height: 20px;
  display: flex;
  align-items: center;
  justify-content: center;

  svg {
    color: currentColor;
  }
`;

const Label = styled.span`
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

const Actions = styled.div<{ $variant: NavRailVariant }>`
  margin-top: auto;
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: ${({ theme, $variant }) =>
    $variant === 'labeled' ? theme.spacing.md : theme.spacing.xs};
`;

export function NavRail({
  items,
  activeId,
  onSelect,
  logo,
  variant: variantProp,
  actions,
  ariaLabel = 'Main navigation',
}: NavRailProps) {
  const theme = useTheme();
  const variant: NavRailVariant = variantProp ?? theme?.layout?.navRail ?? 'compact';
  const labeled = variant === 'labeled';

  return (
    <StyledNav role="navigation" aria-label={ariaLabel} $variant={variant} data-variant={variant}>
      {logo && <LogoSlot $variant={variant}>{logo}</LogoSlot>}
      {items.map((item) => {
        const isActive = activeId === item.id;
        return (
          <StyledButton
            key={item.id}
            type="button"
            $active={isActive}
            $variant={variant}
            aria-label={labeled ? undefined : item.label}
            aria-current={isActive ? 'page' : undefined}
            onClick={() => onSelect(item.id)}
          >
            <IconContainer aria-hidden={labeled ? true : undefined}>{item.icon}</IconContainer>
            {labeled ? <Label>{item.label}</Label> : null}
          </StyledButton>
        );
      })}
      {actions && actions.length > 0 ? (
        <Actions $variant={variant}>
          {actions.map((action) => (
            <StyledButton
              key={action.id}
              type="button"
              $active={false}
              $variant={variant}
              aria-label={labeled ? undefined : action.label}
              aria-pressed={action.pressed}
              onClick={action.onSelect}
            >
              <IconContainer aria-hidden={labeled ? true : undefined}>{action.icon}</IconContainer>
              {labeled ? <Label>{action.label}</Label> : null}
            </StyledButton>
          ))}
        </Actions>
      ) : null}
    </StyledNav>
  );
}
