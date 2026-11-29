import { ButtonHTMLAttributes, DragEvent as ReactDragEvent, useState } from 'react';
import styled from 'styled-components';
import { SrOnly } from '../SrOnly';
import { adaptiveColor } from '../../theme/helpers';
import { MAIL_MESSAGE_DRAG_TYPE } from '../MailMessageRow';
import { FolderIcon } from '../Icons';

export interface MailFolderTreeItem {
  id: string;
  name: string;
  unread?: number;
  depth?: number;
  active?: boolean;
  expanded?: boolean;
  hasChildren?: boolean;
  icon?: React.ReactNode;
  /** When false the folder rejects drops (e.g. read-only/system folders). */
  acceptsDrops?: boolean;
}

export interface MailFolderTreeProps {
  items: MailFolderTreeItem[];
  onSelect?: (id: string) => void;
  onToggleExpand?: (id: string) => void;
  onMoreActions?: (id: string) => void;
  /** Drop a dragged message id onto a folder. */
  onDropMessage?: (folderId: string, messageId: string) => void;
  /** Optional “find folder” filter (matches duckwebmail sidebar). */
  folderFilterValue?: string;
  onFolderFilterChange?: (value: string) => void;
  folderFilterPlaceholder?: string;
}

const FilterRow = styled.div`
  padding: ${({ theme }) => `${theme.spacing.xs} ${theme.spacing.sm} ${theme.spacing.sm}`};
`;

const FilterInput = styled.input`
  width: 100%;
  box-sizing: border-box;
  padding: ${({ theme }) => `${theme.spacing.xs} ${theme.spacing.sm}`};
  border-radius: ${({ theme }) => theme.borderRadius.md};
  border: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.surface};
  color: ${({ theme }) => theme.colors.text.primary};
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  font-family: ${({ theme }) => theme.typography.fontFamily.sans};
`;

const Tree = styled.div`
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: ${({ theme }) => `${theme.spacing.xs} ${theme.spacing.sm}`};
`;

const Row = styled.div<{ $active: boolean; $dropTarget: boolean; $dropDisabled: boolean }>`
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 34px;
  padding: ${({ theme }) => `${theme.spacing.xs} ${theme.spacing.sm}`};
  border-radius: ${({ theme }) => theme.borderRadius.md};
  border: 2px dashed transparent;
  background: ${({ theme, $active, $dropTarget }) =>
    $dropTarget
      ? adaptiveColor(theme, 'rgba(246, 217, 194, 0.7)', 'rgba(246, 217, 194, 0.24)')
      : $active
      ? adaptiveColor(theme, 'rgba(246, 217, 194, 0.56)', 'rgba(246, 217, 194, 0.18)')
      : 'transparent'};
  border-color: ${({ theme, $dropTarget, $dropDisabled }) =>
    $dropTarget && !$dropDisabled
      ? theme.colors.primary
      : $dropDisabled
      ? adaptiveColor(theme, theme.colors.border, 'rgba(255,255,255,0.08)')
      : 'transparent'};
  transition: background ${({ theme }) => theme.transitions.fast},
    border-color ${({ theme }) => theme.transitions.fast};
  opacity: ${({ $dropDisabled }) => ($dropDisabled ? 0.6 : 1)};

  &:hover {
    background: ${({ theme, $active, $dropTarget }) =>
      $dropTarget
        ? adaptiveColor(theme, 'rgba(246, 217, 194, 0.7)', 'rgba(246, 217, 194, 0.24)')
        : $active
        ? adaptiveColor(theme, 'rgba(246, 217, 194, 0.66)', 'rgba(246, 217, 194, 0.24)')
        : adaptiveColor(theme, 'rgba(255,255,255,0.62)', 'rgba(255,255,255,0.06)')};
  }
`;

const FolderButton = styled.div<{ $active: boolean }>`
  color: ${({ theme, $active }) =>
    $active ? theme.colors.primaryDark : theme.colors.text.primary};
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  font-weight: ${({ theme, $active }) =>
    $active ? theme.typography.fontWeight.semibold : theme.typography.fontWeight.regular};
  font-family: ${({ theme }) => theme.typography.fontFamily.sans};
  display: inline-flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.xs};
  cursor: pointer;
  padding: 0;
  margin: 0;
`;

const FolderMeta = styled.span`
  display: inline-flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.xs};
`;

const Branch = styled.span`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 14px;
  color: ${({ theme }) => theme.colors.text.secondary};
  font-size: 12px;
  flex-shrink: 0;
`;

const ExpandButton = styled.button`
  border: none;
  background: transparent;
  color: ${({ theme }) => theme.colors.text.secondary};
  width: 18px;
  height: 18px;
  padding: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: ${({ theme }) => theme.borderRadius.sm};
  cursor: pointer;
`;

const UnreadPill = styled.span`
  min-width: 20px;
  height: 18px;
  padding: 0 6px;
  border-radius: ${({ theme }) => theme.borderRadius.full};
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 11px;
  font-weight: ${({ theme }) => theme.typography.fontWeight.semibold};
  background: ${({ theme }) => theme.colors.primaryLight};
  color: ${({ theme }) => theme.colors.primaryDark};
`;

const MoreButton = styled.button<ButtonHTMLAttributes<HTMLButtonElement>>`
  border: none;
  background: transparent;
  color: ${({ theme }) => theme.colors.text.secondary};
  width: 24px;
  height: 24px;
  padding: 0;
  border-radius: ${({ theme }) => theme.borderRadius.sm};
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
`;

export function MailFolderTree({
  items,
  onSelect,
  onToggleExpand,
  onMoreActions,
  onDropMessage,
  folderFilterValue,
  onFolderFilterChange,
  folderFilterPlaceholder = 'Find folder…',
}: MailFolderTreeProps) {
  const [dropTargetId, setDropTargetId] = useState<string | null>(null);
  const showFilter =
    typeof folderFilterValue === 'string' && typeof onFolderFilterChange === 'function';

  function dragHasMessage(event: ReactDragEvent<HTMLDivElement>) {
    return Array.from(event.dataTransfer.types).includes(MAIL_MESSAGE_DRAG_TYPE);
  }

  return (
    <>
      {showFilter ? (
        <FilterRow>
          <label style={{ display: 'block', width: '100%', position: 'relative' }}>
            <SrOnly>Find folder</SrOnly>
            <FilterInput
              type="search"
              value={folderFilterValue}
              placeholder={folderFilterPlaceholder}
              onChange={(e) => onFolderFilterChange(e.target.value)}
              aria-label="Find folder"
            />
          </label>
        </FilterRow>
      ) : null}
      <Tree role="list" aria-label="Folders">
      {items.map((item) => {
        const depth = item.depth ?? 0;
        const active = Boolean(item.active);
        const hasUnread = (item.unread ?? 0) > 0;
        const canExpand = Boolean(item.hasChildren);
        const dropEnabled = item.acceptsDrops !== false && Boolean(onDropMessage);
        const isDropTarget = dropEnabled && dropTargetId === item.id;
        const isDropRejected =
          item.acceptsDrops === false && dropTargetId === item.id;
        return (
          <Row
            role="listitem"
            key={item.id}
            $active={active}
            $dropTarget={isDropTarget}
            $dropDisabled={isDropRejected}
            onDragEnter={
              onDropMessage
                ? (event) => {
                    if (!dragHasMessage(event)) return;
                    event.preventDefault();
                    setDropTargetId(item.id);
                  }
                : undefined
            }
            onDragOver={
              onDropMessage
                ? (event) => {
                    if (!dragHasMessage(event)) return;
                    event.preventDefault();
                    event.dataTransfer.dropEffect = dropEnabled ? 'move' : 'none';
                  }
                : undefined
            }
            onDragLeave={
              onDropMessage
                ? () => setDropTargetId((current) => (current === item.id ? null : current))
                : undefined
            }
            onDrop={
              onDropMessage
                ? (event) => {
                    if (!dragHasMessage(event)) return;
                    event.preventDefault();
                    setDropTargetId(null);
                    if (!dropEnabled) return;
                    const messageId = event.dataTransfer.getData(MAIL_MESSAGE_DRAG_TYPE);
                    if (messageId) onDropMessage(item.id, messageId);
                  }
                : undefined
            }
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <FolderMeta style={{ marginLeft: depth * 12 }}>
                {canExpand ? (
                  <ExpandButton
                    type="button"
                    aria-label={`${item.expanded ? 'Collapse' : 'Expand'} ${item.name}`}
                    onClick={(event) => {
                      event.stopPropagation();
                      onToggleExpand?.(item.id);
                    }}
                  >
                    {item.expanded ? '▾' : '▸'}
                  </ExpandButton>
                ) : (
                  <span style={{ width: 18, display: 'inline-flex', justifyContent: 'center' }} aria-hidden="true" />
                )}
              </FolderMeta>
              <FolderButton
                role="button"
                tabIndex={0}
                aria-label={item.name}
                $active={active}
                onClick={() => onSelect?.(item.id)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    onSelect?.(item.id);
                  }
                }}
              >
                <FolderMeta>
                  {item.icon ? (
                    <span style={{ color: active ? 'inherit' : 'inherit', display: 'flex', alignItems: 'center' }}>
                      {item.icon}
                    </span>
                  ) : (
                    <span style={{ color: 'inherit', display: 'flex', alignItems: 'center' }}>
                      <FolderIcon size={16} />
                    </span>
                  )}
                  <span>{item.name}</span>
                </FolderMeta>
              </FolderButton>
            </div>
            <FolderMeta>
              {hasUnread ? <UnreadPill>{item.unread}</UnreadPill> : null}
              <MoreButton
                type="button"
                aria-label={`More actions for ${item.name}`}
                onClick={() => onMoreActions?.(item.id)}
              >
                ...
              </MoreButton>
            </FolderMeta>
          </Row>
        );
      })}
    </Tree>
    </>
  );
}
