import { useId } from 'react';
import styled from 'styled-components';
import { Button } from '../Button';
import { PlusIcon } from '../Icons';

export type CalendarKind = 'personal' | 'shared' | 'subscription';

export interface CalendarSidebarItem {
  id: string;
  name: string;
  /** Swatch color for the calendar (pass a theme/token value). */
  color: string;
  kind: CalendarKind;
  hidden?: boolean;
  writable?: boolean;
}

export interface CalendarSidebarProps {
  calendars: CalendarSidebarItem[];
  onToggleCalendar: (id: string) => void;
  onCreateEvent?: () => void;
  onCreateCalendar?: () => void;
}

const GROUPS: Array<{ kind: CalendarKind; title: string }> = [
  { kind: 'personal', title: 'Personal' },
  { kind: 'shared', title: 'Shared' },
  { kind: 'subscription', title: 'Subscriptions' },
];

const Root = styled.div`
  display: flex;
  flex-direction: column;
  flex: 1 1 auto;
  min-height: 0;
  font-family: ${({ theme }) => theme.typography.fontFamily.sans};
  color: ${({ theme }) => theme.colors.text.primary};
`;

const Scroll = styled.div`
  flex: 1 1 auto;
  min-height: 0;
  overflow-y: auto;
  padding: ${({ theme }) => theme.spacing.md};
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.lg};
`;

const Group = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.xs};
`;

const GroupTitle = styled.h3`
  margin: 0;
  padding: ${({ theme }) => `0 ${theme.spacing.sm}`};
  font-size: ${({ theme }) => theme.typography.fontSize.xs};
  font-weight: ${({ theme }) => theme.typography.fontWeight.semibold};
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: ${({ theme }) => theme.colors.text.secondary};
`;

const Row = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.sm};
  padding: ${({ theme }) => `${theme.spacing.xs} ${theme.spacing.sm}`};
  border-radius: ${({ theme }) => theme.borderRadius.md};
  font-size: ${({ theme }) => theme.typography.fontSize.sm};

  &:hover {
    background: ${({ theme }) => theme.colors.surfaceHover};
  }
`;

const RowLabel = styled.label`
  display: flex;
  flex: 1 1 auto;
  min-width: 0;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.sm};
  cursor: pointer;
`;

const Checkbox = styled.input<{ $color: string }>`
  width: 16px;
  height: 16px;
  margin: 0;
  flex-shrink: 0;
  cursor: pointer;
  accent-color: ${({ $color }) => $color};

  &:focus-visible {
    outline: 3px solid ${({ theme }) => theme.colors.primaryLight};
    outline-offset: 2px;
  }
`;

const Name = styled.span<{ $muted: boolean }>`
  flex: 1 1 auto;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: ${({ theme, $muted }) =>
    $muted ? theme.colors.text.secondary : theme.colors.text.primary};
`;

const ReadOnlyTag = styled.span`
  flex-shrink: 0;
  font-size: ${({ theme }) => theme.typography.fontSize.xs};
  color: ${({ theme }) => theme.colors.text.secondary};
`;

const Footer = styled.div`
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.sm};
  padding: ${({ theme }) => theme.spacing.md};
  border-top: 1px solid ${({ theme }) => theme.colors.border};
`;

const FooterButton = styled(Button)`
  width: 100%;
`;

function CalendarGroup({
  title,
  items,
  onToggle,
}: {
  title: string;
  items: CalendarSidebarItem[];
  onToggle: (id: string) => void;
}) {
  const titleId = useId();
  return (
    <Group role="group" aria-labelledby={titleId}>
      <GroupTitle id={titleId}>{title}</GroupTitle>
      {items.map((item) => {
        const readOnly = item.writable === false || item.kind === 'subscription';
        const tagId = `${titleId}-${item.id}-ro`;
        return (
          <Row key={item.id}>
            <RowLabel>
              <Checkbox
                type="checkbox"
                $color={item.color}
                checked={!item.hidden}
                aria-describedby={readOnly ? tagId : undefined}
                onChange={() => onToggle(item.id)}
              />
              <Name $muted={Boolean(item.hidden)}>{item.name}</Name>
            </RowLabel>
            {readOnly ? <ReadOnlyTag id={tagId}>Read-only</ReadOnlyTag> : null}
          </Row>
        );
      })}
    </Group>
  );
}

export function CalendarSidebar({
  calendars,
  onToggleCalendar,
  onCreateEvent,
  onCreateCalendar,
}: CalendarSidebarProps) {
  return (
    <Root>
      <Scroll>
        {GROUPS.map(({ kind, title }) => {
          const items = calendars.filter((calendar) => calendar.kind === kind);
          if (items.length === 0) return null;
          return (
            <CalendarGroup
              key={kind}
              title={title}
              items={items}
              onToggle={onToggleCalendar}
            />
          );
        })}
      </Scroll>
      {onCreateEvent || onCreateCalendar ? (
        <Footer>
          {onCreateEvent ? (
            <FooterButton type="button" variant="primary" onClick={onCreateEvent}>
              <PlusIcon size={16} />
              Create event
            </FooterButton>
          ) : null}
          {onCreateCalendar ? (
            <FooterButton type="button" variant="secondary" size="sm" onClick={onCreateCalendar}>
              Add calendar
            </FooterButton>
          ) : null}
        </Footer>
      ) : null}
    </Root>
  );
}
