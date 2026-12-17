import { ButtonHTMLAttributes, DragEvent as ReactDragEvent, useState, useLayoutEffect, useRef } from 'react';
import styled from 'styled-components';
import { SrOnly } from '../SrOnly';
import { adaptiveColor } from '../../theme/helpers';
import { MAIL_MESSAGE_DRAG_TYPE } from '../MailMessageRow';
import { createPortal } from 'react-dom';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import { FolderIcon, MoreHorizontalIcon } from '../Icons';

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
  /** Enable hierarchical rows for a flat, visible preorder of folders. */
  treeLabel?: string;
  getRowDragProps?: (
    id: string,
  ) => Pick<
    React.HTMLAttributes<HTMLDivElement>,
    'draggable' | 'onDragStart' | 'onDragEnd' | 'onDragEnter' | 'onDragOver' | 'onDrop' | 'onDragLeave'
  >;
  dropTarget?: string | null;
  actionLabel?: (name: string) => string;
  onActionTrigger?: (id: string, button: HTMLButtonElement) => void;
  actionsFolderId?: string | null;
  onSelect?: (id: string) => void;
  onToggleExpand?: (id: string) => void;
  /** Desktop popover items. Narrow screens retain the onMoreActions callback. */
  desktopActions?: (folder: MailFolderTreeItem) => ReadonlyArray<{
    label: string;
    icon?: React.ReactNode;
    disabled?: boolean;
    onSelect: () => void;
  }>;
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
  &[role='tree'] {
    padding: 0;
    [role='treeitem'] {
      box-sizing: border-box;
      cursor: pointer;
      min-height: ${({ theme }) => (theme.layout.navRail === 'labeled' ? '38px' : '32px')};
      padding: 1px 6px;
      border: 1px solid transparent;
      color: ${({ theme }) => theme.colors.text.primary};
    }
    [role='treeitem']:hover {
      background: color-mix(in srgb, currentColor 6%, transparent);
    }
    [aria-current='page'],
    [aria-current='page']:hover,
    [data-drop='true'] {
      background: var(
        --active-color,
        color-mix(in srgb, ${({ theme }) => theme.colors.primary} 14%, transparent)
      );
    }
    [data-drop='true'] {
      outline: 1px dashed currentColor;
    }
    [aria-haspopup='menu'] {
      width: 26px;
      height: 26px;
      border-radius: 6px;
    }
    [role='treeitem'] > div:first-child,
    [data-label] {
      min-width: 0;
    }
    [data-label] {
      color: inherit;
    }
    [data-label] > span {
      min-width: 0;
    }
    [data-label] > span > span:last-child {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
  }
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
  transition:
    background ${({ theme }) => theme.transitions.fast},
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
  color: ${({ theme, $active }) => ($active ? theme.colors.primaryDark : theme.colors.text.primary)};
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
  &[aria-haspopup='menu']:hover,
  &[aria-expanded='true'] {
    background: var(--active-color, color-mix(in srgb, currentColor 10%, transparent));
    color: ${({ theme }) => theme.colors.text.primary};
  }
`;

const ActionPanel = styled.div`
  position: fixed;
  z-index: ${({ theme }) => theme.zIndex.dropdown};
  box-sizing: border-box;
  width: min(252px, calc(100vw - 16px));
  padding: 5px;
  overflow: auto;
  overscroll-behavior: contain;
  color: var(--text-color, ${({ theme }) => theme.colors.text.primary});
  background: var(--card-background, ${({ theme }) => theme.colors.surface});
  border: 1px solid var(--border-color, ${({ theme }) => theme.colors.border});
  border-radius: 10px;
  box-shadow: ${({ theme }) => theme.shadows.lg};

  button {
    display: flex;
    align-items: center;
    gap: 8px;
    min-height: 36px;
    width: 100%;
    padding: 8px 10px;
    border: 0;
    background: transparent;
    color: inherit;
    border-radius: 6px;
    text-align: left;
    font: 500 14px/1.35 ${({ theme }) => theme.typography.fontFamily.sans};
    cursor: pointer;
  }
  button:disabled {
    opacity: 0.45;
    cursor: not-allowed;
  }
  button:enabled:hover,
  button:focus-visible {
    background: var(--active-color, color-mix(in srgb, currentColor 10%, transparent));
  }
  button:last-child:not(:first-child) {
    margin-top: 4px;
    border-top: 1px solid var(--border-color, ${({ theme }) => theme.colors.border});
  }
`;

function DesktopActions({
  item,
  actions,
}: {
  item: MailFolderTreeItem;
  actions: NonNullable<MailFolderTreeProps['desktopActions']>;
}) {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const label = 'More actions for ' + item.name;

  useLayoutEffect(() => {
    if (!open) return;
    const button = trigger.current!;
    const menu = panel.current!;
    // A portal can sit outside the active scheme's CSS scope.
    const scope = window.getComputedStyle(button);
    for (const token of ['--text-color', '--card-background', '--border-color', '--active-color']) {
      const value = scope.getPropertyValue(token);
      if (value) menu.style.setProperty(token, value);
    }
    const rect = button.getBoundingClientRect();
    const below = window.innerHeight - rect.bottom - 12;
    const above = rect.top - 12;
    const flip = below < menu.scrollHeight && above > below;
    menu.style.maxHeight = Math.max(0, flip ? above : below) + 'px';
    menu.style.left =
      Math.max(8, Math.min(rect.right - menu.offsetWidth, window.innerWidth - menu.offsetWidth - 8)) + 'px';
    menu.style.top = (flip ? rect.top - menu.offsetHeight - 4 : rect.bottom + 4) + 'px';
    (menu.querySelector<HTMLButtonElement>('button:enabled') ?? menu).focus({ preventScroll: true });
    function close(event: Event) {
      if (event.target instanceof Node && (button.contains(event.target) || menu.contains(event.target)))
        return;
      setOpen(false);
    }
    const events = ['pointerdown', 'focusin', 'scroll', 'resize'];
    events.forEach((name) => window.addEventListener(name, close, true));
    return () => {
      events.forEach((name) => window.removeEventListener(name, close, true));
      if (menu.contains(document.activeElement)) button.focus({ preventScroll: true });
    };
  }, [open]);

  return (
    <>
      <MoreButton
        ref={trigger}
        type="button"
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        <MoreHorizontalIcon size={16} />
      </MoreButton>
      {open &&
        createPortal(
          <ActionPanel
            ref={panel}
            role="menu"
            tabIndex={-1}
            aria-label={label}
            onKeyDown={(event) => {
              if (event.key === 'Escape' || event.key === 'Tab') {
                event.stopPropagation();
                trigger.current?.focus({ preventScroll: true });
                setOpen(false);
                return;
              }
              const items = Array.from(
                event.currentTarget.querySelectorAll<HTMLButtonElement>('button:enabled'),
              );
              const index = items.indexOf(document.activeElement as HTMLButtonElement);
              const next = { ArrowDown: index + 1, ArrowUp: index - 1, Home: 0, End: items.length - 1 }[
                event.key
              ];
              if (typeof next === 'number' && items.length) {
                event.preventDefault();
                items[(next + items.length) % items.length].focus();
              }
            }}
          >
            {actions(item).map((action) => (
              <button
                key={action.label}
                type="button"
                role="menuitem"
                disabled={action.disabled}
                onClick={() => {
                  trigger.current?.focus({ preventScroll: true });
                  setOpen(false);
                  action.onSelect();
                }}
              >
                {action.icon}
                {action.label}
              </button>
            ))}
          </ActionPanel>,
          document.body,
        )}
    </>
  );
}

export function MailFolderTree({
  items,
  treeLabel,
  getRowDragProps,
  dropTarget,
  actionLabel,
  onActionTrigger,
  actionsFolderId,
  onSelect,
  onToggleExpand,
  onMoreActions,
  desktopActions,
  onDropMessage,
  folderFilterValue,
  onFolderFilterChange,
  folderFilterPlaceholder = 'Find folder…',
}: MailFolderTreeProps) {
  const desktop = useMediaQuery('(min-width: 881px)');
  const [dropTargetId, setDropTargetId] = useState<string | null>(null);
  const showFilter = typeof folderFilterValue === 'string' && typeof onFolderFilterChange === 'function';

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
      <Tree role={treeLabel ? 'tree' : 'list'} aria-label={treeLabel || 'Folders'}>
        {items.map((item) => {
          const depth = item.depth ?? 0;
          const active = Boolean(item.active);
          const hasUnread = (item.unread ?? 0) > 0;
          const canExpand = Boolean(item.hasChildren);
          const dropEnabled = item.acceptsDrops !== false && Boolean(onDropMessage);
          const isDropTarget = dropEnabled && dropTargetId === item.id;
          const isDropRejected = item.acceptsDrops === false && dropTargetId === item.id;
          return (
            <Row
              role={treeLabel ? 'treeitem' : 'listitem'}
              aria-level={treeLabel ? depth + 1 : undefined}
              aria-current={treeLabel && active ? 'page' : undefined}
              aria-expanded={treeLabel && canExpand ? !!item.expanded : undefined}
              tabIndex={treeLabel ? 0 : undefined}
              data-drop={dropTarget === item.id}
              onClick={treeLabel ? () => onSelect?.(item.id) : undefined}
              onKeyDown={
                treeLabel
                  ? (e) => {
                      if (e.target !== e.currentTarget) return;
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onSelect?.(item.id);
                      }
                      if (canExpand && e.key === (item.expanded ? 'ArrowLeft' : 'ArrowRight')) {
                        e.preventDefault();
                        onToggleExpand?.(item.id);
                      }
                      const sibling =
                        e.key === 'ArrowDown'
                          ? e.currentTarget.nextElementSibling
                          : e.key === 'ArrowUp'
                            ? e.currentTarget.previousElementSibling
                            : null;
                      if (sibling instanceof HTMLElement) {
                        e.preventDefault();
                        sibling.focus();
                      }
                    }
                  : undefined
              }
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
              {...getRowDragProps?.(item.id)}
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
                    <span
                      style={{ width: 18, display: 'inline-flex', justifyContent: 'center' }}
                      aria-hidden="true"
                    />
                  )}
                </FolderMeta>
                <FolderButton
                  data-label=""
                  role={treeLabel ? undefined : 'button'}
                  tabIndex={treeLabel ? undefined : 0}
                  aria-label={item.name}
                  $active={active}
                  onClick={treeLabel ? undefined : () => onSelect?.(item.id)}
                  onKeyDown={(event) => {
                    if (!treeLabel && (event.key === 'Enter' || event.key === ' ')) {
                      event.preventDefault();
                      onSelect?.(item.id);
                    }
                  }}
                >
                  <FolderMeta>
                    {item.icon ? (
                      <span
                        style={{
                          color: active ? 'inherit' : 'inherit',
                          display: 'flex',
                          alignItems: 'center',
                        }}
                      >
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
              <FolderMeta onClick={(e) => e.stopPropagation()}>
                {hasUnread ? <UnreadPill>{item.unread}</UnreadPill> : null}
                {desktop && desktopActions ? (
                  <DesktopActions item={item} actions={desktopActions} />
                ) : (
                  <MoreButton
                    type="button"
                    aria-haspopup={onActionTrigger ? 'menu' : undefined}
                    aria-expanded={onActionTrigger ? actionsFolderId === item.id : undefined}
                    aria-label={actionLabel?.(item.name) ?? `More actions for ${item.name}`}
                    onClick={(e) =>
                      onActionTrigger ? onActionTrigger(item.id, e.currentTarget) : onMoreActions?.(item.id)
                    }
                  >
                    {onActionTrigger ? <MoreHorizontalIcon size={16} /> : '...'}
                  </MoreButton>
                )}
              </FolderMeta>
            </Row>
          );
        })}
      </Tree>
    </>
  );
}

// Consumers pinned to earlier releases can retain their existing tree until upgrade.
MailFolderTree.supportsTreeRows = true;
