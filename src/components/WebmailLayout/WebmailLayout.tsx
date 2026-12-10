import { ReactNode } from 'react';
import styled, { css, useTheme } from 'styled-components';
import { media } from '../../tokens/breakpoints';
import { adaptiveColor } from '../../theme/helpers';

export interface WebmailLayoutProps {
  /** Sidebar content: folder tree, compose button, etc. Hidden on mobile. */
  sidebar: ReactNode;
  /** Main content area: message list, expanded messages. */
  children: ReactNode;
  /** Desktop header: logo, search bar, actions. Hidden on mobile. */
  header?: ReactNode;
  /** Mobile topbar: folder switcher + profile menu. Hidden on desktop. */
  mobileTopbar?: ReactNode;
  /** Footer inside content column: quota, copyright. Shown on all breakpoints when set. */
  footer?: ReactNode;
  /**
   * Mobile-only compose control rendered in its own row between the message
   * list and the footer. Aligned to the right edge as a circular FAB.
   * On desktop, place compose in the sidebar (folder column) instead.
   */
  composeSlot?: ReactNode;
  /**
   * `flush`: content fills the area. `card`: content sits in a rounded bordered panel on the
   * page background, with a taller header and a narrower sidebar.
   * Defaults to the active scheme's choice (`theme.layout.workspace`), which is `flush`
   * unless a scheme says otherwise.
   */
  workspace?: WebmailWorkspace;
}

export type WebmailWorkspace = 'flush' | 'card';

const SIDEBAR_WIDTH = '260px';
const CARD_SIDEBAR_WIDTH = '220px';
const CARD_SIDEBAR_WIDTH_WIDE = '240px';
const CARD_HEADER_HEIGHT = '74px';

const Shell = styled.div<{ $workspace: WebmailWorkspace }>`
  flex: 1 1 0;
  width: 100%;
  min-height: 0;
  height: 100%;
  max-height: 100dvh;
  overflow: hidden;
  background: ${({ theme }) => theme.colors.background};
  color: ${({ theme }) => theme.colors.text.primary};
  font-family: ${({ theme }) => theme.typography.fontFamily.sans};
  display: grid;
  grid-template-areas: 'content';
  grid-template-columns: 1fr;
  grid-template-rows: minmax(0, 1fr);

  ${media.desktop} {
    grid-template-areas:
      'header header'
      'sidebar content';
    grid-template-columns: ${SIDEBAR_WIDTH} 1fr;
    grid-template-rows: auto minmax(0, 1fr);
    height: 100%;
    max-height: 100dvh;
  }

  ${({ $workspace }) =>
    $workspace === 'card' &&
    css`
      ${media.desktop} {
        grid-template-columns: ${CARD_SIDEBAR_WIDTH} minmax(0, 1fr);
      }

      @media (min-width: 1600px) {
        grid-template-columns: ${CARD_SIDEBAR_WIDTH_WIDE} minmax(0, 1fr);
      }
    `}
`;

const HeaderSlot = styled.header<{ $workspace: WebmailWorkspace }>`
  grid-area: header;
  display: none;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.lg};
  width: 100%;
  min-width: 0;
  box-sizing: border-box;
  padding: ${({ theme }) => `${theme.spacing.md} ${theme.spacing.lg}`};
  background: ${({ theme }) => theme.colors.surface};
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
  flex-shrink: 0;

  ${media.desktop} {
    display: flex;
  }

  ${({ $workspace }) =>
    $workspace === 'card' &&
    css`
      min-height: ${CARD_HEADER_HEIGHT};
      padding: 0 ${({ theme }) => theme.spacing.xl};
      gap: ${({ theme }) => theme.spacing.xl};
      background: ${({ theme }) => theme.colors.background};
    `}
`;

const Sidebar = styled.aside<{ $workspace: WebmailWorkspace }>`
  grid-area: sidebar;
  display: none;
  background: ${({ theme, $workspace }) =>
    $workspace === 'card'
      ? theme.colors.background
      : adaptiveColor(theme, theme.colors.gray[200], theme.colors.surface)};
  border-right: 1px solid ${({ theme }) => theme.colors.border};
  overflow: hidden;
  min-height: 0;

  ${media.desktop} {
    display: flex;
    flex-direction: column;
  }
`;

const Content = styled.main`
  grid-area: content;
  min-width: 0;
  min-height: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
`;

const MobileTopbar = styled.div<{ $workspace: WebmailWorkspace }>`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: ${({ theme }) => theme.spacing.sm};
  padding: ${({ theme }) => `${theme.spacing.sm} ${theme.spacing.md}`};
  padding-top: calc(${({ theme }) => theme.spacing.sm} + env(safe-area-inset-top, 0px));
  background: ${({ theme }) => theme.colors.surface};
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
  flex-shrink: 0;

  ${({ $workspace }) =>
    $workspace === 'card' &&
    css`
      background: ${({ theme }) => theme.colors.background};
    `}

  ${media.desktop} {
    display: none;
  }
`;

const ContentBody = styled.div<{ $workspace: WebmailWorkspace }>`
  flex: 1 1 0;
  min-height: 0;
  overflow-y: auto;
  overflow-x: hidden;
  -webkit-overflow-scrolling: touch;

  ${({ $workspace }) =>
    $workspace === 'card' &&
    css`
      background: ${({ theme }) => theme.colors.surface};

      ${media.desktop} {
        margin: ${({ theme }) =>
          `${theme.spacing.lg} 20px ${theme.spacing.lg} ${theme.spacing.lg}`};
        border: 1px solid ${({ theme }) => theme.colors.border};
        border-radius: ${({ theme }) => theme.borderRadius['2xl']};
      }
    `}
`;

const FooterSlot = styled.footer<{ $workspace: WebmailWorkspace }>`
  display: flex;
  flex: 0 0 auto;
  align-items: center;
  justify-content: space-between;
  gap: ${({ theme }) => theme.spacing.md};
  padding: ${({ theme }) => `${theme.spacing.xs} ${theme.spacing.md}`};
  padding-bottom: calc(${({ theme }) => theme.spacing.xs} + env(safe-area-inset-bottom, 0px));
  font-size: ${({ theme }) => theme.typography.fontSize.xs};
  color: ${({ theme }) => theme.colors.text.secondary};
  background: ${({ theme }) => theme.colors.surface};
  border-top: 1px solid ${({ theme }) => theme.colors.border};
  z-index: ${({ theme }) => theme.zIndex.sticky};

  ${({ $workspace }) =>
    $workspace === 'card' &&
    css`
      ${media.desktop} {
        padding: ${({ theme }) => `0 ${theme.spacing.xl} ${theme.spacing.sm}`};
        background: transparent;
        border-top: none;
      }
    `}
`;

const MobileComposeRow = styled.div`
  display: flex;
  flex: 0 0 auto;
  justify-content: flex-end;
  padding: ${({ theme }) => `${theme.spacing.sm} ${theme.spacing.md}`};
  z-index: ${({ theme }) => theme.zIndex.composeDock};

  ${media.desktop} {
    display: none;
  }
`;

export function WebmailLayout({
  sidebar,
  children,
  header,
  mobileTopbar,
  footer,
  composeSlot,
  workspace: workspaceProp,
}: WebmailLayoutProps) {
  const theme = useTheme();
  const workspace: WebmailWorkspace = workspaceProp ?? theme?.layout?.workspace ?? 'flush';

  return (
    <Shell $workspace={workspace} data-workspace={workspace}>
      {header && <HeaderSlot $workspace={workspace}>{header}</HeaderSlot>}

      <Sidebar data-area="sidebar" $workspace={workspace}>
        {sidebar}
      </Sidebar>

      <Content data-area="content">
        {mobileTopbar ? <MobileTopbar $workspace={workspace}>{mobileTopbar}</MobileTopbar> : null}

        <ContentBody $workspace={workspace}>{children}</ContentBody>

        {composeSlot && <MobileComposeRow>{composeSlot}</MobileComposeRow>}

        {footer && <FooterSlot $workspace={workspace}>{footer}</FooterSlot>}
      </Content>
    </Shell>
  );
}
