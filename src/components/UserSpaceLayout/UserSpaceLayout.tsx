import { ReactNode } from 'react';
import styled from 'styled-components';
import { media } from '../../tokens/breakpoints';
import { adaptiveColor } from '../../theme/helpers';

export interface UserSpaceLayoutProps {
  header?: ReactNode;
  sidebar?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
}

const Shell = styled.div`
  display: grid;
  grid-template-rows: auto 1fr auto;
  min-height: 100vh;
  background: ${({ theme }) => theme.colors.background};
  color: ${({ theme }) => theme.colors.text.primary};
  font-family: ${({ theme }) => theme.typography.fontFamily.sans};
`;

const HeaderSlot = styled.div`
  grid-column: 1 / -1;
`;

const Body = styled.div`
  display: grid;
  grid-template-columns: 1fr;
  grid-template-rows: auto 1fr;
  min-height: 0;

  ${media.md} {
    grid-template-columns: 220px 1fr;
    grid-template-rows: 1fr;
  }
`;

const SidebarSlot = styled.aside`
  display: none;

  ${media.md} {
    display: flex;
    flex-direction: column;
    gap: ${({ theme }) => theme.spacing.sm};
    padding: ${({ theme }) => theme.spacing.xl};
    border-right: 1px solid
      ${({ theme }) =>
        adaptiveColor(theme, 'rgba(0,0,0,0.06)', 'rgba(255,255,255,0.06)')};
  }
`;

const Content = styled.main`
  padding: ${({ theme }) => theme.spacing.lg};
  min-width: 0;

  ${media.md} {
    padding: ${({ theme }) => theme.spacing.xl};
  }
`;

const FooterSlot = styled.div`
  grid-column: 1 / -1;
`;

export function UserSpaceLayout({
  header,
  sidebar,
  children,
  footer,
}: UserSpaceLayoutProps) {
  return (
    <Shell>
      {header && <HeaderSlot>{header}</HeaderSlot>}
      <Body>
        {sidebar && <SidebarSlot data-slot="sidebar">{sidebar}</SidebarSlot>}
        <Content role="main">{children}</Content>
      </Body>
      {footer && <FooterSlot>{footer}</FooterSlot>}
    </Shell>
  );
}
