import styled from 'styled-components';
import { media } from '../../tokens/breakpoints';
import { adaptiveColor } from '../../theme/helpers';

export interface MessageActionsSheetProps {
  open: boolean;
  subject: string;
  starred?: boolean;
  unread?: boolean;
  canDownloadSource?: boolean;
  onClose: () => void;
  onReply?: () => void;
  onForward?: () => void;
  onToggleStar?: () => void;
  onToggleUnread?: () => void;
  onDownloadSource?: () => void;
  onArchive?: () => void;
  onMove?: () => void;
  /** Opens pre-populated Sieve filter builder from this message. */
  onCreateFilter?: () => void;
  onDelete?: () => void;
}

const COPY = {
  dialogLabel: 'Message actions',
  title: 'Actions',
  reply: 'Reply',
  forward: 'Forward',
  star: 'Star',
  unstar: 'Unstar',
  markRead: 'Mark read',
  markUnread: 'Mark unread',
  downloadSourceEml: 'Download source (.eml)',
  archive: 'Archive',
  move: 'Move to…',
  createFilter: 'Filter messages like this…',
  delete: 'Delete',
} as const;

const Overlay = styled.div`
  position: fixed;
  inset: 0;
  z-index: ${({ theme }) => theme.zIndex.modal};
  display: flex;
  align-items: flex-end;
  background: ${({ theme }) => adaptiveColor(theme, 'rgba(39,33,30,0.22)', 'rgba(0,0,0,0.46)')};
  padding: 0;

  ${media.desktop} {
    align-items: center;
    justify-content: center;
    padding: ${({ theme }) => theme.spacing.lg};
  }
`;

const Sheet = styled.div`
  width: 100%;
  background: ${({ theme }) => theme.colors.surface};
  border-radius: ${({ theme }) => `${theme.borderRadius.xl} ${theme.borderRadius.xl} 0 0`};
  border-top: 1px solid ${({ theme }) => theme.colors.border};
  box-shadow: ${({ theme }) => theme.shadows.lg};
  padding: ${({ theme }) => theme.spacing.md};

  ${media.desktop} {
    width: min(460px, 92vw);
    border-radius: ${({ theme }) => theme.borderRadius.xl};
    border: 1px solid ${({ theme }) => theme.colors.border};
    padding: ${({ theme }) => theme.spacing.lg};
  }
`;

const Header = styled.div`
  display: flex;
  flex-direction: column;
  gap: 2px;
  margin-bottom: ${({ theme }) => theme.spacing.sm};
`;

const Title = styled.h3`
  margin: 0;
  font-size: ${({ theme }) => theme.typography.fontSize.md};
  font-weight: ${({ theme }) => theme.typography.fontWeight.bold};
  color: ${({ theme }) => theme.colors.text.primary};
`;

const Sub = styled.p`
  margin: 0;
  font-size: ${({ theme }) => theme.typography.fontSize.xs};
  color: ${({ theme }) => theme.colors.text.secondary};
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`;

const ActionList = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.xs};
`;

const Action = styled.button<{ $danger?: boolean }>`
  box-sizing: border-box;
  border: none;
  background: transparent;
  width: 100%;
  text-align: left;
  border-radius: ${({ theme }) => theme.borderRadius.lg};
  padding: ${({ theme }) => `${theme.spacing.md} ${theme.spacing.md}`};
  font-family: ${({ theme }) => theme.typography.fontFamily.sans};
  font-size: ${({ theme }) => theme.typography.fontSize.md};
  font-weight: ${({ theme }) => theme.typography.fontWeight.semibold};
  color: ${({ theme, $danger }) => ($danger ? theme.colors.error : theme.colors.text.primary)};
  cursor: pointer;

  &:hover:not(:disabled) {
    background: ${({ theme, $danger }) =>
      $danger
        ? theme.colors.errorLight
        : adaptiveColor(theme, 'rgba(0,0,0,0.04)', 'rgba(255,255,255,0.06)')};
  }

  &:disabled {
    cursor: not-allowed;
    color: ${({ theme }) => theme.colors.text.disabled};
  }
`;

function runAction(fn: (() => void) | undefined, onClose: () => void) {
  fn?.();
  onClose();
}

export function MessageActionsSheet({
  open,
  subject,
  starred = false,
  unread = false,
  canDownloadSource = true,
  onClose,
  onReply,
  onForward,
  onToggleStar,
  onToggleUnread,
  onDownloadSource,
  onArchive,
  onMove,
  onCreateFilter,
  onDelete,
}: MessageActionsSheetProps) {
  if (!open) return null;

  return (
    <Overlay
      role="dialog"
      aria-modal="true"
      aria-label={COPY.dialogLabel}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <Sheet role="document">
        <Header>
          <Title>{COPY.title}</Title>
          <Sub title={subject}>{subject}</Sub>
        </Header>
        <ActionList>
          <Action type="button" onClick={() => runAction(onReply, onClose)}>{COPY.reply}</Action>
          <Action type="button" onClick={() => runAction(onForward, onClose)}>{COPY.forward}</Action>
          <Action type="button" onClick={() => runAction(onToggleStar, onClose)}>
            {starred ? COPY.unstar : COPY.star}
          </Action>
          <Action type="button" onClick={() => runAction(onToggleUnread, onClose)}>
            {unread ? COPY.markRead : COPY.markUnread}
          </Action>
          <Action
            type="button"
            disabled={!canDownloadSource}
            onClick={() => runAction(onDownloadSource, onClose)}
          >
            {COPY.downloadSourceEml}
          </Action>
          {onArchive ? (
            <Action type="button" onClick={() => runAction(onArchive, onClose)}>
              {COPY.archive}
            </Action>
          ) : null}
          {onMove ? (
            <Action type="button" onClick={() => runAction(onMove, onClose)}>
              {COPY.move}
            </Action>
          ) : null}
          {onCreateFilter ? (
            <Action type="button" onClick={() => runAction(onCreateFilter, onClose)}>
              {COPY.createFilter}
            </Action>
          ) : null}
          <Action type="button" $danger onClick={() => runAction(onDelete, onClose)}>
            {COPY.delete}
          </Action>
        </ActionList>
      </Sheet>
    </Overlay>
  );
}
