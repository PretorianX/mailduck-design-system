import {
  ComponentType,
  DragEvent as ReactDragEvent,
  PointerEvent as ReactPointerEvent,
  ReactNode,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';
import styled, { css } from 'styled-components';
import { adaptiveColor } from '../../theme/helpers';
import { media } from '../../tokens/breakpoints';
import {
  ChevronDownIcon,
  ChevronUpIcon,
  MoreHorizontalIcon,
  PaperclipIcon,
  StarFilledIcon,
  StarIcon,
} from '../Icons';

export const MAIL_MESSAGE_DRAG_TYPE = 'application/x-mailduck-message';

/** Collapsed desktop row height target for list virtualization consumers. */
export const MAIL_MESSAGE_ROW_COLLAPSED_HEIGHT_DESKTOP = 44;

export interface MailMessageAttachment {
  id: string;
  name: string;
  size?: string;
  onClick?: () => void;
}

export type MailSwipeActionTone = 'default' | 'primary' | 'warning' | 'danger';

export interface MailSwipeAction {
  id: string;
  label: string;
  icon: ComponentType<{ size?: number | string }>;
  tone?: MailSwipeActionTone;
  onActivate?: () => void;
}

export interface MailMessageRowProps {
  /** Stable id used for drag-and-drop and selection. */
  messageId?: string;
  sender: string;
  senderEmail?: string;
  subject: string;
  preview?: string;
  dateLabel: string;
  recipient?: string;
  receivedDateLabel?: string;
  unread?: boolean;
  starred?: boolean;
  hasAttachments?: boolean;
  expanded?: boolean;
  body?: ReactNode;
  /** Backwards-compatible plain-text body preview (rendered when `body` is omitted). */
  bodyPreview?: string;
  attachments?: MailMessageAttachment[];
  imagesBlocked?: boolean;
  imagesLoaded?: boolean;
  /** Enables HTML5 drag for desktop pointer (touch keeps swipe). Default true when messageId provided. */
  draggable?: boolean;
  onLoadImages?: () => void;
  onToggleStar?: () => void;
  onOpenActions?: () => void;
  onToggleExpanded?: () => void;
  onDragStart?: (messageId: string) => void;
  onDragEnd?: (messageId: string) => void;
  /** Mobile swipe-right reveals these actions (left side strip). */
  swipeActionsLeft?: MailSwipeAction[];
  /** Mobile swipe-left reveals these actions (right side strip). */
  swipeActionsRight?: MailSwipeAction[];
}

const SWIPE_ACTION_WIDTH = 72;
const SWIPE_OPEN_THRESHOLD = 0.4;

const RowFrame = styled.div`
  position: relative;
  overflow: hidden;
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.surface};
`;

const swipeStripBase = css<{ $visible: boolean }>`
  position: absolute;
  top: 0;
  bottom: 0;
  display: flex;
  align-items: stretch;
  pointer-events: ${({ $visible }) => ($visible ? 'auto' : 'none')};
  visibility: ${({ $visible }) => ($visible ? 'visible' : 'hidden')};
`;

const SwipeStripLeft = styled.div<{ $visible: boolean }>`
  ${swipeStripBase}
  left: 0;
`;

const SwipeStripRight = styled.div<{ $visible: boolean }>`
  ${swipeStripBase}
  right: 0;
`;

const swipeToneStyles: Record<MailSwipeActionTone, ReturnType<typeof css>> = {
  default: css`
    background: ${({ theme }) =>
      adaptiveColor(theme, theme.colors.gray[200], 'rgba(255,255,255,0.08)')};
    color: ${({ theme }) => theme.colors.text.primary};
  `,
  primary: css`
    background: ${({ theme }) => theme.colors.primary};
    color: ${({ theme }) => theme.colors.onPrimary};
  `,
  warning: css`
    background: ${({ theme }) => theme.colors.warning};
    color: #fff;
  `,
  danger: css`
    background: ${({ theme }) => theme.colors.error};
    color: #fff;
  `,
};

const SwipeActionButton = styled.button<{ $tone: MailSwipeActionTone }>`
  border: none;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  width: ${SWIPE_ACTION_WIDTH}px;
  padding: 0 ${({ theme }) => theme.spacing.xs};
  font-family: ${({ theme }) => theme.typography.fontFamily.sans};
  font-size: ${({ theme }) => theme.typography.fontSize.xs};
  font-weight: ${({ theme }) => theme.typography.fontWeight.semibold};
  ${({ $tone }) => swipeToneStyles[$tone]}

  &:hover {
    filter: brightness(0.95);
  }
`;

const RowContent = styled.div<{ $offset: number; $animate: boolean; $expanded: boolean }>`
  position: relative;
  background: ${({ theme }) => theme.colors.surface};
  transform: translate3d(${({ $offset }) => `${$offset}px`}, 0, 0);
  transition: ${({ $animate }) =>
    $animate ? 'transform 220ms cubic-bezier(.2,.8,.2,1)' : 'none'};

  ${({ $expanded, theme }) =>
    $expanded
      ? css`
          background: ${adaptiveColor(
            theme,
            'rgba(246, 217, 194, 0.24)',
            'rgba(246, 217, 194, 0.08)',
          )};
        `
      : ''}

  &:hover {
    background: ${({ theme, $expanded }) =>
      $expanded
        ? adaptiveColor(theme, 'rgba(246, 217, 194, 0.28)', 'rgba(246, 217, 194, 0.1)')
        : adaptiveColor(theme, 'rgba(246, 217, 194, 0.24)', 'rgba(255, 255, 255, 0.05)')};
  }
`;

const TopLine = styled.div<{ $expanded: boolean }>`
  display: grid;
  grid-template-columns: minmax(110px, 180px) 1fr auto;
  grid-template-areas: 'sender subject meta';
  gap: ${({ theme }) => theme.spacing.sm};
  padding: ${({ theme }) => `${theme.spacing.sm} ${theme.spacing.md}`};
  align-items: center;
  cursor: ${({ $expanded }) => ($expanded ? 'default' : 'pointer')};
  box-sizing: border-box;

  ${media.desktop} {
    min-height: ${MAIL_MESSAGE_ROW_COLLAPSED_HEIGHT_DESKTOP}px;
    padding: 6px ${({ theme }) => theme.spacing.md};
    grid-template-columns: minmax(150px, 168px) 1fr auto;
    gap: ${({ theme }) => theme.spacing.xs};
  }

  ${media.mobile} {
    grid-template-columns: minmax(0, 1fr) auto;
    grid-template-areas:
      'sender meta'
      'subject meta';
    align-items: start;
    row-gap: 2px;
  }
`;

const SenderColumn = styled.div`
  grid-area: sender;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
`;

const Sender = styled.div<{ $unread: boolean }>`
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  font-weight: ${({ theme, $unread }) =>
    $unread ? theme.typography.fontWeight.bold : theme.typography.fontWeight.medium};
  color: ${({ theme }) => theme.colors.text.primary};
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`;

const SubjectWrap = styled.div`
  grid-area: subject;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
`;

const SubjectLine = styled.div`
  display: flex;
  align-items: baseline;
  gap: ${({ theme }) => theme.spacing.xs};
  min-width: 0;
`;

const Subject = styled.span<{ $unread: boolean }>`
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  font-weight: ${({ theme, $unread }) =>
    $unread ? theme.typography.fontWeight.bold : theme.typography.fontWeight.medium};
  color: ${({ theme }) => theme.colors.text.primary};
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`;

const Preview = styled.span`
  font-size: ${({ theme }) => theme.typography.fontSize.xs};
  color: ${({ theme }) => theme.colors.text.secondary};
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`;

const RightMeta = styled.div`
  grid-area: meta;
  display: inline-flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.xs};
  color: ${({ theme }) => theme.colors.text.secondary};
  font-size: ${({ theme }) => theme.typography.fontSize.xs};

  ${media.desktop} {
    gap: 4px;
    min-width: 84px;
    justify-content: flex-end;
  }

  ${media.mobile} {
    align-self: start;
    flex-wrap: wrap;
    justify-content: flex-end;
  }
`;

/**
 * Desktop: reserve width for star/more; hide until hover, focus-within,
 * expanded, or starred. Opacity-only so controls stay keyboard-focusable.
 */
const DesktopUtilities = styled.span<{ $revealed: boolean }>`
  display: inline-flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.xs};
  flex: 0 0 auto;
  width: 60px;
  justify-content: flex-end;

  ${media.desktop} {
    opacity: ${({ $revealed }) => ($revealed ? 1 : 0)};
    pointer-events: ${({ $revealed }) => ($revealed ? 'auto' : 'none')};
    transition: opacity ${({ theme }) => theme.transitions.fast};

    ${RowContent}:hover &,
    ${RowContent}:focus-within & {
      opacity: 1;
      pointer-events: auto;
    }
  }
`;

const DateLabel = styled.span`
  white-space: nowrap;
  flex: 0 0 auto;
`;

const GhostButton = styled.button`
  border: none;
  background: transparent;
  color: inherit;
  width: 28px;
  height: 28px;
  border-radius: ${({ theme }) => theme.borderRadius.sm};
  cursor: pointer;
  padding: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: background ${({ theme }) => theme.transitions.fast},
    color ${({ theme }) => theme.transitions.fast};

  &:hover {
    background: ${({ theme }) =>
      adaptiveColor(theme, 'rgba(0,0,0,0.06)', 'rgba(255,255,255,0.08)')};
    color: ${({ theme }) => theme.colors.text.primary};
  }

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.colors.primary};
    outline-offset: 1px;
  }
`;

const AttachmentIndicator = styled.span`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: ${({ theme }) => theme.colors.text.secondary};
`;

const StarToggle = styled(GhostButton)<{ $starred: boolean }>`
  color: ${({ theme, $starred }) =>
    $starred ? theme.colors.warning : theme.colors.text.secondary};
`;

const HideOnMobile = styled.span`
  ${media.mobile} {
    display: none;
  }
`;

const HideOnDesktop = styled.span`
  display: none;
  ${media.mobile} {
    display: inline-flex;
  }
`;

const ExpandedBlock = styled.div`
  padding: ${({ theme }) => `0 ${theme.spacing.md} ${theme.spacing.md}`};
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.md};
`;

const MetaGrid = styled.dl`
  margin: 0;
  display: grid;
  grid-template-columns: max-content minmax(0, 1fr);
  column-gap: ${({ theme }) => theme.spacing.sm};
  row-gap: 2px;
  font-size: ${({ theme }) => theme.typography.fontSize.xs};

  dt {
    color: ${({ theme }) => theme.colors.text.secondary};
    font-weight: ${({ theme }) => theme.typography.fontWeight.semibold};
  }

  dd {
    margin: 0;
    color: ${({ theme }) => theme.colors.text.primary};
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
`;

const ToolbarRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.spacing.sm};
  align-items: center;
`;

const InlineNotice = styled.button`
  display: inline-flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.xs};
  padding: ${({ theme }) => `${theme.spacing.xs} ${theme.spacing.md}`};
  border-radius: ${({ theme }) => theme.borderRadius.full};
  border: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.surface};
  color: ${({ theme }) => theme.colors.text.primary};
  font-family: inherit;
  font-size: ${({ theme }) => theme.typography.fontSize.xs};
  font-weight: ${({ theme }) => theme.typography.fontWeight.semibold};
  cursor: pointer;

  &:hover {
    background: ${({ theme }) =>
      adaptiveColor(theme, theme.colors.gray[100], 'rgba(255,255,255,0.06)')};
  }
`;

const AttachmentsList = styled.ul`
  margin: 0;
  padding: 0;
  list-style: none;
  display: flex;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.spacing.xs};
`;

const AttachmentChip = styled.button`
  display: inline-flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.xs};
  padding: ${({ theme }) => `${theme.spacing.xs} ${theme.spacing.sm}`};
  border-radius: ${({ theme }) => theme.borderRadius.md};
  border: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) =>
    adaptiveColor(theme, theme.colors.gray[100], 'rgba(255,255,255,0.04)')};
  color: ${({ theme }) => theme.colors.text.primary};
  font-family: inherit;
  font-size: ${({ theme }) => theme.typography.fontSize.xs};
  cursor: pointer;
  max-width: 100%;

  &:hover {
    background: ${({ theme }) =>
      adaptiveColor(theme, theme.colors.gray[200], 'rgba(255,255,255,0.08)')};
  }
`;

const AttachmentName = styled.span`
  font-weight: ${({ theme }) => theme.typography.fontWeight.semibold};
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 200px;
`;

const AttachmentSize = styled.span`
  color: ${({ theme }) => theme.colors.text.secondary};
`;

const BodyFrame = styled.div`
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  color: ${({ theme }) => theme.colors.text.primary};
  line-height: ${({ theme }) => theme.typography.lineHeight.relaxed};
  white-space: pre-wrap;
  word-break: break-word;
  background: ${({ theme }) =>
    adaptiveColor(theme, '#FFFFFF', 'rgba(255,255,255,0.04)')};
  border: 1px solid
    ${({ theme }) => adaptiveColor(theme, theme.colors.border, 'rgba(255,255,255,0.06)')};
  border-radius: ${({ theme }) => theme.borderRadius.md};
  padding: ${({ theme }) => theme.spacing.md};
  box-shadow: ${({ theme }) => theme.shadows.sm};
`;

const DragGhost = styled.div`
  position: fixed;
  top: -9999px;
  left: -9999px;
  pointer-events: none;
  display: inline-flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.sm};
  padding: ${({ theme }) => `${theme.spacing.xs} ${theme.spacing.sm}`};
  border-radius: ${({ theme }) => theme.borderRadius.full};
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  box-shadow: ${({ theme }) => theme.shadows.md};
  font-family: ${({ theme }) => theme.typography.fontFamily.sans};
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  color: ${({ theme }) => theme.colors.text.primary};
  max-width: 260px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`;

interface SwipeState {
  offset: number;
  animate: boolean;
  pointerId: number | null;
  startX: number;
  startY: number;
  axisLocked: 'x' | 'y' | null;
}

const initialSwipeState: SwipeState = {
  offset: 0,
  animate: false,
  pointerId: null,
  startX: 0,
  startY: 0,
  axisLocked: null,
};

export function MailMessageRow({
  messageId,
  sender,
  senderEmail,
  subject,
  preview,
  dateLabel,
  recipient,
  receivedDateLabel,
  unread = false,
  starred = false,
  hasAttachments = false,
  expanded = false,
  body,
  bodyPreview,
  attachments,
  imagesBlocked = false,
  imagesLoaded = false,
  draggable,
  onLoadImages,
  onToggleStar,
  onOpenActions,
  onToggleExpanded,
  onDragStart,
  onDragEnd,
  swipeActionsLeft = [],
  swipeActionsRight = [],
}: MailMessageRowProps) {
  const [swipe, setSwipe] = useState<SwipeState>(initialSwipeState);
  const [dragging, setDragging] = useState(false);
  const ghostRef = useRef<HTMLDivElement | null>(null);
  const swipeRef = useRef<SwipeState>(initialSwipeState);
  swipeRef.current = swipe;

  const hasSwipeLeft = swipeActionsLeft.length > 0;
  const hasSwipeRight = swipeActionsRight.length > 0;
  const swipeEnabled = hasSwipeLeft || hasSwipeRight;
  const leftStripWidth = swipeActionsLeft.length * SWIPE_ACTION_WIDTH;
  const rightStripWidth = swipeActionsRight.length * SWIPE_ACTION_WIDTH;

  const closeSwipe = useCallback(() => {
    setSwipe((current) => ({ ...current, offset: 0, animate: true }));
  }, []);

  const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!swipeEnabled) return;
    if (event.pointerType !== 'touch' && event.pointerType !== 'pen') return;
    setSwipe((current) => ({
      ...current,
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      axisLocked: null,
      animate: false,
    }));
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!swipeEnabled) return;
    const current = swipeRef.current;
    if (current.pointerId !== event.pointerId) return;
    const dx = event.clientX - current.startX;
    const dy = event.clientY - current.startY;

    if (!current.axisLocked) {
      if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
      if (Math.abs(dx) < Math.abs(dy)) {
        setSwipe({ ...current, axisLocked: 'y' });
        return;
      }
      setSwipe({ ...current, axisLocked: 'x' });
    }

    if (swipeRef.current.axisLocked !== 'x') return;

    let next = current.offset + dx;
    if (!hasSwipeLeft && next > 0) next = 0;
    if (!hasSwipeRight && next < 0) next = 0;
    next = Math.max(-rightStripWidth - 12, Math.min(leftStripWidth + 12, next));

    setSwipe({
      ...swipeRef.current,
      offset: next,
      startX: event.clientX,
      startY: event.clientY,
      animate: false,
    });
  };

  const finishPointer = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!swipeEnabled) return;
    const current = swipeRef.current;
    if (current.pointerId !== event.pointerId) return;

    let resolvedOffset = 0;
    if (current.offset >= leftStripWidth * SWIPE_OPEN_THRESHOLD && hasSwipeLeft) {
      resolvedOffset = leftStripWidth;
    } else if (current.offset <= -rightStripWidth * SWIPE_OPEN_THRESHOLD && hasSwipeRight) {
      resolvedOffset = -rightStripWidth;
    }

    setSwipe({
      ...initialSwipeState,
      offset: resolvedOffset,
      animate: true,
    });
  };

  useEffect(() => {
    if (!swipeEnabled) return;
    if (swipeRef.current.offset === 0) return;
    const handleAway = (event: PointerEvent) => {
      const target = event.target as HTMLElement | null;
      if (target && target.closest('[data-swipe-row="active"]')) return;
      closeSwipe();
    };
    window.addEventListener('pointerdown', handleAway);
    return () => window.removeEventListener('pointerdown', handleAway);
  }, [swipeEnabled, closeSwipe]);

  const triggerAction = (action: MailSwipeAction) => {
    closeSwipe();
    action.onActivate?.();
  };

  const isDraggable = draggable ?? Boolean(messageId);

  const handleDragStart = (event: ReactDragEvent<HTMLDivElement>) => {
    if (!isDraggable || !messageId) {
      event.preventDefault();
      return;
    }
    event.dataTransfer.effectAllowed = 'move';
    event.dataTransfer.setData(MAIL_MESSAGE_DRAG_TYPE, messageId);
    event.dataTransfer.setData('text/plain', `${sender}: ${subject}`);
    if (ghostRef.current) {
      event.dataTransfer.setDragImage(ghostRef.current, 12, 18);
    }
    setDragging(true);
    onDragStart?.(messageId);
  };

  const handleDragEnd = () => {
    setDragging(false);
    if (messageId) onDragEnd?.(messageId);
  };

  const handleHeaderClick = () => {
    if (swipe.offset !== 0) {
      closeSwipe();
      return;
    }
    onToggleExpanded?.();
  };

  const stopRowClick = (handler?: () => void) => (event: { stopPropagation: () => void }) => {
    event.stopPropagation();
    handler?.();
  };

  const ToggleIcon = expanded ? ChevronUpIcon : ChevronDownIcon;
  const showAttachmentsList = expanded && attachments && attachments.length > 0;
  const showLoadImagesNotice = expanded && imagesBlocked && !imagesLoaded;

  return (
    <RowFrame
      data-swipe-row={swipe.offset !== 0 ? 'active' : undefined}
      data-dragging={dragging ? 'true' : undefined}
      aria-label={`Message from ${sender}`}
      draggable={isDraggable}
      onDragStart={isDraggable ? handleDragStart : undefined}
      onDragEnd={isDraggable ? handleDragEnd : undefined}
      style={dragging ? { opacity: 0.4 } : undefined}
    >
      {isDraggable ? (
        <DragGhost ref={ghostRef} aria-hidden="true">
          <PaperclipIcon size={14} />
          <span>{subject || sender}</span>
        </DragGhost>
      ) : null}

      {hasSwipeLeft ? (
        <SwipeStripLeft
          style={{ width: leftStripWidth }}
          $visible={swipe.offset > 0}
          aria-hidden={swipe.offset <= 0}
        >
          {swipeActionsLeft.map((action) => {
            const Icon = action.icon;
            return (
              <SwipeActionButton
                key={action.id}
                type="button"
                $tone={action.tone ?? 'default'}
                aria-label={action.label}
                onClick={() => triggerAction(action)}
              >
                <Icon size={20} />
                {action.label}
              </SwipeActionButton>
            );
          })}
        </SwipeStripLeft>
      ) : null}

      {hasSwipeRight ? (
        <SwipeStripRight
          style={{ width: rightStripWidth }}
          $visible={swipe.offset < 0}
          aria-hidden={swipe.offset >= 0}
        >
          {swipeActionsRight.map((action) => {
            const Icon = action.icon;
            return (
              <SwipeActionButton
                key={action.id}
                type="button"
                $tone={action.tone ?? 'default'}
                aria-label={action.label}
                onClick={() => triggerAction(action)}
              >
                <Icon size={20} />
                {action.label}
              </SwipeActionButton>
            );
          })}
        </SwipeStripRight>
      ) : null}

      <RowContent
        $offset={swipe.offset}
        $animate={swipe.animate}
        $expanded={expanded}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={finishPointer}
        onPointerCancel={finishPointer}
      >
        <TopLine
          $expanded={expanded}
          onClick={onToggleExpanded ? handleHeaderClick : undefined}
        >
          <SenderColumn>
            <Sender $unread={unread}>{sender}</Sender>
            <HideOnDesktop>
              <Preview>{preview ?? subject}</Preview>
            </HideOnDesktop>
          </SenderColumn>

          <SubjectWrap>
            <SubjectLine>
              <Subject $unread={unread}>{subject}</Subject>
              <HideOnMobile>{preview ? <Preview>{preview}</Preview> : null}</HideOnMobile>
            </SubjectLine>
          </SubjectWrap>

          <RightMeta>
            <AttachmentIndicator
              style={{
                visibility: hasAttachments ? 'visible' : 'hidden',
                width: 16,
                display: 'inline-flex',
                justifyContent: 'center',
              }}
              role={hasAttachments ? 'img' : 'presentation'}
              title={hasAttachments ? 'Has attachments' : undefined}
              aria-label={hasAttachments ? 'Has attachments' : undefined}
            >
              <PaperclipIcon size={16} />
            </AttachmentIndicator>
            <DesktopUtilities $revealed={expanded || starred}>
              <StarToggle
                type="button"
                $starred={starred}
                aria-label={starred ? 'Unstar message' : 'Star message'}
                aria-pressed={starred}
                onClick={stopRowClick(onToggleStar)}
              >
                {starred ? <StarFilledIcon size={16} /> : <StarIcon size={16} />}
              </StarToggle>
              <HideOnMobile>
                <GhostButton
                  type="button"
                  aria-label="Open message actions"
                  onClick={stopRowClick(onOpenActions)}
                >
                  <MoreHorizontalIcon size={16} />
                </GhostButton>
              </HideOnMobile>
            </DesktopUtilities>
            <DateLabel>{dateLabel}</DateLabel>
            {onToggleExpanded ? (
              <GhostButton
                type="button"
                aria-label={expanded ? 'Collapse message' : 'Expand message'}
                onClick={stopRowClick(onToggleExpanded)}
              >
                <ToggleIcon size={16} />
              </GhostButton>
            ) : null}
          </RightMeta>
        </TopLine>

        {expanded ? (
          <ExpandedBlock>
            <MetaGrid>
              <dt>From:</dt>
              <dd>
                {sender}
                {senderEmail ? ` <${senderEmail}>` : ''}
              </dd>
              {receivedDateLabel ? (
                <>
                  <dt>Received:</dt>
                  <dd>{receivedDateLabel}</dd>
                </>
              ) : null}
              {recipient ? (
                <>
                  <dt>To:</dt>
                  <dd>{recipient}</dd>
                </>
              ) : null}
            </MetaGrid>

            {showAttachmentsList || showLoadImagesNotice ? (
              <ToolbarRow>
                {showAttachmentsList ? (
                  <AttachmentsList aria-label={`Attachments (${attachments?.length ?? 0})`}>
                    {attachments?.map((file) => (
                      <li key={file.id}>
                        <AttachmentChip
                          type="button"
                          onClick={stopRowClick(file.onClick)}
                        >
                          <PaperclipIcon size={14} />
                          <AttachmentName>{file.name}</AttachmentName>
                          {file.size ? <AttachmentSize>{file.size}</AttachmentSize> : null}
                        </AttachmentChip>
                      </li>
                    ))}
                  </AttachmentsList>
                ) : null}

                {showLoadImagesNotice ? (
                  <InlineNotice type="button" onClick={stopRowClick(onLoadImages)}>
                    <PaperclipIcon size={14} />
                    Load images
                  </InlineNotice>
                ) : null}
              </ToolbarRow>
            ) : null}

            <BodyFrame>{body ?? bodyPreview ?? 'Message details preview'}</BodyFrame>
          </ExpandedBlock>
        ) : null}
      </RowContent>
    </RowFrame>
  );
}
