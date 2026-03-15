import type { ReactNode } from 'react';
import styled from 'styled-components';
import { media } from '../../tokens/breakpoints';
import type { Theme } from '../../theme/theme';

export type SiteLayoutMaxWidth = 'sm' | 'md' | 'lg' | 'xl' | 'full';

export interface SiteLayoutProps {
  header?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  maxWidth?: SiteLayoutMaxWidth;
  centered?: boolean;
}

const maxWidthMap: Record<SiteLayoutMaxWidth, string> = {
  sm: '640px',
  md: '960px',
  lg: '1200px',
  xl: '1440px',
  full: '100%',
};

const Shell = styled.div`
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  background: ${({ theme }: { theme: Theme }) => theme.colors.background};
  font-family: ${({ theme }: { theme: Theme }) => theme.typography.fontFamily.sans};
`;

const ContentArea = styled.main`
  flex: 1;
  display: flex;
  flex-direction: column;
`;

const ContentContainer = styled.div<{
  $maxWidth: SiteLayoutMaxWidth;
  $centered: boolean;
}>`
  width: 100%;
  max-width: ${({ $maxWidth }) => maxWidthMap[$maxWidth]};
  margin: ${({ $centered }) => ($centered ? '0 auto' : '0')};
  padding: 0 ${({ theme }: { theme: Theme }) => theme.spacing.lg};

  ${media.md} {
    padding: 0 ${({ theme }: { theme: Theme }) => theme.spacing.xl};
  }
`;

export function SiteLayout({
  header,
  children,
  footer,
  maxWidth = 'lg',
  centered = true,
}: SiteLayoutProps) {
  return (
    <Shell>
      {header}
      <ContentArea>
        <ContentContainer
          $maxWidth={maxWidth}
          $centered={centered}
          data-max-width={maxWidth}
        >
          {children}
        </ContentContainer>
      </ContentArea>
      {footer}
    </Shell>
  );
}
