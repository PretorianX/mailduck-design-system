import styled, { css } from 'styled-components';

export type MeterTone = 'default' | 'accent' | 'success' | 'error';
export type MeterSize = 'sm' | 'md';

export interface MeterProps {
  value: number;
  min?: number;
  max?: number;
  tone?: MeterTone;
  size?: MeterSize;
  label?: string;
  valueText?: string;
  'aria-label'?: string;
}

const Wrap = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.xs};
  font-family: ${({ theme }) => theme.typography.fontFamily.sans};
`;

const Meta = styled.div`
  display: flex;
  justify-content: space-between;
  gap: ${({ theme }) => theme.spacing.sm};
  color: ${({ theme }) => theme.colors.text.muted};
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
`;

const Track = styled.div<{ $size: MeterSize }>`
  width: 100%;
  overflow: hidden;
  border-radius: ${({ theme }) => theme.borderRadius.full};
  background: ${({ theme }) => theme.colors.track};
  ${({ $size }) =>
    $size === 'sm'
      ? css`
          height: 6px;
        `
      : css`
          height: 10px;
        `}
`;

const Fill = styled.div<{ $tone: MeterTone; $percent: number }>`
  height: 100%;
  width: ${({ $percent }) => `${$percent}%`};
  border-radius: inherit;
  background: ${({ theme, $tone }) => {
    if ($tone === 'accent') return theme.colors.accent;
    if ($tone === 'success') return theme.colors.success;
    if ($tone === 'error') return theme.colors.error;
    return theme.colors.meterFill;
  }};
`;

function finiteOr(value: number, fallback: number): number {
  return Number.isFinite(value) ? value : fallback;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function normalizeMeter(value: number, min: number, max: number) {
  const safeMin = finiteOr(min, 0);
  const rawMax = finiteOr(max, 100);
  const safeMax = rawMax <= safeMin ? safeMin + 1 : rawMax;
  const current = clamp(finiteOr(value, safeMin), safeMin, safeMax);
  const percent = ((current - safeMin) / (safeMax - safeMin)) * 100;
  return { safeMin, safeMax, current, percent };
}

export function Meter({
  value,
  min = 0,
  max = 100,
  tone = 'default',
  size = 'md',
  label,
  valueText,
  'aria-label': ariaLabel,
}: MeterProps) {
  const { safeMin, safeMax, current, percent } = normalizeMeter(value, min, max);
  const name = ariaLabel ?? label ?? 'Meter';

  return (
    <Wrap>
      {label || valueText ? (
        <Meta>
          {label ? <span>{label}</span> : <span />}
          {valueText ? <span>{valueText}</span> : null}
        </Meta>
      ) : null}
      <Track
        $size={size}
        role="meter"
        aria-label={name}
        aria-valuenow={current}
        aria-valuemin={safeMin}
        aria-valuemax={safeMax}
        aria-valuetext={valueText}
      >
        <Fill $tone={tone} $percent={percent} />
      </Track>
    </Wrap>
  );
}

export { Meter as ProgressBar };
