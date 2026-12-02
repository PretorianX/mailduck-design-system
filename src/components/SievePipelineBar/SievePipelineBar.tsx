import styled from 'styled-components';
import { adaptiveColor } from '../../theme/helpers';
import {
  ChevronRightIcon,
  CodeIcon,
  FilterIcon,
  ForwardIcon,
  InboxIcon,
  MailReadIcon,
} from '../Icons';
import type { SieveSectionId } from '../WebmailFilters/sieveTypes';

export interface SievePipelineBarProps {
  activeSection: SieveSectionId;
  activeFilterCount: number;
  totalFilterCount: number;
  vacationEnabled: boolean;
  vacationBeforeFilters?: boolean;
  forwardingEnabled: boolean;
  forwardingBeforeFilters?: boolean;
  forwardingKeepCopy?: boolean;
  onSelectSection?: (section: SieveSectionId) => void;
}

const Nav = styled.nav`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.xs};
  padding: ${({ theme }) => `${theme.spacing.sm} ${theme.spacing.md}`};
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.borderRadius.xl};
  font-family: ${({ theme }) => theme.typography.fontFamily.sans};
`;

const HeaderRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: ${({ theme }) => theme.spacing.sm};
  flex-wrap: wrap;
`;

const Eyebrow = styled.span`
  font-size: ${({ theme }) => theme.typography.fontSize.xs};
  font-weight: ${({ theme }) => theme.typography.fontWeight.semibold};
  color: ${({ theme }) => theme.colors.text.secondary};
  text-transform: uppercase;
  letter-spacing: 0.04em;
`;

const Track = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.xs};
  flex-wrap: wrap;
`;

const StageButton = styled.button<{ $active: boolean }>`
  flex: 1 1 124px;
  min-width: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: ${({ theme }) => theme.spacing.xs};
  padding: ${({ theme }) => `${theme.spacing.xs} ${theme.spacing.sm}`};
  border-radius: ${({ theme }) => theme.borderRadius.lg};
  border: 1px solid
    ${({ theme, $active }) =>
      $active ? theme.colors.primary : theme.colors.border};
  background: ${({ theme, $active }) =>
    $active
      ? adaptiveColor(theme, theme.colors.primaryLight, 'rgba(220, 122, 42, 0.16)')
      : adaptiveColor(theme, theme.colors.background, 'rgba(255, 255, 255, 0.03)')};
  color: ${({ theme }) => theme.colors.text.primary};
  font-family: inherit;
  text-align: left;
  cursor: pointer;
  transition: border-color ${({ theme }) => theme.transitions.fast},
    background ${({ theme }) => theme.transitions.fast};

  &:hover {
    border-color: ${({ theme }) => theme.colors.primary};
  }

  &:focus-visible {
    outline: 3px solid ${({ theme }) => theme.colors.primaryLight};
    outline-offset: 2px;
  }
`;

const StaticStage = styled.div<{ $muted?: boolean }>`
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.xs};
  padding: ${({ theme }) => `${theme.spacing.xs} ${theme.spacing.sm}`};
  border-radius: ${({ theme }) => theme.borderRadius.lg};
  border: 1px dashed ${({ theme }) => theme.colors.border};
  background: transparent;
  color: ${({ theme, $muted }) =>
    $muted ? theme.colors.text.disabled : theme.colors.text.secondary};
  font-size: ${({ theme }) => theme.typography.fontSize.xs};
  font-weight: ${({ theme }) => theme.typography.fontWeight.semibold};
`;

const StageMeta = styled.div`
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
`;

const StageTitleRow = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  font-weight: ${({ theme }) => theme.typography.fontWeight.semibold};
  color: ${({ theme }) => theme.colors.text.primary};
  white-space: nowrap;
`;

const StageSub = styled.span<{ $active: boolean }>`
  font-size: ${({ theme }) => theme.typography.fontSize.xs};
  color: ${({ theme, $active }) =>
    $active
      ? adaptiveColor(theme, theme.colors.primaryDark, theme.colors.text.primary)
      : theme.colors.text.secondary};
  white-space: nowrap;
`;

const Arrow = styled.span`
  flex: 0 0 auto;
  color: ${({ theme }) => theme.colors.text.secondary};
  display: inline-flex;
  align-items: center;
`;

const StatusPill = styled.span<{ $enabled: boolean }>`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 20px;
  padding: 0 7px;
  border-radius: ${({ theme }) => theme.borderRadius.sm};
  font-size: 11px;
  font-weight: ${({ theme }) => theme.typography.fontWeight.semibold};
  background: ${({ theme, $enabled }) =>
    $enabled ? theme.colors.successLight : theme.colors.surface};
  color: ${({ theme, $enabled }) =>
    $enabled ? theme.colors.success : theme.colors.text.primary};
  border: 1px solid
    ${({ theme, $enabled }) =>
      $enabled ? theme.colors.successBorder : theme.colors.border};
`;

const ScriptLink = styled.button<{ $active: boolean }>`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  border: 1px solid
    ${({ theme, $active }) =>
      $active ? theme.colors.primary : theme.colors.border};
  border-radius: ${({ theme }) => theme.borderRadius.md};
  padding: 4px 10px;
  background: ${({ theme, $active }) =>
    $active
      ? adaptiveColor(theme, theme.colors.primaryLight, 'rgba(220, 122, 42, 0.18)')
      : 'transparent'};
  color: ${({ theme, $active }) =>
    $active
      ? adaptiveColor(theme, theme.colors.primaryDark, theme.colors.text.primary)
      : theme.colors.text.secondary};
  font-family: inherit;
  font-size: ${({ theme }) => theme.typography.fontSize.xs};
  font-weight: ${({ theme }) => theme.typography.fontWeight.semibold};
  cursor: pointer;

  &:focus-visible {
    outline: 3px solid ${({ theme }) => theme.colors.primaryLight};
    outline-offset: 2px;
  }
`;

interface StageDef {
  id: 'forwarding' | 'vacation' | 'filters';
  label: string;
  subtitle: string;
  enabled: boolean;
  icon: React.ReactNode;
}

export function SievePipelineBar({
  activeSection,
  activeFilterCount,
  totalFilterCount,
  vacationEnabled,
  vacationBeforeFilters = false,
  forwardingEnabled,
  forwardingBeforeFilters = true,
  forwardingKeepCopy = true,
  onSelectSection,
}: SievePipelineBarProps) {
  const forwardingStage: StageDef = {
    id: 'forwarding',
    label: 'Forwarding',
    subtitle: forwardingEnabled
      ? forwardingKeepCopy
        ? 'Copy forwarded'
        : 'Redirects all mail'
      : 'Off',
    enabled: forwardingEnabled,
    icon: <ForwardIcon size={16} />,
  };

  const vacationStage: StageDef = {
    id: 'vacation',
    label: 'Auto-reply',
    subtitle: vacationEnabled ? 'Active responder' : 'Off',
    enabled: vacationEnabled,
    icon: <MailReadIcon size={16} />,
  };

  const filtersStage: StageDef = {
    id: 'filters',
    label: 'Filter rules',
    subtitle:
      totalFilterCount === 0
        ? 'No rules yet'
        : `${activeFilterCount} of ${totalFilterCount} active`,
    enabled: activeFilterCount > 0,
    icon: <FilterIcon size={16} />,
  };

  const orderedStages: StageDef[] = [];
  if (forwardingBeforeFilters) orderedStages.push(forwardingStage);
  if (vacationBeforeFilters) orderedStages.push(vacationStage);
  orderedStages.push(filtersStage);
  if (!forwardingBeforeFilters) orderedStages.push(forwardingStage);
  if (!vacationBeforeFilters) orderedStages.push(vacationStage);

  const stopsBeforeInbox = forwardingEnabled && !forwardingKeepCopy;

  return (
    <Nav aria-label="Mail delivery pipeline">
      <HeaderRow>
        <Eyebrow>Incoming mail evaluation order</Eyebrow>
        <ScriptLink
          type="button"
          $active={activeSection === 'script'}
          aria-current={activeSection === 'script' ? 'page' : undefined}
          onClick={() => onSelectSection?.('script')}
        >
          <CodeIcon size={14} />
          <span>Compiled Sieve</span>
        </ScriptLink>
      </HeaderRow>
      <Track>
        {orderedStages.map((stage) => {
          const isCurrent = activeSection === stage.id;
          return (
            <div
              key={stage.id}
              style={{ display: 'contents' }}
            >
              <StageButton
                type="button"
                $active={isCurrent}
                aria-current={isCurrent ? 'page' : undefined}
                onClick={() => onSelectSection?.(stage.id)}
              >
                <StageMeta>
                  <StageTitleRow>
                    {stage.icon}
                    <span>{stage.label}</span>
                  </StageTitleRow>
                  <StageSub $active={isCurrent}>{stage.subtitle}</StageSub>
                </StageMeta>
                <StatusPill $enabled={stage.enabled}>
                  {stage.enabled ? 'On' : 'Off'}
                </StatusPill>
              </StageButton>
              <Arrow aria-hidden>
                <ChevronRightIcon size={16} />
              </Arrow>
            </div>
          );
        })}
        <StaticStage $muted={stopsBeforeInbox}>
          <InboxIcon size={16} />
          <span>{stopsBeforeInbox ? 'Inbox skipped' : 'Inbox delivery'}</span>
        </StaticStage>
      </Track>
    </Nav>
  );
}
