import { KeyboardEvent, useRef } from 'react';
import styled, { css } from 'styled-components';
import { enabledIndex, tabStopId, wrapIndex } from '../roving';

export type SegmentedControlSize = 'sm' | 'md';

export interface SegmentedControlOption {
  value: string;
  label: string;
  count?: number;
  disabled?: boolean;
}

export interface SegmentedControlProps {
  options: SegmentedControlOption[];
  value: string;
  onChange: (value: string) => void;
  size?: SegmentedControlSize;
  'aria-label': string;
}

const Group = styled.div<{ $size: SegmentedControlSize }>`
  display: inline-flex;
  align-items: center;
  padding: 3px;
  gap: 2px;
  border-radius: ${({ theme }) => theme.borderRadius.full};
  background: ${({ theme }) => theme.colors.track};
  border: 1px solid ${({ theme }) => theme.colors.border};
  font-family: ${({ theme }) => theme.typography.fontFamily.sans};

  ${({ $size }) =>
    $size === 'sm'
      ? css`
          min-height: 32px;
        `
      : css`
          min-height: 40px;
        `}
`;

const Segment = styled.button<{
  $active: boolean;
  $size: SegmentedControlSize;
}>`
  display: inline-flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.xs};
  border: none;
  border-radius: ${({ theme }) => theme.borderRadius.full};
  cursor: pointer;
  font-family: inherit;
  font-weight: ${({ theme }) => theme.typography.fontWeight.semibold};
  padding: ${({ $size, theme }) =>
    $size === 'sm'
      ? `0 ${theme.spacing.sm}`
      : `0 ${theme.spacing.md}`};
  height: ${({ $size }) => ($size === 'sm' ? '26px' : '32px')};
  font-size: ${({ theme, $size }) =>
    $size === 'sm'
      ? theme.typography.fontSize.xs
      : theme.typography.fontSize.sm};
  background: ${({ theme, $active }) =>
    $active ? theme.colors.surface : 'transparent'};
  color: ${({ theme, $active }) =>
    $active ? theme.colors.text.primary : theme.colors.text.muted};
  box-shadow: ${({ theme, $active }) => ($active ? theme.shadows.sm : 'none')};

  &:disabled {
    opacity: 0.45;
    cursor: not-allowed;
  }

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.colors.accent};
    outline-offset: 2px;
  }
`;

export function SegmentedControl({
  options,
  value,
  onChange,
  size = 'md',
  'aria-label': ariaLabel,
}: SegmentedControlProps) {
  const itemRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const enabled = options.filter((option) => !option.disabled);
  const enabledIds = enabled.map((option) => option.value);
  const stopId = tabStopId(enabledIds, value);

  const selectAt = (index: number) => {
    const next = enabled[index];
    if (!next) return;
    onChange(next.value);
    itemRefs.current[next.value]?.focus();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (enabled.length === 0) return;
    const index = enabledIndex(enabledIds, value);
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      event.preventDefault();
      selectAt(wrapIndex(index + 1, enabled.length));
    }
    if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      event.preventDefault();
      selectAt(wrapIndex(index - 1, enabled.length));
    }
    if (event.key === 'Home') {
      event.preventDefault();
      selectAt(0);
    }
    if (event.key === 'End') {
      event.preventDefault();
      selectAt(enabled.length - 1);
    }
  };

  return (
    <Group
      role="radiogroup"
      aria-label={ariaLabel}
      $size={size}
      onKeyDown={handleKeyDown}
    >
      {options.map((option) => {
        const active = option.value === value;
        return (
          <Segment
            key={option.value}
            ref={(node) => {
              itemRefs.current[option.value] = node;
            }}
            type="button"
            role="radio"
            aria-checked={active}
            $active={active}
            $size={size}
            disabled={option.disabled}
            tabIndex={option.value === stopId ? 0 : -1}
            onClick={() => onChange(option.value)}
          >
            {option.label}
            {option.count != null ? <span>{option.count}</span> : null}
          </Segment>
        );
      })}
    </Group>
  );
}
