import styled from 'styled-components';
import { Button } from '../Button';

export interface PaginationProps {
  page: number;
  pageSize: number;
  total?: number;
  hasMore?: boolean;
  pageSizeOptions?: number[];
  onPageChange: (page: number) => void;
  onPageSizeChange?: (pageSize: number) => void;
}

const Nav = styled.nav`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.md};
  font-family: ${({ theme }) => theme.typography.fontFamily.sans};
  color: ${({ theme }) => theme.colors.text.muted};
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
`;

const Summary = styled.span`
  color: ${({ theme }) => theme.colors.text.muted};
`;

const Indicator = styled.span`
  min-width: 1.5em;
  text-align: center;
  color: ${({ theme }) => theme.colors.text.primary};
  font-weight: ${({ theme }) => theme.typography.fontWeight.semibold};
`;

const SizeLabel = styled.label`
  display: inline-flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.sm};
`;

const SizeSelect = styled.select`
  height: 36px;
  border-radius: ${({ theme }) => theme.borderRadius.md};
  border: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.surface};
  color: ${({ theme }) => theme.colors.text.primary};
  font-family: inherit;
  padding: 0 ${({ theme }) => theme.spacing.sm};
`;

function normalizePageSize(pageSize: number): number {
  if (!Number.isFinite(pageSize)) return 1;
  return Math.max(1, Math.floor(pageSize));
}

function normalizePage(page: number, lastPage?: number): number {
  const safePage = Number.isFinite(page) ? Math.max(1, Math.floor(page)) : 1;
  if (lastPage == null) return safePage;
  return Math.min(safePage, lastPage);
}

function rangeSummary(page: number, pageSize: number, total: number): string {
  if (total === 0) return '0 of 0';
  const start = (page - 1) * pageSize + 1;
  const end = Math.min(page * pageSize, total);
  return `${start}–${end} of ${total}`;
}

export function Pagination({
  page,
  pageSize,
  total,
  hasMore = false,
  pageSizeOptions,
  onPageChange,
  onPageSizeChange,
}: PaginationProps) {
  const knownTotal = typeof total === 'number' && Number.isFinite(total);
  const safeTotal = knownTotal ? Math.max(0, total) : undefined;
  const safePageSize = normalizePageSize(pageSize);
  const lastPage =
    safeTotal != null ? Math.max(1, Math.ceil(safeTotal / safePageSize)) : undefined;
  const safePage = normalizePage(page, lastPage);
  const canPrev = safePage > 1;
  const canNext = safeTotal != null ? safePage < (lastPage ?? 1) : hasMore;
  const summary =
    safeTotal != null
      ? rangeSummary(safePage, safePageSize, safeTotal)
      : `Page ${safePage}`;

  const changePage = (next: number) => {
    onPageChange(normalizePage(next, lastPage));
  };

  return (
    <Nav aria-label="Pagination">
      <Summary>{summary}</Summary>
      {pageSizeOptions && onPageSizeChange ? (
        <SizeLabel>
          Rows per page
          <SizeSelect
            aria-label="Rows per page"
            value={safePageSize}
            onChange={(event) =>
              onPageSizeChange(normalizePageSize(Number(event.target.value)))
            }
          >
            {pageSizeOptions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </SizeSelect>
        </SizeLabel>
      ) : null}
      <Button
        type="button"
        variant="secondary"
        size="sm"
        disabled={!canPrev}
        onClick={() => changePage(safePage - 1)}
        aria-label="Previous page"
      >
        Previous
      </Button>
      <Indicator aria-current="page">{safePage}</Indicator>
      <Button
        type="button"
        variant="secondary"
        size="sm"
        disabled={!canNext}
        onClick={() => changePage(safePage + 1)}
        aria-label="Next page"
      >
        Next
      </Button>
    </Nav>
  );
}
