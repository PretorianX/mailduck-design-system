import styled, { css } from 'styled-components';
import { EmptyState } from '../EmptyState';
import { LoadingState } from '../LoadingState';
import { Button } from '../Button';
import {
  MAIL_MESSAGE_ROW_COLLAPSED_HEIGHT_DESKTOP,
  MailMessageRow,
  MailMessageRowProps,
} from '../MailMessageRow';

export interface MailMessageListItem extends Omit<MailMessageRowProps, 'expanded' | 'onToggleExpanded' | 'onToggleStar' | 'onOpenActions'> {
  id: string;
}

export interface MailMessageListProps {
  messages: MailMessageListItem[];
  expandedMessageId?: string | null;
  onToggleExpanded?: (id: string) => void;
  onToggleStar?: (id: string) => void;
  onOpenActions?: (id: string) => void;
  loading?: boolean;
  hasMore?: boolean;
  onLoadMore?: () => void;
  emptyTitle?: string;
  emptyDescription?: string;
  ariaLabel?: string;
  loadMoreLabel?: string;
}

const Root = styled.div`
  display: flex;
  flex-direction: column;
  min-height: 0;
  background: ${({ theme }) => theme.colors.surface};
`;

const List = styled.div`
  display: flex;
  flex-direction: column;
  margin: 0;
  padding: 0;
`;

const ListItem = styled.div<{ $expanded: boolean }>`
  ${({ $expanded }) =>
    $expanded
      ? ''
      : css`
          content-visibility: auto;
          contain-intrinsic-size: auto ${MAIL_MESSAGE_ROW_COLLAPSED_HEIGHT_DESKTOP}px;
        `}
`;

const Footer = styled.div`
  display: flex;
  justify-content: center;
  padding: ${({ theme }) => theme.spacing.md};
`;

const LiveRegion = styled.div`
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
`;

export function MailMessageList({
  messages,
  expandedMessageId = null,
  onToggleExpanded,
  onToggleStar,
  onOpenActions,
  loading = false,
  hasMore = false,
  onLoadMore,
  emptyTitle = 'No messages',
  emptyDescription,
  ariaLabel = 'Messages',
  loadMoreLabel = 'Load more',
}: MailMessageListProps) {
  if (loading && messages.length === 0) {
    return (
      <Root>
        <LiveRegion role="status" aria-live="polite">
          Loading messages
        </LiveRegion>
        <LoadingState message="Loading messages…" />
      </Root>
    );
  }

  if (!loading && messages.length === 0) {
    return (
      <Root>
        <LiveRegion role="status" aria-live="polite">
          {emptyTitle}
        </LiveRegion>
        <EmptyState title={emptyTitle} description={emptyDescription} />
      </Root>
    );
  }

  const statusText = loading
    ? 'Loading messages'
    : `${messages.length} message${messages.length === 1 ? '' : 's'}`;

  return (
    <Root>
      <LiveRegion role="status" aria-live="polite">
        {statusText}
      </LiveRegion>
      <List role="list" aria-label={ariaLabel}>
        {messages.map((message) => {
          const { id, ...rowProps } = message;
          const expanded = expandedMessageId === id;
          return (
            <ListItem key={id} role="listitem" $expanded={expanded}>
              <MailMessageRow
                {...rowProps}
                messageId={rowProps.messageId ?? id}
                expanded={expanded}
                onToggleExpanded={
                  onToggleExpanded ? () => onToggleExpanded(id) : undefined
                }
                onToggleStar={onToggleStar ? () => onToggleStar(id) : undefined}
                onOpenActions={onOpenActions ? () => onOpenActions(id) : undefined}
              />
            </ListItem>
          );
        })}
      </List>
      {hasMore ? (
        <Footer>
          <Button type="button" variant="secondary" size="sm" onClick={onLoadMore}>
            {loadMoreLabel}
          </Button>
        </Footer>
      ) : null}
    </Root>
  );
}
