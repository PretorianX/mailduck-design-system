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
  /** Footer inside content area: quota, copyright. Hidden on mobile. */
  footer?: ReactNode;
  /** Floating compose dock — fixed bottom, visible on mobile. */
  composeSlot?: ReactNode;
}

const SIDEBAR_WIDTH = '260px';

const Shell = styled.div`
  min-height: 100vh;
  background: ${({ theme }) => theme.colors.background};
  color: ${({ theme }) => theme.colors.text.primary};
  font-family: ${({ theme }) => theme.typography.fontFamily.sans};
  display: grid;
  grid-template-areas: 'content';
  grid-template-columns: 1fr;
  grid-template-rows: 1fr;

  ${media.desktop} {
    grid-template-areas:
      'header header'
      'sidebar content';
    grid-template-columns: ${SIDEBAR_WIDTH} 1fr;
    grid-template-rows: auto 1fr;
  }
`;

const HeaderSlot = styled.header`
  grid-area: header;
  display: none;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.lg};
  padding: ${({ theme }) => `${theme.spacing.md} ${theme.spacing.lg}`};
  background: ${({ theme }) => theme.colors.surface};
  border-bottom: 1px solid
    ${({ theme }) =>
      adaptiveColor(theme, 'rgba(0,0,0,0.06)', 'rgba(255,255,255,0.06)')};

  ${media.desktop} {
    display: flex;
  }
`;

const Sidebar = styled.aside`
  grid-area: sidebar;
  display: none;
  flex-direction: column;
  background: ${({ theme }) => theme.colors.surface};
  border-right: 1px solid
    ${({ theme }) =>
      adaptiveColor(theme, 'rgba(0,0,0,0.06)', 'rgba(255,255,255,0.06)')};
  overflow: hidden;

  ${media.desktop} {
    display: flex;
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
  gap: ${({ theme }) => theme.spacing.md};
  padding: ${({ theme }) => theme.spacing.md} ${({ theme }) => theme.spacing.lg};
  padding-top: calc(${({ theme }) => theme.spacing.md} + env(safe-area-inset-top, 0px));
  background: ${({ theme }) => theme.colors.surface};
  border-bottom: 1px solid
    ${({ theme }) =>
      adaptiveColor(theme, 'rgba(0,0,0,0.06)', 'rgba(255,255,255,0.06)')};
  flex-shrink: 0;

  ${media.desktop} {
    display: none;
  }
`;

const ContentBody = styled.div`
  flex: 1 1 auto;
  overflow-y: auto;
  -webkit-overflow-scrolling: touch;
`;

const FooterSlot = styled.footer`
  display: none;
  margin-top: auto;
  align-items: center;
  justify-content: space-between;
  gap: ${({ theme }) => theme.spacing.md};
  padding: ${({ theme }) => `${theme.spacing.xs} ${theme.spacing.md}`};
  font-size: ${({ theme }) => theme.typography.fontSize.xs};
  color: ${({ theme }) => theme.colors.text.secondary};
  background: ${({ theme }) => theme.colors.surface};
  border-top: 1px solid
    ${({ theme }) =>
      adaptiveColor(theme, 'rgba(0,0,0,0.06)', 'rgba(255,255,255,0.06)')};
  flex-shrink: 0;

  ${media.desktop} {
    display: flex;
  }
`;

const ComposeDock = styled.div`
  position: fixed;
  left: ${({ theme }) => theme.spacing.lg};
  right: ${({ theme }) => theme.spacing.lg};
  bottom: calc(${({ theme }) => theme.spacing.lg} + env(safe-area-inset-bottom, 0px));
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
        {mobileTopbar && <MobileTopbar>{mobileTopbar}</MobileTopbar>}

        <ContentBody>{children}</ContentBody>

        {footer && <FooterSlot>{footer}</FooterSlot>}
      </Content>

      {composeSlot && <ComposeDock>{composeSlot}</ComposeDock>}
    </Shell>
  );
}
