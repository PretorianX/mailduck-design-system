import styled from 'styled-components';
import type { FreeBusySegment, FreeBusyStatus } from '../WebmailCalendar/calendarTypes';

export interface FreeBusyStripProps {
  windowStart: string;
  windowEnd: string;
  segments: FreeBusySegment[];
  /** Accessible name for the strip. */
  label?: string;
}

const STATUS_LABEL: Record<FreeBusyStatus, string> = {
  free: 'Free',
  busy: 'Busy',
  tentative: 'Tentative',
  unknown: 'Unknown',
};

const Root = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.xs};
  font-family: ${({ theme }) => theme.typography.fontFamily.sans};
`;

const Track = styled.div`
  position: relative;
  height: 14px;
  border-radius: ${({ theme }) => theme.borderRadius.sm};
  background: ${({ theme }) => theme.colors.gray[200]};
  overflow: hidden;
`;

const Segment = styled.span<{ $left: number; $width: number; $status: FreeBusyStatus }>`
  position: absolute;
  top: 0;
  bottom: 0;
  left: ${({ $left }) => `${$left}%`};
  width: ${({ $width }) => `${$width}%`};
  background: ${({ theme, $status }) => {
    if ($status === 'busy') return theme.colors.error;
    if ($status === 'tentative') return theme.colors.warning;
    if ($status === 'unknown') return theme.colors.gray[400];
    return theme.colors.success;
  }};
`;

const Hint = styled.p`
  margin: 0;
  font-size: ${({ theme }) => theme.typography.fontSize.xs};
  color: ${({ theme }) => theme.colors.text.secondary};
`;

function toMs(iso: string): number {
  return new Date(iso).getTime();
}

function segmentGeometry(
  windowStart: string,
  windowEnd: string,
  segment: FreeBusySegment,
): { left: number; width: number } | null {
  const winStart = toMs(windowStart);
  const winEnd = toMs(windowEnd);
  const span = winEnd - winStart;
  if (span <= 0) return null;

  const start = Math.max(toMs(segment.start), winStart);
  const end = Math.min(toMs(segment.end), winEnd);
  if (end <= start) return null;

  return {
    left: ((start - winStart) / span) * 100,
    width: ((end - start) / span) * 100,
  };
}

/** Compact availability bar for a selected event window. */
export function FreeBusyStrip({
  windowStart,
  windowEnd,
  segments,
  label = 'Availability',
}: FreeBusyStripProps) {
  const visible = segments
    .map((segment) => {
      const geometry = segmentGeometry(windowStart, windowEnd, segment);
      if (!geometry) return null;
      return { segment, ...geometry };
    })
    .filter((item): item is NonNullable<typeof item> => item !== null);

  return (
    <Root>
      <Track role="img" aria-label={label}>
        {visible.map(({ segment, left, width }, index) => (
          <Segment
            key={`${segment.start}-${segment.end}-${index}`}
            $left={left}
            $width={width}
            $status={segment.status}
            aria-label={STATUS_LABEL[segment.status]}
          />
        ))}
      </Track>
      {visible.length === 0 ? <Hint>No conflicts in this range</Hint> : null}
    </Root>
  );
}
