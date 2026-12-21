import { KeyboardEvent, useRef } from 'react';
import styled from 'styled-components';
import { enabledIndex, tabStopId, wrapIndex } from '../roving';

export interface TabItem {
  id: string;
  label: string;
  count?: number;
  disabled?: boolean;
  panelId?: string;
}

export interface TabsProps {
  tabs: TabItem[];
  value: string;
  onChange: (id: string) => void;
  id?: string;
  'aria-label': string;
}

const List = styled.div`
  display: flex;
  align-items: stretch;
  gap: ${({ theme }) => theme.spacing.xs};
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
  font-family: ${({ theme }) => theme.typography.fontFamily.sans};
  overflow-x: auto;
`;

const TabButton = styled.button<{ $active: boolean }>`
  display: inline-flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.xs};
  border: none;
  background: transparent;
  cursor: pointer;
  padding: ${({ theme }) => `${theme.spacing.sm} ${theme.spacing.md}`};
  color: ${({ theme, $active }) =>
    $active ? theme.colors.text.primary : theme.colors.text.muted};
  font-family: inherit;
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  font-weight: ${({ theme, $active }) =>
    $active
      ? theme.typography.fontWeight.semibold
      : theme.typography.fontWeight.medium};
  box-shadow: ${({ theme, $active }) =>
    $active ? `inset 0 -2px 0 ${theme.colors.accent}` : 'none'};

  &:disabled {
    opacity: 0.45;
    cursor: not-allowed;
  }

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.colors.accent};
    outline-offset: -2px;
  }
`;

export function Tabs({
  tabs,
  value,
  onChange,
  id,
  'aria-label': ariaLabel,
}: TabsProps) {
  const itemRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const enabled = tabs.filter((tab) => !tab.disabled);
  const enabledIds = enabled.map((tab) => tab.id);
  const stopId = tabStopId(enabledIds, value);

  const selectAt = (index: number) => {
    const next = enabled[index];
    if (!next) return;
    onChange(next.id);
    itemRefs.current[next.id]?.focus();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (enabled.length === 0) return;
    const index = enabledIndex(enabledIds, value);
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      selectAt(wrapIndex(index + 1, enabled.length));
    }
    if (event.key === 'ArrowLeft') {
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
    <List role="tablist" aria-label={ariaLabel} onKeyDown={handleKeyDown}>
      {tabs.map((tab) => {
        const active = tab.id === value;
        return (
          <TabButton
            key={tab.id}
            ref={(node) => {
              itemRefs.current[tab.id] = node;
            }}
            id={id ? `${id}-${tab.id}` : tab.id}
            type="button"
            role="tab"
            aria-selected={active}
            aria-controls={tab.panelId}
            $active={active}
            disabled={tab.disabled}
            tabIndex={tab.id === stopId ? 0 : -1}
            onClick={() => onChange(tab.id)}
          >
            {tab.label}
            {tab.count != null ? <span>{tab.count}</span> : null}
          </TabButton>
        );
      })}
    </List>
  );
}
