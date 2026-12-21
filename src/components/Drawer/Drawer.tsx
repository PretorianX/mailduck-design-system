import { ReactNode, useEffect, useId, useRef } from 'react';

import { createPortal } from 'react-dom';
import styled from 'styled-components';
import { CloseIcon } from '../Icons';
import { IconButton } from '../IconButton';
import { trapTabKey } from './focus';

export type DrawerWidth = 'sm' | 'md' | 'lg' | string;

export interface DrawerProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  headerActions?: ReactNode;
  children: ReactNode;
  width?: DrawerWidth;
}

const WIDTHS: Record<string, string> = {
  sm: '320px',
  md: '420px',
  lg: '560px',
};

const Backdrop = styled.div`
  position: fixed;
  inset: 0;
  z-index: ${({ theme }) => theme.zIndex.modal};
  background: ${({ theme }) => theme.colors.overlay};
  display: flex;
  justify-content: flex-end;
`;

const Panel = styled.aside<{ $width: string }>`
  width: ${({ $width }) => $width};
  max-width: 100%;
  height: 100%;
  background: ${({ theme }) => theme.colors.surface};
  color: ${({ theme }) => theme.colors.text.primary};
  border-left: 1px solid ${({ theme }) => theme.colors.border};
  box-shadow: ${({ theme }) => theme.shadows.xl};
  display: flex;
  flex-direction: column;
  font-family: ${({ theme }) => theme.typography.fontFamily.sans};

  @media (max-width: 767px) {
    width: 100%;
    border-left: none;
  }
`;

const Header = styled.div`
  position: sticky;
  top: 0;
  display: flex;
  align-items: flex-start;
  gap: ${({ theme }) => theme.spacing.sm};
  padding: ${({ theme }) => theme.spacing.lg};
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.surface};
`;

const Titles = styled.div`
  flex: 1;
  min-width: 0;
`;

const Title = styled.h2`
  margin: 0;
  font-size: ${({ theme }) => theme.typography.fontSize.lg};
  font-weight: ${({ theme }) => theme.typography.fontWeight.bold};
`;

const Subtitle = styled.p`
  margin: ${({ theme }) => `${theme.spacing.xs} 0 0`};
  color: ${({ theme }) => theme.colors.text.muted};
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
`;

const Actions = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.xs};
`;

const Body = styled.div`
  padding: ${({ theme }) => theme.spacing.lg};
  overflow-y: auto;
  flex: 1;
`;

const OUTSIDE_DIALOG_SELECTOR =
  '[role="dialog"][aria-modal="true"], [role="alertdialog"]';

function resolveWidth(width: DrawerWidth): string {
  return WIDTHS[width] ?? width;
}

function isOutsideDialog(element: Element, panel: HTMLElement): boolean {
  return element !== panel && !panel.contains(element);
}

function hasBlockingOverlay(panel: HTMLElement): boolean {
  const dialogs = document.querySelectorAll(OUTSIDE_DIALOG_SELECTOR);
  const active = document.activeElement;
  for (const dialog of dialogs) {
    if (!(dialog instanceof HTMLElement) || !isOutsideDialog(dialog, panel)) {
      continue;
    }
    const later = Boolean(
      panel.compareDocumentPosition(dialog) & Node.DOCUMENT_POSITION_FOLLOWING,
    );
    const holdsFocus = active instanceof Node && dialog.contains(active);
    if (later || holdsFocus) return true;
  }
  return false;
}

export function Drawer({
  open,
  onClose,
  title,
  subtitle,
  headerActions,
  children,
  width = 'md',
}: DrawerProps) {
  const titleId = useId();
  const panelRef = useRef<HTMLElement>(null);
  const previousFocus = useRef<HTMLElement | null>(null);
  const backdropPressRef = useRef(false);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!open || typeof document === 'undefined') return;

    previousFocus.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    panelRef.current?.focus();

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        if (event.defaultPrevented) return;
        if (panelRef.current && hasBlockingOverlay(panelRef.current)) return;
        onCloseRef.current();
        return;
      }
      if (panelRef.current) trapTabKey(event, panelRef.current);
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
      previousFocus.current?.focus();
    };
  }, [open]);

  if (!open || typeof document === 'undefined') return null;

  return createPortal(
    <Backdrop
      data-testid="drawer-backdrop"
      onMouseDown={(event) => {
        backdropPressRef.current = event.target === event.currentTarget;
      }}
      onPointerDown={(event) => {
        backdropPressRef.current = event.target === event.currentTarget;
      }}
      onClick={(event) => {
        if (
          backdropPressRef.current &&
          event.target === event.currentTarget
        ) {
          onCloseRef.current();
        }
        backdropPressRef.current = false;
      }}
    >
      <Panel
        ref={panelRef}
        $width={resolveWidth(width)}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        onClick={(event) => event.stopPropagation()}
      >
        <Header>
          <Titles>
            <Title id={titleId}>{title}</Title>
            {subtitle ? <Subtitle>{subtitle}</Subtitle> : null}
          </Titles>
          <Actions>
            {headerActions}
            <IconButton
              aria-label="Close"
              size="sm"
              onClick={() => onCloseRef.current()}
            >
              <CloseIcon size={16} />
            </IconButton>
          </Actions>
        </Header>
        <Body>{children}</Body>
      </Panel>
    </Backdrop>,
    document.body,
  );
}
