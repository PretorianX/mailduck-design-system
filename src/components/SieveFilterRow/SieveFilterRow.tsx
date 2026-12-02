import styled from 'styled-components';
import { media } from '../../tokens/breakpoints';
import { adaptiveColor } from '../../theme/helpers';
import { Badge } from '../Badge';
import { IconButton } from '../IconButton';
import {
  ChevronDownIcon,
  ChevronUpIcon,
  CodeIcon,
  CopyIcon,
  GripVerticalIcon,
  PencilIcon,
  TrashIcon,
} from '../Icons';
import { Switch } from '../Switch';
import type {
  SieveFilterRule,
  SieveFolderOption,
  SieveLabelOption,
} from '../WebmailFilters/sieveTypes';
import {
  summarizeAction,
  summarizeFilterConditions,
} from '../WebmailFilters/sieveUtils';

export const SIEVE_RULE_DRAG_TYPE = 'application/x-mailduck-sieve-rule';

export interface SieveFilterRowProps {
  rule: SieveFilterRule;
  /** 1-based priority order in the evaluation list. */
  priority: number;
  totalCount: number;
  folders?: SieveFolderOption[];
  labels?: SieveLabelOption[];
  onToggleEnabled: (ruleId: string, nextEnabled: boolean) => void;
  onEdit: (ruleId: string) => void;
  onDuplicate?: (ruleId: string) => void;
  onDelete: (ruleId: string) => void;
  onMoveUp?: (ruleId: string) => void;
  onMoveDown?: (ruleId: string) => void;
  onDragStartRule?: (ruleId: string) => void;
  onDropOnRule?: (targetRuleId: string) => void;
}

const CardRow = styled.article<{ $enabled: boolean }>`
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: ${({ theme }) => theme.spacing.md};
  padding: ${({ theme }) => `${theme.spacing.md} ${theme.spacing.lg}`};
  background: ${({ theme, $enabled }) =>
    $enabled
      ? theme.colors.surface
      : adaptiveColor(theme, theme.colors.gray[100], 'rgba(255, 255, 255, 0.02)')};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.borderRadius.xl};
  font-family: ${({ theme }) => theme.typography.fontFamily.sans};
  transition: border-color ${({ theme }) => theme.transitions.fast},
    box-shadow ${({ theme }) => theme.transitions.fast};

  &:hover {
    border-color: ${({ theme }) => theme.colors.primary};
    box-shadow: ${({ theme }) => theme.shadows.sm};
  }

  ${media.mobile} {
    flex-direction: column;
    padding: ${({ theme }) => theme.spacing.md};
  }
`;

const LeftCluster = styled.div`
  display: flex;
  align-items: flex-start;
  gap: ${({ theme }) => theme.spacing.md};
  min-width: 0;
  flex: 1 1 auto;
`;

const OrderColumn = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  flex: 0 0 auto;
`;

const DragGrip = styled.span`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: ${({ theme }) => theme.colors.text.secondary};
  cursor: grab;
`;

const PriorityPill = styled.span`
  font-size: ${({ theme }) => theme.typography.fontSize.xs};
  font-weight: ${({ theme }) => theme.typography.fontWeight.bold};
  color: ${({ theme }) => theme.colors.text.secondary};
  padding: 2px 6px;
  border-radius: ${({ theme }) => theme.borderRadius.sm};
  background: ${({ theme }) =>
    adaptiveColor(theme, theme.colors.gray[200], 'rgba(255, 255, 255, 0.08)')};
`;

const Body = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.xs};
  min-width: 0;
  flex: 1 1 auto;
`;

const TitleLine = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.sm};
  flex-wrap: wrap;
`;

const RuleName = styled.h2`
  margin: 0;
  font-size: ${({ theme }) => theme.typography.fontSize.md};
  font-weight: ${({ theme }) => theme.typography.fontWeight.bold};
  color: ${({ theme }) => theme.colors.text.primary};
`;

const SummaryCondition = styled.p`
  margin: 0;
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  color: ${({ theme }) => theme.colors.text.secondary};
  line-height: ${({ theme }) => theme.typography.lineHeight.relaxed};
  word-break: break-word;
`;

const SummaryKeyword = styled.span`
  font-weight: ${({ theme }) => theme.typography.fontWeight.semibold};
  color: ${({ theme }) => theme.colors.text.primary};
`;

const ActionChipsRow = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.xs};
  flex-wrap: wrap;
  margin-top: 2px;
`;

const ControlsCluster = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.xs};
  flex: 0 0 auto;

  ${media.mobile} {
    width: 100%;
    justify-content: flex-end;
    border-top: 1px solid ${({ theme }) => theme.colors.border};
    padding-top: ${({ theme }) => theme.spacing.xs};
  }
`;

export function SieveFilterRow({
  rule,
  priority,
  totalCount,
  folders = [],
  labels = [],
  onToggleEnabled,
  onEdit,
  onDuplicate,
  onDelete,
  onMoveUp,
  onMoveDown,
  onDragStartRule,
  onDropOnRule,
}: SieveFilterRowProps) {
  const conditionSummary = summarizeFilterConditions(rule);
  const actionLabels = rule.actions.map((action) =>
    summarizeAction(action, folders, labels),
  );

  return (
    <CardRow
      $enabled={rule.enabled}
      draggable={Boolean(onDragStartRule || onDropOnRule)}
      onDragStart={(event) => {
        event.dataTransfer?.setData(SIEVE_RULE_DRAG_TYPE, rule.id);
        onDragStartRule?.(rule.id);
      }}
      onDragOver={(event) => {
        if (onDropOnRule) event.preventDefault();
      }}
      onDrop={(event) => {
        event.preventDefault();
        onDropOnRule?.(rule.id);
      }}
    >
      <LeftCluster>
        <OrderColumn>
          <PriorityPill title={`Priority ${priority} of ${totalCount}`}>
            #{priority}
          </PriorityPill>
          <DragGrip aria-hidden>
            <GripVerticalIcon size={16} />
          </DragGrip>
        </OrderColumn>

        <div style={{ paddingTop: 2 }}>
          <Switch
            size="sm"
            checked={rule.enabled}
            onChange={(next) => onToggleEnabled(rule.id, next)}
            aria-label={`Enable filter ${rule.name}`}
          />
        </div>

        <Body>
          <TitleLine>
            <RuleName>{rule.name}</RuleName>
            {!rule.enabled ? (
              <Badge size="sm" variant="default">
                Paused
              </Badge>
            ) : null}
            {rule.readOnly ? (
              <Badge size="sm" variant="accent">
                Read-only Sieve
              </Badge>
            ) : null}
            {rule.stopProcessing ? (
              <Badge size="sm" variant="default">
                Stop processing
              </Badge>
            ) : null}
          </TitleLine>

          <SummaryCondition>
            <SummaryKeyword>If: </SummaryKeyword>
            {conditionSummary}
          </SummaryCondition>

          <ActionChipsRow>
            <SummaryKeyword style={{ fontSize: 12 }}>Then:</SummaryKeyword>
            {actionLabels.length > 0 ? (
              actionLabels.map((label, idx) => (
                <Badge key={`${rule.id}-act-${idx}`} size="sm" variant="accent">
                  {label}
                </Badge>
              ))
            ) : (
              <Badge size="sm" variant="default">
                See Sieve script
              </Badge>
            )}
          </ActionChipsRow>
        </Body>
      </LeftCluster>

      <ControlsCluster>
        {onMoveUp ? (
          <IconButton
            type="button"
            size="sm"
            disabled={priority <= 1}
            aria-label={`Move ${rule.name} up`}
            onClick={() => onMoveUp(rule.id)}
          >
            <ChevronUpIcon size={16} />
          </IconButton>
        ) : null}
        {onMoveDown ? (
          <IconButton
            type="button"
            size="sm"
            disabled={priority >= totalCount}
            aria-label={`Move ${rule.name} down`}
            onClick={() => onMoveDown(rule.id)}
          >
            <ChevronDownIcon size={16} />
          </IconButton>
        ) : null}
        <IconButton
          type="button"
          size="sm"
          aria-label={
            rule.readOnly
              ? `View Sieve for ${rule.name}`
              : `Edit filter ${rule.name}`
          }
          onClick={() => onEdit(rule.id)}
        >
          {rule.readOnly ? <CodeIcon size={16} /> : <PencilIcon size={16} />}
        </IconButton>
        {onDuplicate && !rule.readOnly ? (
          <IconButton
            type="button"
            size="sm"
            aria-label={`Duplicate filter ${rule.name}`}
            onClick={() => onDuplicate(rule.id)}
          >
            <CopyIcon size={16} />
          </IconButton>
        ) : null}
        <IconButton
          type="button"
          size="sm"
          variant="danger"
          aria-label={`Delete filter ${rule.name}`}
          onClick={() => onDelete(rule.id)}
        >
          <TrashIcon size={16} />
        </IconButton>
      </ControlsCluster>
    </CardRow>
  );
}
