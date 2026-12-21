import {
  KeyboardEvent,
  MouseEvent,
  ReactNode,
  useMemo,
} from 'react';
import styled, { css } from 'styled-components';
import { EmptyState } from '../EmptyState';
import { LoadingState } from '../LoadingState';

export type TableAlign = 'left' | 'center' | 'right';
export type TableDensity = 'compact' | 'default';
export type TableSortDirection = 'ascending' | 'descending';

export interface TableColumn<T> {
  key: string;
  header: ReactNode;
  align?: TableAlign;
  width?: string | number;
  sortable?: boolean;
  render?: (row: T, rowIndex: number) => ReactNode;
}

export interface TableProps<T> {
  columns: TableColumn<T>[];
  data: T[];
  rowKey: (row: T, index: number) => string;
  density?: TableDensity;
  stickyHeader?: boolean;
  maxHeight?: string;
  loading?: boolean;
  empty?: ReactNode;
  sortKey?: string;
  sortDirection?: TableSortDirection;
  onSortChange?: (key: string, direction: TableSortDirection) => void;
  onRowActivate?: (row: T, index: number) => void;
  caption?: string;
}

const Wrapper = styled.div<{ $maxHeight?: string }>`
  width: 100%;
  overflow-x: auto;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.borderRadius.xl};
  background: ${({ theme }) => theme.colors.surface};

  ${({ $maxHeight }) =>
    $maxHeight &&
    css`
      overflow: auto;
      max-height: ${$maxHeight};
    `}
`;

const StyledTable = styled.table`
  width: 100%;
  border-collapse: collapse;
  font-family: ${({ theme }) => theme.typography.fontFamily.sans};
  color: ${({ theme }) => theme.colors.text.primary};
`;

const Caption = styled.caption`
  caption-side: top;
  text-align: left;
  padding: ${({ theme }) => `${theme.spacing.sm} ${theme.spacing.md}`};
  color: ${({ theme }) => theme.colors.text.muted};
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
`;

const HeadCell = styled.th<{
  $align: TableAlign;
  $sticky: boolean;
  $width?: string;
}>`
  text-align: ${({ $align }) => $align};
  width: ${({ $width }) => $width ?? 'auto'};
  padding: ${({ theme }) => `${theme.spacing.sm} ${theme.spacing.md}`};
  font-size: ${({ theme }) => theme.typography.fontSize.xs};
  font-weight: ${({ theme }) => theme.typography.fontWeight.semibold};
  color: ${({ theme }) => theme.colors.text.muted};
  background: ${({ theme }) =>
    theme.mode === 'dark' ? theme.colors.surface : theme.colors.gray[100]};
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
  white-space: nowrap;

  ${({ $sticky, theme }) =>
    $sticky &&
    css`
      position: sticky;
      top: 0;
      z-index: ${theme.zIndex.sticky};
    `}
`;

const SortButton = styled.button`
  display: inline-flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.xs};
  border: none;
  background: transparent;
  color: inherit;
  font: inherit;
  cursor: pointer;
  padding: 0;

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.colors.accent};
    outline-offset: 2px;
  }
`;

const BodyRow = styled.tr<{ $interactive: boolean; $compact: boolean }>`
  cursor: ${({ $interactive }) => ($interactive ? 'pointer' : 'default')};

  &:hover td {
    background: ${({ theme }) => theme.colors.surfaceHover};
  }

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.colors.accent};
    outline-offset: -2px;
  }

  td {
    padding: ${({ theme, $compact }) =>
      $compact
        ? `${theme.spacing.xs} ${theme.spacing.md}`
        : `${theme.spacing.sm} ${theme.spacing.md}`};
  }
`;

const BodyCell = styled.td<{ $align: TableAlign }>`
  text-align: ${({ $align }) => $align};
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  vertical-align: middle;
`;

const StateCell = styled.td`
  padding: ${({ theme }) => theme.spacing.lg};
`;

const INTERACTIVE_SELECTOR =
  'button, a, input, select, textarea, label, [role="button"], [role="link"], [contenteditable="true"]';

function isInteractiveTarget(target: EventTarget | null): boolean {
  return target instanceof Element && Boolean(target.closest(INTERACTIVE_SELECTOR));
}

function cellValue<T>(row: T, key: string): ReactNode {
  if (row && typeof row === 'object' && key in (row as object)) {
    const value = (row as Record<string, unknown>)[key];
    if (value == null) return '';
    return String(value);
  }
  return '';
}

function widthValue(width?: string | number): string | undefined {
  if (width == null) return undefined;
  return typeof width === 'number' ? `${width}px` : width;
}

export function Table<T>({
  columns,
  data,
  rowKey,
  density = 'default',
  stickyHeader = false,
  maxHeight,
  loading = false,
  empty,
  sortKey,
  sortDirection = 'ascending',
  onSortChange,
  onRowActivate,
  caption,
}: TableProps<T>) {
  const compact = density === 'compact';
  const colSpan = columns.length;

  const nextDirection = useMemo(() => {
    return (key: string): TableSortDirection => {
      if (sortKey === key && sortDirection === 'ascending') return 'descending';
      return 'ascending';
    };
  }, [sortDirection, sortKey]);

  const handleRowKeyDown = (
    event: KeyboardEvent<HTMLTableRowElement>,
    row: T,
    index: number,
  ) => {
    if (!onRowActivate) return;
    if (event.target !== event.currentTarget) return;
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onRowActivate(row, index);
    }
  };

  const handleRowClick = (
    event: MouseEvent<HTMLTableRowElement>,
    row: T,
    index: number,
  ) => {
    if (!onRowActivate || isInteractiveTarget(event.target)) return;
    onRowActivate(row, index);
  };

  const scrollMaxHeight = stickyHeader ? (maxHeight ?? '70vh') : undefined;

  return (
    <Wrapper $maxHeight={scrollMaxHeight}>
      <StyledTable>
        {caption ? <Caption>{caption}</Caption> : null}
        <thead>
          <tr>
            {columns.map((column) => {
              const align = column.align ?? 'left';
              const sortable = Boolean(column.sortable);
              const ariaSort = sortable
                ? sortKey === column.key
                  ? sortDirection
                  : 'none'
                : undefined;
              return (
                <HeadCell
                  key={column.key}
                  $align={align}
                  $sticky={stickyHeader}
                  $width={widthValue(column.width)}
                  aria-sort={ariaSort}
                  scope="col"
                >
                  {sortable && onSortChange ? (
                    <SortButton
                      type="button"
                      onClick={() =>
                        onSortChange(column.key, nextDirection(column.key))
                      }
                    >
                      {column.header}
                    </SortButton>
                  ) : (
                    column.header
                  )}
                </HeadCell>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {loading ? (
            <tr>
              <StateCell colSpan={colSpan}>
                <LoadingState message="Loading rows" />
              </StateCell>
            </tr>
          ) : data.length === 0 ? (
            <tr>
              <StateCell colSpan={colSpan}>
                {empty ?? <EmptyState title="No rows" />}
              </StateCell>
            </tr>
          ) : (
            data.map((row, index) => (
              <BodyRow
                key={rowKey(row, index)}
                $interactive={Boolean(onRowActivate)}
                $compact={compact}
                tabIndex={onRowActivate ? 0 : undefined}
                onClick={(event) => handleRowClick(event, row, index)}
                onKeyDown={(event) => handleRowKeyDown(event, row, index)}
              >
                {columns.map((column) => (
                  <BodyCell key={column.key} $align={column.align ?? 'left'}>
                    {column.render
                      ? column.render(row, index)
                      : cellValue(row, column.key)}
                  </BodyCell>
                ))}
              </BodyRow>
            ))
          )}
        </tbody>
      </StyledTable>
    </Wrapper>
  );
}

export { Table as DataTable };
