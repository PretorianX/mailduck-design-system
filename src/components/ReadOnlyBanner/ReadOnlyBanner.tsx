import type { ReactNode } from 'react';
import styled from 'styled-components';
import { InfoIcon } from '../Icons';

export interface ReadOnlyBannerProps {
  /** Name of the read-only book/calendar, used in the default message. */
  bookName?: string;
  /** Custom message; overrides the default text. */
  children?: ReactNode;
}

const Root = styled.div`
  display: flex;
  align-items: flex-start;
  gap: ${({ theme }) => theme.spacing.sm};
  padding: ${({ theme }) => `${theme.spacing.sm} ${theme.spacing.lg}`};
  background: ${({ theme }) => theme.colors.infoLight};
  border-bottom: 1px solid ${({ theme }) => theme.colors.infoBorder};
  color: ${({ theme }) => theme.colors.info};
  font-family: ${({ theme }) => theme.typography.fontFamily.sans};
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  line-height: ${({ theme }) => theme.typography.lineHeight.normal};
`;

const IconSlot = styled.span`
  display: inline-flex;
  flex: 0 0 auto;
  padding-top: 2px;
`;

/** Notice shown above a list when the active book is not writable. */
export function ReadOnlyBanner({ bookName, children }: ReadOnlyBannerProps) {
  const subject = bookName ?? 'This book';
  return (
    <Root role="status">
      <IconSlot aria-hidden="true">
        <InfoIcon size={16} />
      </IconSlot>
      <span>{children ?? `${subject} is read-only. You can view its contacts but not change them.`}</span>
    </Root>
  );
}
