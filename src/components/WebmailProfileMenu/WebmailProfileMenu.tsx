import { useEffect, useId, useRef, useState } from 'react';
import styled from 'styled-components';
import { adaptiveColor } from '../../theme/helpers';

export interface WebmailProfile {
  id: string;
  name: string;
  signedIn?: boolean;
}

export interface WebmailProfileMenuProps {
  activeProfileName: string;
  profiles: WebmailProfile[];
  activeProfileId: string;
  onSelectProfile?: (profileId: string) => void;
  onSettings?: () => void;
  onAbout?: () => void;
  onSignIn?: (profileId: string) => void;
  onSignOut?: (profileId: string) => void;
}

const Wrapper = styled.div`
  position: relative;
  display: inline-flex;
  align-items: center;
  flex-shrink: 0;
`;

const MenuButton = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  border-radius: ${({ theme }) => theme.borderRadius.full};
  background: transparent;
  color: ${({ theme }) => theme.colors.primary};
  border: 2px solid ${({ theme }) => theme.colors.primary};
  padding: 0;
  cursor: pointer;
  font-size: ${({ theme }) => theme.typography.fontSize.md};

  &:hover {
    background: ${({ theme }) =>
      adaptiveColor(theme, 'rgba(247, 148, 29, 0.12)', 'rgba(246, 217, 194, 0.14)')};
  }
`;

const Popover = styled.div`
  position: absolute;
  right: 0;
  top: calc(100% + 10px);
  min-width: 240px;
  max-width: min(92vw, 280px);
  background: ${({ theme }) => theme.colors.surface};
  color: ${({ theme }) => theme.colors.text.primary};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.borderRadius.lg};
  box-shadow: ${({ theme }) => theme.shadows.lg};
  overflow: hidden;
  z-index: ${({ theme }) => theme.zIndex.popover};
`;

const PopoverHeader = styled.div`
  padding: ${({ theme }) => `${theme.spacing.sm} ${theme.spacing.md}`};
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
`;

const ActiveLabel = styled.div`
  font-size: ${({ theme }) => theme.typography.fontSize.xs};
  color: ${({ theme }) => theme.colors.text.secondary};
  font-weight: ${({ theme }) => theme.typography.fontWeight.bold};
  letter-spacing: 0.2px;
  text-transform: uppercase;
`;

const ActiveName = styled.div`
  font-weight: ${({ theme }) => theme.typography.fontWeight.bold};
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

const Section = styled.div`
  padding: ${({ theme }) => theme.spacing.sm};
  display: flex;
  flex-direction: column;
  gap: 6px;
`;

const MenuItem = styled.button`
  box-sizing: border-box;
  width: 100%;
  text-align: left;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: ${({ theme }) => theme.spacing.sm};
  border: 1px solid transparent;
  background: transparent;
  color: inherit;
  padding: ${({ theme }) => `${theme.spacing.sm} ${theme.spacing.sm}`};
  border-radius: ${({ theme }) => theme.borderRadius.md};
  font-weight: ${({ theme }) => theme.typography.fontWeight.bold};
  font-family: ${({ theme }) => theme.typography.fontFamily.sans};
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  cursor: pointer;

  &:hover {
    background: ${({ theme }) =>
      adaptiveColor(theme, 'rgba(255, 204, 0, 0.08)', 'rgba(255, 255, 255, 0.06)')};
    border-color: ${({ theme }) =>
      adaptiveColor(theme, 'rgba(255, 204, 0, 0.25)', theme.colors.border)};
  }
`;

const ItemLeft = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
`;

const ItemText = styled.span`
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

const Divider = styled.div`
  height: 1px;
  background: ${({ theme }) => theme.colors.border};
`;

export function WebmailProfileMenu({
  activeProfileName,
  profiles,
  activeProfileId,
  onSelectProfile,
  onSettings,
  onAbout,
  onSignIn,
  onSignOut,
}: WebmailProfileMenuProps) {
  const menuId = useId();
  const buttonId = `${menuId}-button`;
  const popoverId = `${menuId}-popover`;
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onMouseDown = (e: MouseEvent) => {
      const root = wrapperRef.current;
      if (!root) return;
      if (e.target instanceof Node && root.contains(e.target)) return;
      setOpen(false);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('mousedown', onMouseDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  return (
    <Wrapper ref={wrapperRef}>
      <MenuButton
        id={buttonId}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? popoverId : undefined}
        aria-label={`Profile menu (${activeProfileName})`}
        title={`Profile: ${activeProfileName}`}
        onClick={() => setOpen((v) => !v)}
      >
        <span aria-hidden="true">👤</span>
      </MenuButton>

      {open ? (
        <Popover id={popoverId} role="menu" aria-labelledby={buttonId}>
          <PopoverHeader>
            <ActiveLabel>Profile</ActiveLabel>
            <ActiveName>
              {activeProfileName} <span aria-hidden="true">🦆</span>
            </ActiveName>
          </PopoverHeader>

          <Section aria-label="Actions">
            <MenuItem
              type="button"
              role="menuitem"
              onClick={() => {
                setOpen(false);
                onSettings?.();
              }}
            >
              <ItemLeft>
                <span aria-hidden="true">⚙</span>
                <ItemText>Settings</ItemText>
              </ItemLeft>
            </MenuItem>
            <MenuItem
              type="button"
              role="menuitem"
              onClick={() => {
                setOpen(false);
                onAbout?.();
              }}
            >
              <ItemLeft>
                <span aria-hidden="true">ℹ</span>
                <ItemText>About</ItemText>
              </ItemLeft>
            </MenuItem>
          </Section>

          <Divider />

          <Section aria-label="Profiles">
            {profiles.map((p) => {
              const active = p.id === activeProfileId;
              return (
                <MenuItem
                  key={p.id}
                  type="button"
                  role="menuitemradio"
                  aria-checked={active}
                  onClick={() => {
                    onSelectProfile?.(p.id);
                    setOpen(false);
                  }}
                >
                  <ItemLeft>
                    <span aria-hidden="true">👥</span>
                    <ItemText>{p.name}</ItemText>
                  </ItemLeft>
                  {active ? <span aria-hidden="true">✓</span> : null}
                </MenuItem>
              );
            })}
          </Section>

          <Divider />

          <Section aria-label="Sign in/out">
            {profiles.map((p) => {
              const authed = Boolean(p.signedIn);
              return (
                <MenuItem
                  key={`${p.id}-auth`}
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setOpen(false);
                    if (authed) onSignOut?.(p.id);
                    else onSignIn?.(p.id);
                  }}
                >
                  <ItemLeft>
                    <span aria-hidden="true">{authed ? '⎋' : '⎆'}</span>
                    <ItemText>
                      {authed ? `Sign out ${p.name}` : `Sign in ${p.name}`}
                    </ItemText>
                  </ItemLeft>
                  {authed ? <span aria-hidden="true">🛡</span> : null}
                </MenuItem>
              );
            })}
          </Section>
        </Popover>
      ) : null}
    </Wrapper>
  );
}
