import { ReactNode } from 'react';
import styled from 'styled-components';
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
}

const SIDEBAR_WIDTH = '260px';

const Shell = styled.div`
  min-height: 100vh;
  min-height: 100dvh;
  height: 100dvh;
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
    height: 100vh;
    height: 100dvh;
    max-height: 100dvh;
  }
`;

const HeaderSlot = styled.header`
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
`;

const Sidebar = styled.aside`
  grid-area: sidebar;
  display: none;
  background: ${({ theme }) =>
    adaptiveColor(theme, theme.colors.gray[200], theme.colors.surface)};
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

const MobileTopbar = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: ${({ theme }) => theme.spacing.sm};
  padding: ${({ theme }) => `${theme.spacing.sm} ${theme.spacing.md}`};
  padding-top: calc(${({ theme }) => theme.spacing.sm} + env(safe-area-inset-top, 0px));
  background: ${({ theme }) => theme.colors.surface};
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
  flex-shrink: 0;

  ${media.desktop} {
    display: none;
  }
`;

const ContentBody = styled.div`
  flex: 1 1 0;
  min-height: 0;
  overflow-y: auto;
  overflow-x: hidden;
  -webkit-overflow-scrolling: touch;
`;

const FooterSlot = styled.footer`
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
}: WebmailLayoutProps) {
  return (
    <Shell>
      {header && <HeaderSlot>{header}</HeaderSlot>}

      <Sidebar data-area="sidebar">{sidebar}</Sidebar>

      <Content data-area="content">
        {mobileTopbar ? <MobileTopbar>{mobileTopbar}</MobileTopbar> : null}

        <ContentBody>{children}</ContentBody>

        {composeSlot && <MobileComposeRow>{composeSlot}</MobileComposeRow>}

        {footer && <FooterSlot>{footer}</FooterSlot>}
      </Content>
    </Shell>
  );
}
