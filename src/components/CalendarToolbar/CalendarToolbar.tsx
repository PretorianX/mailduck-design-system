import styled from 'styled-components';
import { Button } from '../Button';
import { IconButton } from '../IconButton';
import { ChevronLeftIcon, ChevronRightIcon } from '../Icons';

export type CalendarViewId = 'day' | 'week' | 'month' | 'agenda';

export interface CalendarToolbarProps {
  /** Human-readable period label, e.g. "Nov 24 – 30, 2026". */
  label: string;
  view: CalendarViewId;
  onViewChange: (view: CalendarViewId) => void;
  onPrev: () => void;
  onNext: () => void;
  onToday: () => void;
  /** Subset of view toggles. Defaults to Day / Week / Month / Agenda. */
  views?: Array<{ id: CalendarViewId; label: string }>;
}

const DEFAULT_VIEWS: Array<{ id: CalendarViewId; label: string }> = [
  { id: 'day', label: 'Day' },
  { id: 'week', label: 'Week' },
  { id: 'month', label: 'Month' },
  { id: 'agenda', label: 'Agenda' },
];

const Bar = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.md};
  padding: ${({ theme }) => `${theme.spacing.sm} ${theme.spacing.lg}`};
  background: ${({ theme }) => theme.colors.surface};
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
  color: ${({ theme }) => theme.colors.text.primary};
  font-family: ${({ theme }) => theme.typography.fontFamily.sans};
`;

const NavGroup = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.xs};
`;

const Label = styled.h2`
  flex: 1 1 auto;
  min-width: 0;
  margin: 0;
  font-size: ${({ theme }) => theme.typography.fontSize.lg};
  font-weight: ${({ theme }) => theme.typography.fontWeight.semibold};
  color: ${({ theme }) => theme.colors.text.primary};
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

const ViewGroup = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.xs};
`;

export function CalendarToolbar({
  label,
  view,
  onViewChange,
  onPrev,
  onNext,
  onToday,
  views = DEFAULT_VIEWS,
}: CalendarToolbarProps) {
  return (
    <Bar role="toolbar" aria-label="Calendar controls">
      <NavGroup>
        <Button type="button" variant="secondary" size="sm" onClick={onToday}>
          Today
        </Button>
        <IconButton type="button" aria-label="Previous period" onClick={onPrev}>
          <ChevronLeftIcon size={18} />
        </IconButton>
        <IconButton type="button" aria-label="Next period" onClick={onNext}>
          <ChevronRightIcon size={18} />
        </IconButton>
      </NavGroup>
      <Label>{label}</Label>
      <ViewGroup role="group" aria-label="Calendar view">
        {views.map((item) => {
          const active = item.id === view;
          return (
            <Button
              key={item.id}
              type="button"
              size="sm"
              variant={active ? 'primary' : 'ghost'}
              aria-pressed={active}
              onClick={() => onViewChange(item.id)}
            >
              {item.label}
            </Button>
          );
        })}
      </ViewGroup>
    </Bar>
  );
}
