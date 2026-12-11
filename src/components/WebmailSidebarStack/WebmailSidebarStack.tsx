import { ReactNode } from 'react';
import styled from 'styled-components';

export interface WebmailSidebarStackProps {
  children: ReactNode;
  /** Host content pinned to the bottom of the sidebar. The list above it scrolls. */
  extra?: ReactNode;
}

const Stack = styled.div`
  display: flex;
  flex-direction: column;
  flex: 1 1 auto;
  min-height: 0;
  height: 100%;
`;

const Main = styled.div`
  flex: 1 1 auto;
  min-height: 0;
  display: flex;
  flex-direction: column;
`;

const Extra = styled.div`
  flex: 0 0 auto;
`;

export function WebmailSidebarStack({ children, extra }: WebmailSidebarStackProps) {
  if (!extra) return <>{children}</>;
  return (
    <Stack>
      <Main>{children}</Main>
      <Extra data-testid="webmail-sidebar-extra">{extra}</Extra>
    </Stack>
  );
}
