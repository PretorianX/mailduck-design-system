import { ReactNode, useEffect, useMemo, useState } from 'react';
import styled from 'styled-components';
import { breakpoints, media } from '../../tokens/breakpoints';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import { adaptiveColor } from '../../theme/helpers';
import { Alert } from '../Alert';
import { Badge } from '../Badge';
import { Button } from '../Button';
import { ConfirmDialog } from '../ConfirmDialog';
import { EmptyState } from '../EmptyState';
import { BrandIcon } from '../Header';
import {
  CalendarIcon,
  ChevronDownIcon,
  CodeIcon,
  ContactsIcon,
  FilterIcon,
  ForwardIcon,
  MailIcon,
  MailReadIcon,
  PlusIcon,
} from '../Icons';
import { MobileMenu } from '../MobileMenu';
import { ModuleBottomNav } from '../ModuleBottomNav';
import { NavRail } from '../NavRail';
import type { NavRailItem } from '../NavRail';
import { SieveFilterFormModal } from '../SieveFilterForm';
import { SieveFilterRow } from '../SieveFilterRow';
import { SieveForwardForm } from '../SieveForwardForm';
import { SievePipelineBar } from '../SievePipelineBar';
import { SieveScriptViewer } from '../SieveScriptViewer';
import { SieveVacationForm } from '../SieveVacationForm';
import { WebmailLayout } from '../WebmailLayout';
import { WebmailProfileMenu } from '../WebmailProfileMenu';
import { WebmailHeaderEnd, WebmailModuleHeader } from '../WebmailModuleHeader';
import { WebmailSidebarStack } from '../WebmailSidebarStack';
import { WebmailSearchBar } from '../WebmailSearchBar';
import type {
  SieveFilterRule,
  SieveFolderOption,
  SieveForwardConfig,
  SieveLabelOption,
  SieveMessageSeed,
  SieveSectionId,
  SieveVacationConfig,
} from './sieveTypes';
import {
  compileSievePreview,
  createEmptyFilterRule,
  createFilterSeedFromMessage,
  summarizeAction,
  summarizeFilterConditions,
} from './sieveUtils';
import {
  FIXTURE_FORWARD_CONFIG,
  FIXTURE_SIEVE_FILTERS,
  FIXTURE_SIEVE_FOLDERS,
  FIXTURE_SIEVE_LABELS,
  FIXTURE_VACATION_CONFIG,
} from './WebmailFilters.fixtures';

export interface WebmailFiltersProps {
  /** Initial active section. Defaults to 'filters'. */
  initialSection?: SieveSectionId;
  /** When true, initializes with zero filter rules. */
  empty?: boolean;
  /** Initial rules override. */
  initialFilters?: SieveFilterRule[];
  /** Initial vacation config override. */
  initialVacation?: SieveVacationConfig;
  /** Initial forwarding config override. */
  initialForwarding?: SieveForwardConfig;
  /** Folders available in move_to / copy_to selectors. */
  folders?: SieveFolderOption[];
  /** Labels available in add_label selector. */
  labels?: SieveLabelOption[];
  /** Simulates HTTP 403 administrator policy restriction (SOGo SOGO_D_MAIL_FILTERING_ENABLED=false). */
  disabledByAdmin?: boolean;
  /** Simulates load error alert. */
  loadError?: string;
  /** Open the create-filter modal immediately on mount. */
  initialCreateOpen?: boolean;
  /** Open a specific existing filter rule modal immediately on mount. */
  initialEditRuleId?: string;
  /** Pre-seed the create modal from a message ("Filter messages like this…"). */
  initialSeedMessage?: SieveMessageSeed;
  /** Show initial validation errors inside the open modal (for guardrail flow demos). */
  showInitialModalValidation?: boolean;
  /** When false, omit built-in NavRail so host app shell provides navigation. */
  showNavRail?: boolean;
  /** Active module id in NavRail. Defaults to 'filters'. */
  activeModuleId?: string;
  /** Callback when a NavRail module is clicked. */
  onModuleSelect?: (id: string) => void;
  /** Optional white-label product title in desktop header (defaults to 'Duckmail'). */
  brandTitle?: string;
  /** Optional custom right-hand header control (e.g. host app ProfileMenu). */
  headerTrailing?: ReactNode;
  /** Signed-in address shown before the profile control. Omit to hide the chip. */
  accountEmail?: string;
  /** Called when the account chip is activated. */
  onAccountEmail?: () => void;
  /** Host block pinned under the sidebar, such as an ad slot. */
  sidebarExtra?: ReactNode;
  /** Fired whenever the ordered filter rules array changes (create/edit/toggle/reorder/delete). */
  onFiltersChange?: (nextFilters: SieveFilterRule[]) => void;
  /** Fired when out-of-office vacation settings are saved. */
  onVacationSave?: (nextVacation: SieveVacationConfig) => void;
  /** Fired when mail forwarding settings are saved. */
  onForwardingSave?: (nextForwarding: SieveForwardConfig) => void;
  /** Fired when Validate script is clicked in Compiled Sieve view. */
  onValidateScript?: (script: string) => void;
}

const NAV_ITEMS: NavRailItem[] = [
  { id: 'mail', label: 'Mail', icon: <MailIcon size={20} /> },
  { id: 'calendar', label: 'Calendar', icon: <CalendarIcon size={20} /> },
  { id: 'contacts', label: 'Contacts', icon: <ContactsIcon size={20} /> },
  { id: 'filters', label: 'Filters', icon: <FilterIcon size={20} /> },
];

const PROFILES = [
  { id: 'personal', name: 'Personal', signedIn: true },
  { id: 'work', name: 'Work', signedIn: false },
];

const SECTION_TITLES: Record<SieveSectionId, string> = {
  filters: 'Filter rules',
  vacation: 'Auto-reply',
  forwarding: 'Forwarding',
  script: 'Compiled Sieve',
};

const Frame = styled.div`
  display: flex;
  flex-direction: row;
  height: 100dvh;
  max-height: 100dvh;
  overflow: hidden;
  background: ${({ theme }) => theme.colors.background};

  ${media.mobile} {
    flex-direction: column;
  }
`;

const RailSlot = styled.div`
  flex: 0 0 auto;
  height: 100%;

  ${media.mobile} {
    display: none;
  }
`;

const Main = styled.div`
  flex: 1 1 0;
  min-width: 0;
  min-height: 0;
  overflow: hidden;
  display: flex;
  flex-direction: column;
`;

const MobileTopRow = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.sm};
  width: 100%;
  min-width: 0;
`;

const MobileSectionTrigger = styled.button`
  appearance: none;
  border: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.background};
  display: inline-flex;
  align-items: center;
  gap: 6px;
  flex: 0 0 auto;
  padding: 6px 10px;
  border-radius: ${({ theme }) => theme.borderRadius.full};
  font-weight: ${({ theme }) => theme.typography.fontWeight.bold};
  font-family: ${({ theme }) => theme.typography.fontFamily.sans};
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  color: ${({ theme }) => theme.colors.text.primary};
  cursor: pointer;

  &:focus-visible {
    outline: 3px solid ${({ theme }) => theme.colors.primaryLight};
    outline-offset: 2px;
  }
`;

const MobileSearch = styled.div`
  flex: 1 1 auto;
  min-width: 0;
`;

const MobileSectionTabs = styled.nav`
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
`;

const MobileTabPill = styled.button<{ $active: boolean }>`
  flex: 0 0 auto;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  border-radius: ${({ theme }) => theme.borderRadius.full};
  border: 1px solid
    ${({ theme, $active }) =>
      $active ? theme.colors.primary : theme.colors.border};
  background: ${({ theme, $active }) =>
    $active ? theme.colors.primaryLight : theme.colors.surface};
  color: ${({ theme, $active }) =>
    $active ? theme.colors.primaryDark : theme.colors.text.primary};
  font-family: ${({ theme }) => theme.typography.fontFamily.sans};
  font-size: ${({ theme }) => theme.typography.fontSize.xs};
  font-weight: ${({ theme }) => theme.typography.fontWeight.semibold};
  white-space: nowrap;
  cursor: pointer;

  &:focus-visible {
    outline: 3px solid ${({ theme }) => theme.colors.primaryLight};
    outline-offset: 2px;
  }
`;

const SidebarRoot = styled.div`
  display: flex;
  flex-direction: column;
  flex: 1 1 auto;
  min-height: 0;
  overflow: hidden;
  font-family: ${({ theme }) => theme.typography.fontFamily.sans};
`;

const SidebarScroll = styled.div`
  flex: 1 1 auto;
  min-height: 0;
  overflow-y: auto;
  padding: ${({ theme }) => theme.spacing.md};
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.sm};
`;

const SidebarFooter = styled.div`
  flex-shrink: 0;
  padding: ${({ theme }) => theme.spacing.md};
  border-top: 1px solid ${({ theme }) => theme.colors.border};
`;

const SidebarPrimaryButton = styled(Button)`
  width: 100%;
`;

const SidebarGroupLabel = styled.span`
  font-size: ${({ theme }) => theme.typography.fontSize.xs};
  font-weight: ${({ theme }) => theme.typography.fontWeight.semibold};
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: ${({ theme }) => theme.colors.text.secondary};
  padding: 0 ${({ theme }) => theme.spacing.sm};
`;

const SidebarNavList = styled.nav`
  display: flex;
  flex-direction: column;
  gap: 4px;
`;

const SidebarNavBtn = styled.button<{ $active: boolean }>`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: ${({ theme }) => theme.spacing.sm};
  width: 100%;
  padding: ${({ theme }) => `${theme.spacing.sm} ${theme.spacing.md}`};
  border: 1px solid transparent;
  border-radius: ${({ theme }) => theme.borderRadius.lg};
  background: ${({ theme, $active }) =>
    $active
      ? theme.colors.primaryLight
      : 'transparent'};
  color: ${({ theme, $active }) =>
    $active ? theme.colors.primaryDark : theme.colors.text.primary};
  font-family: inherit;
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  font-weight: ${({ theme }) => theme.typography.fontWeight.semibold};
  cursor: pointer;
  text-align: left;

  &:hover {
    background: ${({ theme, $active }) =>
      $active
        ? theme.colors.primaryLight
        : adaptiveColor(theme, 'rgba(0,0,0,0.04)', 'rgba(255,255,255,0.06)')};
  }

  &:focus-visible {
    outline: 3px solid ${({ theme }) => theme.colors.primaryLight};
    outline-offset: 2px;
  }
`;

const SidebarNavLeft = styled.span`
  display: inline-flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.sm};
  min-width: 0;
`;

const SidebarStatusPill = styled.span<{ $on: boolean }>`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 20px;
  min-width: 22px;
  padding: 0 7px;
  border-radius: ${({ theme }) => theme.borderRadius.sm};
  font-size: 11px;
  font-weight: ${({ theme }) => theme.typography.fontWeight.semibold};
  background: ${({ theme, $on }) =>
    $on ? theme.colors.successLight : theme.colors.surface};
  color: ${({ theme, $on }) =>
    $on ? theme.colors.success : theme.colors.text.primary};
  border: 1px solid
    ${({ theme, $on }) =>
      $on ? theme.colors.successBorder : theme.colors.border};
`;

const ContentWrap = styled.div`
  max-width: 960px;
  margin: 0 auto;
  padding: ${({ theme }) => theme.spacing.lg};
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.lg};
  font-family: ${({ theme }) => theme.typography.fontFamily.sans};

  ${media.mobile} {
    padding: ${({ theme }) => theme.spacing.md};
  }
`;

const SectionHeader = styled.div`
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: ${({ theme }) => theme.spacing.md};
  flex-wrap: wrap;
`;

const TitleStack = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
`;

const PageH1 = styled.h1`
  margin: 0;
  font-size: ${({ theme }) => theme.typography.fontSize.xl};
  font-weight: ${({ theme }) => theme.typography.fontWeight.bold};
  color: ${({ theme }) => theme.colors.text.primary};
`;

const PageSub = styled.p`
  margin: 0;
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  color: ${({ theme }) => theme.colors.text.secondary};
`;

const RulesList = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.md};
`;

const EmptyCard = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.md};
  padding: ${({ theme }) => theme.spacing.xl};
  border-radius: ${({ theme }) => theme.borderRadius.xl};
  border: 1px dashed ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.surface};
`;

function buildInitialModalState(
  filters: SieveFilterRule[],
  initialCreateOpen?: boolean,
  initialEditRuleId?: string,
  initialSeedMessage?: SieveMessageSeed,
): { open: boolean; mode: 'create' | 'edit'; draft: SieveFilterRule } {
  if (initialEditRuleId) {
    const found = filters.find((f) => f.id === initialEditRuleId);
    if (found) {
      return { open: true, mode: 'edit', draft: found };
    }
  }
  if (initialSeedMessage) {
    return {
      open: true,
      mode: 'create',
      draft: createFilterSeedFromMessage(initialSeedMessage),
    };
  }
  if (initialCreateOpen) {
    return {
      open: true,
      mode: 'create',
      draft: createEmptyFilterRule('rule-new'),
    };
  }
  return {
    open: false,
    mode: 'create',
    draft: createEmptyFilterRule('rule-new'),
  };
}

export function WebmailFilters({
  initialSection = 'filters',
  empty = false,
  initialFilters,
  initialVacation = FIXTURE_VACATION_CONFIG,
  initialForwarding = FIXTURE_FORWARD_CONFIG,
  folders = FIXTURE_SIEVE_FOLDERS,
  labels = FIXTURE_SIEVE_LABELS,
  disabledByAdmin = false,
  loadError,
  initialCreateOpen = false,
  initialEditRuleId,
  initialSeedMessage,
  showInitialModalValidation = false,
  showNavRail = true,
  activeModuleId = 'filters',
  onModuleSelect,
  brandTitle = 'Duckmail',
  headerTrailing,
  accountEmail,
  onAccountEmail,
  sidebarExtra,
  onFiltersChange,
  onVacationSave,
  onForwardingSave,
  onValidateScript,
}: WebmailFiltersProps) {
  const isMobile = useMediaQuery(`(max-width: ${breakpoints.lg})`);
  const seededFilters = empty ? [] : (initialFilters ?? FIXTURE_SIEVE_FILTERS);

  const [section, setSection] = useState<SieveSectionId>(initialSection);
  const [filters, setFilters] = useState<SieveFilterRule[]>(seededFilters);
  const [vacation, setVacation] = useState<SieveVacationConfig>(initialVacation);
  const [forwarding, setForwarding] =
    useState<SieveForwardConfig>(initialForwarding);

  useEffect(() => {
    if (initialFilters && !empty) {
      setFilters(initialFilters);
    }
  }, [empty, initialFilters]);

  useEffect(() => {
    setVacation(initialVacation);
  }, [initialVacation]);

  useEffect(() => {
    setForwarding(initialForwarding);
  }, [initialForwarding]);

  const applyFilters = (updater: (prev: SieveFilterRule[]) => SieveFilterRule[]) => {
    setFilters((prev) => {
      const next = updater(prev);
      onFiltersChange?.(next);
      return next;
    });
  };
  const [search, setSearch] = useState('');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [draggedRuleId, setDraggedRuleId] = useState<string | null>(null);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);
  const [statusNotice, setStatusNotice] = useState<string>('');

  const initialModal = useMemo(
    () =>
      buildInitialModalState(
        seededFilters,
        initialCreateOpen,
        initialEditRuleId,
        initialSeedMessage,
      ),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  const [modalOpen, setModalOpen] = useState(initialModal.open);
  const [modalMode, setModalMode] = useState<'create' | 'edit'>(
    initialModal.mode,
  );
  const [modalDraft, setModalDraft] = useState<SieveFilterRule>(
    initialModal.draft,
  );

  const activeFilterCount = useMemo(
    () => filters.filter((f) => f.enabled).length,
    [filters],
  );

  const filteredRules = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return filters;
    return filters.filter((rule) => {
      const condText = summarizeFilterConditions(rule);
      const actText = rule.actions
        .map((a) => summarizeAction(a, folders, labels))
        .join(' ');
      return `${rule.name} ${condText} ${actText}`.toLowerCase().includes(q);
    });
  }, [filters, folders, labels, search]);

  const compiledSieve = useMemo(
    () => compileSievePreview({ filters, vacation, forwarding }),
    [filters, forwarding, vacation],
  );

  const openCreateModal = () => {
    setModalMode('create');
    setModalDraft(createEmptyFilterRule(`rule-${Date.now()}`));
    setModalOpen(true);
    setDrawerOpen(false);
  };

  const openEditModal = (ruleId: string) => {
    const target = filters.find((f) => f.id === ruleId);
    if (!target) return;
    setModalMode('edit');
    setModalDraft(target);
    setModalOpen(true);
  };

  const handleSaveModal = () => {
    if (modalMode === 'create') {
      applyFilters((prev) => [...prev, modalDraft]);
      setStatusNotice(`Created filter "${modalDraft.name}".`);
    } else {
      applyFilters((prev) =>
        prev.map((item) => (item.id === modalDraft.id ? modalDraft : item)),
      );
      setStatusNotice(`Saved filter "${modalDraft.name}".`);
    }
    setModalOpen(false);
    setSection('filters');
  };

  const handleToggleRule = (ruleId: string, nextEnabled: boolean) => {
    const target = filters.find((f) => f.id === ruleId);
    applyFilters((prev) =>
      prev.map((item) =>
        item.id === ruleId ? { ...item, enabled: nextEnabled } : item,
      ),
    );
    if (target) {
      setStatusNotice(
        `${nextEnabled ? 'Enabled' : 'Paused'} "${target.name}".`,
      );
    }
  };

  const moveRuleByOffset = (ruleId: string, delta: -1 | 1) => {
    applyFilters((prev) => {
      const idx = prev.findIndex((item) => item.id === ruleId);
      const nextIdx = idx + delta;
      if (idx < 0 || nextIdx < 0 || nextIdx >= prev.length) return prev;
      const copy = [...prev];
      const [moved] = copy.splice(idx, 1);
      copy.splice(nextIdx, 0, moved);
      return copy;
    });
    setStatusNotice('Updated filter evaluation priority.');
  };

  const handleDropOnRule = (targetId: string) => {
    if (!draggedRuleId || draggedRuleId === targetId) return;
    applyFilters((prev) => {
      const fromIdx = prev.findIndex((item) => item.id === draggedRuleId);
      const toIdx = prev.findIndex((item) => item.id === targetId);
      if (fromIdx < 0 || toIdx < 0) return prev;
      const copy = [...prev];
      const [moved] = copy.splice(fromIdx, 1);
      copy.splice(toIdx, 0, moved);
      return copy;
    });
    setDraggedRuleId(null);
    setStatusNotice('Updated filter evaluation priority.');
  };

  const handleDuplicateRule = (ruleId: string) => {
    const source = filters.find((f) => f.id === ruleId);
    if (!source) return;
    const copyId = `rule-copy-${Date.now()}`;
    const clone: SieveFilterRule = {
      ...source,
      id: copyId,
      name: `${source.name} (copy)`,
      conditions: source.conditions.map((c, idx) => ({
        ...c,
        id: `${copyId}-c${idx}`,
      })),
      actions: source.actions.map((a, idx) => ({
        ...a,
        id: `${copyId}-a${idx}`,
      })),
    };
    setModalMode('create');
    setModalDraft(clone);
    setModalOpen(true);
  };

  const confirmDeleteRule = () => {
    if (!deleteTargetId) return;
    const removed = filters.find((f) => f.id === deleteTargetId);
    applyFilters((prev) => prev.filter((item) => item.id !== deleteTargetId));
    setDeleteTargetId(null);
    if (removed) {
      setStatusNotice(`Deleted filter "${removed.name}".`);
    }
  };

  const selectSection = (next: SieveSectionId) => {
    setSection(next);
    setDrawerOpen(false);
  };

  const sidebar = (
    <SidebarRoot>
      <SidebarScroll>
        <SidebarGroupLabel>Mail automation</SidebarGroupLabel>
        <SidebarNavList aria-label="Mail automation sections">
          <SidebarNavBtn
            type="button"
            $active={section === 'filters'}
            aria-current={section === 'filters' ? 'page' : undefined}
            onClick={() => selectSection('filters')}
          >
            <SidebarNavLeft>
              <FilterIcon size={17} />
              <span>Filter rules</span>
            </SidebarNavLeft>
            <Badge size="sm" variant={activeFilterCount > 0 ? 'accent' : 'default'}>
              {activeFilterCount}
            </Badge>
          </SidebarNavBtn>

          <SidebarNavBtn
            type="button"
            $active={section === 'vacation'}
            aria-current={section === 'vacation' ? 'page' : undefined}
            onClick={() => selectSection('vacation')}
          >
            <SidebarNavLeft>
              <MailReadIcon size={17} />
              <span>Auto-reply</span>
            </SidebarNavLeft>
            <SidebarStatusPill $on={vacation.enabled}>
              {vacation.enabled ? 'On' : 'Off'}
            </SidebarStatusPill>
          </SidebarNavBtn>

          <SidebarNavBtn
            type="button"
            $active={section === 'forwarding'}
            aria-current={section === 'forwarding' ? 'page' : undefined}
            onClick={() => selectSection('forwarding')}
          >
            <SidebarNavLeft>
              <ForwardIcon size={17} />
              <span>Forwarding</span>
            </SidebarNavLeft>
            <SidebarStatusPill $on={forwarding.enabled}>
              {forwarding.enabled ? 'On' : 'Off'}
            </SidebarStatusPill>
          </SidebarNavBtn>

          <SidebarNavBtn
            type="button"
            $active={section === 'script'}
            aria-current={section === 'script' ? 'page' : undefined}
            onClick={() => selectSection('script')}
          >
            <SidebarNavLeft>
              <CodeIcon size={17} />
              <span>Compiled Sieve</span>
            </SidebarNavLeft>
          </SidebarNavBtn>
        </SidebarNavList>
      </SidebarScroll>

      <SidebarFooter>
        <SidebarPrimaryButton
          type="button"
          variant="primary"
          disabled={disabledByAdmin}
          onClick={openCreateModal}
        >
          <PlusIcon size={16} />
          <span>New filter rule</span>
        </SidebarPrimaryButton>
      </SidebarFooter>
    </SidebarRoot>
  );

  const deleteTarget = filters.find((f) => f.id === deleteTargetId);

  return (
    <Frame>
      {showNavRail ? (
        <RailSlot>
          <NavRail
            items={NAV_ITEMS}
            activeId={activeModuleId}
            onSelect={(id) => onModuleSelect?.(id)}
            logo={
              <BrandIcon
                src="/favicon-32x32.png"
                alt=""
                style={{ width: 32, height: 32 }}
              />
            }
          />
        </RailSlot>
      ) : null}

      <Main>
        <WebmailLayout
          header={
            <WebmailModuleHeader
              brand={<span>{brandTitle}</span>}
              search={
                <WebmailSearchBar
                  value={search}
                  onChange={(val) => {
                    setSearch(val);
                    if (section !== 'filters') setSection('filters');
                  }}
                  inputProps={{
                    placeholder: 'Search filter rules, senders, folders…',
                    'aria-label': 'Search filter rules',
                  }}
                />
              }
              accountEmail={accountEmail}
              onAccountEmail={onAccountEmail}
              trailing={
                headerTrailing ?? (
                  <WebmailProfileMenu
                    activeProfileName="Personal"
                    activeProfileId="personal"
                    profiles={PROFILES}
                  />
                )
              }
            />
          }
          sidebar={<WebmailSidebarStack extra={sidebarExtra}>{sidebar}</WebmailSidebarStack>}
          mobileTopbar={
            isMobile ? (
              <MobileTopRow>
                <MobileSectionTrigger
                  type="button"
                  aria-haspopup="dialog"
                  aria-expanded={drawerOpen}
                  aria-label={`Switch section. Current: ${SECTION_TITLES[section]}`}
                  onClick={() => setDrawerOpen(true)}
                >
                  <BrandIcon
                    src="/favicon-32x32.png"
                    alt=""
                    style={{ width: 18, height: 18, flexShrink: 0 }}
                  />
                  <span>{SECTION_TITLES[section]}</span>
                  <ChevronDownIcon size={14} />
                </MobileSectionTrigger>
                <MobileSearch>
                  <WebmailSearchBar
                    value={search}
                    onChange={(val) => {
                      setSearch(val);
                      if (section !== 'filters') setSection('filters');
                    }}
                    inputProps={{
                      placeholder: 'Search…',
                      'aria-label': 'Search filter rules',
                    }}
                  />
                </MobileSearch>
                <WebmailHeaderEnd
                  accountEmail={accountEmail}
                  onAccountEmail={onAccountEmail}
                  trailing={
                    headerTrailing ?? (
                      <WebmailProfileMenu
                        activeProfileName="Personal"
                        activeProfileId="personal"
                        profiles={PROFILES}
                      />
                    )
                  }
                />
              </MobileTopRow>
            ) : undefined
          }
        >
          <ContentWrap>
            {disabledByAdmin ? (
              <Alert variant="error">
                Mail filtering and Sieve rules have been disabled by your domain administrator.
              </Alert>
            ) : loadError ? (
              <Alert variant="error">{loadError}</Alert>
            ) : (
              <>
                {isMobile ? (
                  <MobileSectionTabs aria-label="Sieve sections">
                    <MobileTabPill
                      type="button"
                      $active={section === 'filters'}
                      aria-current={section === 'filters' ? 'page' : undefined}
                      onClick={() => selectSection('filters')}
                    >
                      <span>Filters ({activeFilterCount})</span>
                    </MobileTabPill>
                    <MobileTabPill
                      type="button"
                      $active={section === 'vacation'}
                      aria-current={section === 'vacation' ? 'page' : undefined}
                      onClick={() => selectSection('vacation')}
                    >
                      <span>Auto-reply</span>
                    </MobileTabPill>
                    <MobileTabPill
                      type="button"
                      $active={section === 'forwarding'}
                      aria-current={section === 'forwarding' ? 'page' : undefined}
                      onClick={() => selectSection('forwarding')}
                    >
                      <span>Forwarding</span>
                    </MobileTabPill>
                    <MobileTabPill
                      type="button"
                      $active={section === 'script'}
                      aria-current={section === 'script' ? 'page' : undefined}
                      onClick={() => selectSection('script')}
                    >
                      <span>Sieve</span>
                    </MobileTabPill>
                  </MobileSectionTabs>
                ) : (
                  <SievePipelineBar
                    activeSection={section}
                    activeFilterCount={activeFilterCount}
                    totalFilterCount={filters.length}
                    vacationEnabled={vacation.enabled}
                    vacationBeforeFilters={vacation.runBeforeFilters}
                    forwardingEnabled={forwarding.enabled}
                    forwardingBeforeFilters={forwarding.runBeforeFilters}
                    forwardingKeepCopy={forwarding.keepCopy}
                    onSelectSection={selectSection}
                  />
                )}

                {statusNotice ? (
                  <Alert variant="info">{statusNotice}</Alert>
                ) : null}

                {section === 'filters' && (
                  <>
                    <SectionHeader>
                      <TitleStack>
                        <PageH1>Incoming mail filters</PageH1>
                        <PageSub>
                          Rules run from #1 downward on incoming delivery. Toggles, priority changes, and edits save immediately.
                        </PageSub>
                      </TitleStack>
                      <Button
                        type="button"
                        variant="primary"
                        size="sm"
                        onClick={openCreateModal}
                      >
                        <PlusIcon size={15} />
                        <span>Add filter</span>
                      </Button>
                    </SectionHeader>

                    {filters.length === 0 ? (
                      <EmptyCard>
                        <EmptyState
                          icon={<FilterIcon size={32} />}
                          title="No filter rules yet"
                          description="Automatically route invoices, mute mailing lists, star VIP senders, or quarantine spam on arrival."
                        />
                        <Button
                          type="button"
                          variant="primary"
                          onClick={openCreateModal}
                        >
                          <PlusIcon size={16} />
                          <span>Create your first filter</span>
                        </Button>
                      </EmptyCard>
                    ) : filteredRules.length === 0 ? (
                      <EmptyState
                        icon={<FilterIcon size={32} />}
                        title="No matching filter rules"
                        description="Try searching for a different sender, header, or folder name."
                      />
                    ) : (
                      <RulesList role="list" aria-label="Priority filter rules">
                        {filteredRules.map((rule) => {
                          const realPriority =
                            filters.findIndex((f) => f.id === rule.id) + 1;
                          return (
                            <div key={rule.id} role="listitem">
                              <SieveFilterRow
                                rule={rule}
                                priority={realPriority}
                                totalCount={filters.length}
                                folders={folders}
                                labels={labels}
                                onToggleEnabled={handleToggleRule}
                                onMoveUp={(id) => moveRuleByOffset(id, -1)}
                                onMoveDown={(id) => moveRuleByOffset(id, 1)}
                                onDragStartRule={setDraggedRuleId}
                                onDropOnRule={handleDropOnRule}
                                onEdit={openEditModal}
                                onDuplicate={handleDuplicateRule}
                                onDelete={setDeleteTargetId}
                              />
                            </div>
                          );
                        })}
                      </RulesList>
                    )}
                  </>
                )}

                {section === 'vacation' && (
                  <SieveVacationForm
                    value={vacation}
                    onChange={setVacation}
                    onSave={() => {
                      onVacationSave?.(vacation);
                      setStatusNotice('Saved out-of-office auto-reply settings.');
                    }}
                  />
                )}

                {section === 'forwarding' && (
                  <SieveForwardForm
                    value={forwarding}
                    onChange={setForwarding}
                    onSave={() => {
                      onForwardingSave?.(forwarding);
                      setStatusNotice('Saved mail forwarding rules.');
                    }}
                  />
                )}

                {section === 'script' && (
                  <SieveScriptViewer
                    script={compiledSieve.script}
                    extensions={compiledSieve.extensions}
                    validationStatus="valid"
                    onValidate={() => {
                      onValidateScript?.(compiledSieve.script);
                      setStatusNotice(
                        'SieveScript/validate passed with zero syntax or capability errors.',
                      );
                    }}
                  />
                )}
              </>
            )}
          </ContentWrap>
        </WebmailLayout>
      </Main>

      {showNavRail && isMobile ? (
        <ModuleBottomNav
          items={NAV_ITEMS}
          activeId={activeModuleId}
          onSelect={(id) => onModuleSelect?.(id)}
        />
      ) : null}

      <MobileMenu
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title="Mail automation"
      >
        {sidebar}
      </MobileMenu>

      <SieveFilterFormModal
        open={modalOpen}
        title={
          modalDraft.readOnly
            ? `Custom Sieve rule: ${modalDraft.name}`
            : modalMode === 'create'
              ? 'Create filter'
              : `Edit filter: ${modalDraft.name || 'Untitled'}`
        }
        submitLabel={modalMode === 'create' ? 'Create filter' : 'Save filter'}
        value={modalDraft}
        folders={folders}
        labels={labels}
        showInitialValidation={showInitialModalValidation}
        onChange={setModalDraft}
        onSubmit={handleSaveModal}
        onCancel={() => setModalOpen(false)}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        variant="danger"
        title="Delete filter rule?"
        message={
          deleteTarget
            ? `"${deleteTarget.name}" will be permanently removed from your incoming mail pipeline immediately.`
            : ''
        }
        confirmLabel="Delete filter"
        cancelLabel="Cancel"
        onConfirm={confirmDeleteRule}
        onCancel={() => setDeleteTargetId(null)}
      />
    </Frame>
  );
}
