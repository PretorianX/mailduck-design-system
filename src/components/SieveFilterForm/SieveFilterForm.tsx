import { FormEvent, useId, useState } from 'react';
import styled from 'styled-components';
import { media } from '../../tokens/breakpoints';
import { adaptiveColor } from '../../theme/helpers';
import { Alert } from '../Alert';
import { Button } from '../Button';
import { IconButton } from '../IconButton';
import { CloseIcon, CodeIcon, PlusIcon, TrashIcon } from '../Icons';
import { ReadOnlyBanner } from '../ReadOnlyBanner';
import { SieveScriptViewer } from '../SieveScriptViewer';
import { Switch } from '../Switch';
import type {
  SieveAction,
  SieveActionType,
  SieveCondition,
  SieveConditionField,
  SieveConditionOperator,
  SieveFilterRule,
  SieveFolderOption,
  SieveLabelOption,
  SieveMatchMode,
  SieveSizeUnit,
} from '../WebmailFilters/sieveTypes';
import {
  compileSievePreview,
  detectActionConflicts,
  getAllowedOperatorsForField,
  isValidEmailAddress,
  MAX_FORWARD_ADDRESSES,
  normalizeConditionField,
  operatorRequiresValue,
  SIEVE_ACTION_LABELS,
  SIEVE_FIELD_LABELS,
  SIEVE_OPERATOR_LABELS,
  validateSieveFilterRule,
} from '../WebmailFilters/sieveUtils';

export interface SieveFilterFormProps {
  value: SieveFilterRule;
  folders: SieveFolderOption[];
  labels?: SieveLabelOption[];
  /** Optional HTML form id so a parent Modal footer submit button can submit this form. */
  formId?: string;
  /** Omit built-in Cancel/Save buttons when hosted inside SieveFilterFormModal. */
  hideActions?: boolean;
  /** Show errors immediately (useful for Storybook validation flow stories). */
  showInitialValidation?: boolean;
  onChange: (next: SieveFilterRule) => void;
  onSubmit: () => void;
  onCancel: () => void;
}

const ALL_FIELDS: SieveConditionField[] = [
  'from',
  'to',
  'cc',
  'to_or_cc',
  'subject',
  'header',
  'body',
  'size',
];

const ALL_ACTIONS: SieveActionType[] = [
  'move_to',
  'copy_to',
  'forward_to',
  'mark_read',
  'star',
  'add_label',
  'keep',
  'discard',
  'reject',
];

const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.lg};
  font-family: ${({ theme }) => theme.typography.fontFamily.sans};
`;

const TopGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr auto;
  align-items: end;
  gap: ${({ theme }) => theme.spacing.md};

  ${media.mobile} {
    grid-template-columns: 1fr;
    align-items: stretch;
  }
`;

const Field = styled.label`
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
`;

const Label = styled.span`
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  font-weight: ${({ theme }) => theme.typography.fontWeight.semibold};
  color: ${({ theme }) => theme.colors.text.secondary};
`;

const Control = styled.input<{ $hasError?: boolean }>`
  box-sizing: border-box;
  width: 100%;
  border-radius: ${({ theme }) => theme.borderRadius.md};
  border: 1px solid
    ${({ theme, $hasError }) =>
      $hasError ? theme.colors.error : theme.colors.border};
  background: ${({ theme }) => theme.colors.background};
  color: ${({ theme }) => theme.colors.text.primary};
  padding: ${({ theme }) => `${theme.spacing.sm} ${theme.spacing.md}`};
  font: inherit;
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
`;

const Select = styled.select<{ $hasError?: boolean }>`
  box-sizing: border-box;
  width: 100%;
  border-radius: ${({ theme }) => theme.borderRadius.md};
  border: 1px solid
    ${({ theme, $hasError }) =>
      $hasError ? theme.colors.error : theme.colors.border};
  background: ${({ theme }) => theme.colors.background};
  color: ${({ theme }) => theme.colors.text.primary};
  padding: ${({ theme }) => `${theme.spacing.sm} ${theme.spacing.md}`};
  font: inherit;
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
`;

const SectionCard = styled.section`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.md};
  padding: ${({ theme }) => theme.spacing.md};
  border-radius: ${({ theme }) => theme.borderRadius.lg};
  border: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) =>
    adaptiveColor(theme, theme.colors.background, 'rgba(255, 255, 255, 0.02)')};
`;

const SectionHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: ${({ theme }) => theme.spacing.sm};
  flex-wrap: wrap;
`;

const SectionTitle = styled.h2`
  margin: 0;
  font-size: ${({ theme }) => theme.typography.fontSize.sm};
  font-weight: ${({ theme }) => theme.typography.fontWeight.bold};
  color: ${({ theme }) => theme.colors.text.primary};
`;

const ItemCard = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.sm};
  padding: ${({ theme }) => theme.spacing.md};
  border-radius: ${({ theme }) => theme.borderRadius.md};
  border: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.surface};
`;

const ConditionGrid = styled.div`
  display: grid;
  grid-template-columns: 1.1fr 1.2fr 1.5fr auto;
  gap: ${({ theme }) => theme.spacing.sm};
  align-items: start;

  ${media.mobile} {
    grid-template-columns: 1fr;
  }
`;

const ActionGrid = styled.div`
  display: grid;
  grid-template-columns: 1.1fr 1.6fr auto;
  gap: ${({ theme }) => theme.spacing.sm};
  align-items: start;

  ${media.mobile} {
    grid-template-columns: 1fr;
  }
`;

const SizeInline = styled.div`
  display: grid;
  grid-template-columns: 1fr 92px;
  gap: ${({ theme }) => theme.spacing.xs};
`;

const SubOptionsRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: ${({ theme }) => theme.spacing.md};
  flex-wrap: wrap;
`;

const CheckboxLabel = styled.label`
  display: inline-flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.xs};
  font-size: ${({ theme }) => theme.typography.fontSize.xs};
  color: ${({ theme }) => theme.colors.text.secondary};
  cursor: pointer;
`;

const ErrorMsg = styled.span`
  font-size: ${({ theme }) => theme.typography.fontSize.xs};
  font-weight: ${({ theme }) => theme.typography.fontWeight.semibold};
  color: ${({ theme }) => theme.colors.error};
`;

const ChipsWrap = styled.div`
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
`;

const AddressChip = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 2px 8px;
  border-radius: ${({ theme }) => theme.borderRadius.full};
  background: ${({ theme }) => theme.colors.primaryLight};
  color: ${({ theme }) => theme.colors.primaryDark};
  font-size: ${({ theme }) => theme.typography.fontSize.xs};
  font-weight: ${({ theme }) => theme.typography.fontWeight.semibold};
`;

const ChipClose = styled.button`
  border: 0;
  background: transparent;
  color: inherit;
  padding: 0;
  display: inline-flex;
  align-items: center;
  cursor: pointer;
`;

const PreviewToggle = styled.button`
  align-self: flex-start;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.borderRadius.md};
  background: transparent;
  color: ${({ theme }) => theme.colors.text.secondary};
  padding: 6px 10px;
  font: inherit;
  font-size: ${({ theme }) => theme.typography.fontSize.xs};
  font-weight: ${({ theme }) => theme.typography.fontWeight.semibold};
  cursor: pointer;

  &:focus-visible {
    outline: 3px solid ${({ theme }) => theme.colors.primaryLight};
    outline-offset: 2px;
  }
`;

const FooterRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: ${({ theme }) => theme.spacing.sm};
`;

function nextUid(prefix: string): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 8)}`;
}

export function SieveFilterForm({
  value,
  folders,
  labels = [],
  formId: providedFormId,
  hideActions = false,
  showInitialValidation = false,
  onChange,
  onSubmit,
  onCancel,
}: SieveFilterFormProps) {
  const autoFormId = useId();
  const formId = providedFormId ?? autoFormId;
  const [submitted, setSubmitted] = useState(showInitialValidation);
  const [showSievePreview, setShowSievePreview] = useState(false);
  const [forwardDrafts, setForwardDrafts] = useState<Record<string, string>>({});

  const validation = validateSieveFilterRule(value);
  const errors = submitted ? validation.errors : {};
  const warnings = detectActionConflicts(value.actions);
  const preview = compileSievePreview({
    filters: [{ ...value, enabled: true }],
  });

  if (value.readOnly) {
    return (
      <Form
        id={formId}
        onSubmit={(event) => {
          event.preventDefault();
          onCancel();
        }}
      >
        <ReadOnlyBanner>
          This rule uses custom nested Sieve syntax managed outside the visual builder. You can inspect its exact Sieve source below, toggle it on or off in the list, or delete it.
        </ReadOnlyBanner>

        <TopGrid>
          <Field>
            <Label>Filter name</Label>
            <Control type="text" value={value.name} readOnly aria-readonly="true" />
          </Field>
          <Switch
            checked={value.enabled}
            onChange={(enabled) => onChange({ ...value, enabled })}
            label="Enabled"
          />
        </TopGrid>

        <SieveScriptViewer
          title="Custom rule Sieve source"
          subtitle="Preserved verbatim on save so reordering or toggling other rules never corrupts custom scripts."
          script={value.sieveSource ?? preview.script}
          extensions={preview.extensions}
        />

        {!hideActions ? (
          <FooterRow>
            <Button type="button" variant="secondary" onClick={onCancel}>
              Close
            </Button>
          </FooterRow>
        ) : null}
      </Form>
    );
  }

  const updateCondition = (condId: string, updater: (prev: SieveCondition) => SieveCondition) => {
    onChange({
      ...value,
      conditions: value.conditions.map((c) => (c.id === condId ? updater(c) : c)),
    });
  };

  const addCondition = () => {
    onChange({
      ...value,
      conditions: [
        ...value.conditions,
        {
          id: nextUid('cond'),
          field: 'from',
          operator: 'contains',
          value: '',
        },
      ],
    });
  };

  const removeCondition = (condId: string) => {
    onChange({
      ...value,
      conditions: value.conditions.filter((c) => c.id !== condId),
    });
  };

  const updateAction = (actId: string, updater: (prev: SieveAction) => SieveAction) => {
    onChange({
      ...value,
      actions: value.actions.map((a) => (a.id === actId ? updater(a) : a)),
    });
  };

  const changeActionType = (actId: string, nextType: SieveActionType) => {
    updateAction(actId, (prev) => ({
      id: prev.id,
      type: nextType,
      folder:
        nextType === 'move_to' || nextType === 'copy_to'
          ? (prev.folder ?? folders[0]?.id ?? '')
          : undefined,
      createFolderIfMissing:
        nextType === 'move_to' || nextType === 'copy_to'
          ? (prev.createFolderIfMissing ?? true)
          : undefined,
      addresses: nextType === 'forward_to' ? (prev.addresses ?? []) : undefined,
      label:
        nextType === 'add_label'
          ? (prev.label ?? labels[0]?.id ?? '')
          : undefined,
      rejectMessage: nextType === 'reject' ? (prev.rejectMessage ?? '') : undefined,
    }));
  };

  const addAction = () => {
    onChange({
      ...value,
      actions: [
        ...value.actions,
        {
          id: nextUid('act'),
          type: 'mark_read',
        },
      ],
    });
  };

  const removeAction = (actId: string) => {
    onChange({
      ...value,
      actions: value.actions.filter((a) => a.id !== actId),
    });
  };

  const commitForwardDraft = (action: SieveAction) => {
    const raw = (forwardDrafts[action.id] ?? '').trim();
    if (!raw) return;
    const parts = raw
      .split(/[,;\s]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    if (parts.some((p) => !isValidEmailAddress(p))) return;
    const merged = Array.from(new Set([...(action.addresses ?? []), ...parts])).slice(
      0,
      MAX_FORWARD_ADDRESSES,
    );
    updateAction(action.id, (prev) => ({ ...prev, addresses: merged }));
    setForwardDrafts((prev) => ({ ...prev, [action.id]: '' }));
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    setSubmitted(true);
    
    let updatedValue = value;
    const updatedActions = value.actions.map((action) => {
      if (action.type === 'forward_to') {
        const draft = (forwardDrafts[action.id] ?? '').trim();
        if (draft) {
          const parts = draft
            .split(/[,;\s]+/)
            .map((s) => s.trim())
            .filter(Boolean);
          if (parts.length > 0 && parts.every((p) => isValidEmailAddress(p))) {
            const merged = Array.from(new Set([...(action.addresses ?? []), ...parts])).slice(
              0,
              MAX_FORWARD_ADDRESSES,
            );
            setForwardDrafts((prev) => ({ ...prev, [action.id]: '' }));
            return { ...action, addresses: merged };
          }
        }
      }
      return action;
    });
    
    updatedValue = { ...value, actions: updatedActions };
    if (updatedValue !== value) {
      onChange(updatedValue);
    }
    
    const check = validateSieveFilterRule(updatedValue);
    if (!check.valid) return;
    onSubmit();
  };

  return (
    <Form id={formId} onSubmit={handleSubmit} noValidate>
      <TopGrid>
        <Field>
          <Label>Filter name</Label>
          <Control
            type="text"
            value={value.name}
            placeholder="e.g. Stripe invoices to Billing"
            $hasError={Boolean(errors.name)}
            onChange={(event) => onChange({ ...value, name: event.target.value })}
          />
          {errors.name ? <ErrorMsg role="alert">{errors.name}</ErrorMsg> : null}
        </Field>
        <div style={{ paddingBottom: 6 }}>
          <Switch
            checked={value.enabled}
            onChange={(enabled) => onChange({ ...value, enabled })}
            label="Active"
          />
        </div>
      </TopGrid>

      <SectionCard aria-label="Filter conditions">
        <SectionHeader>
          <SectionTitle>When a message arrives</SectionTitle>
          <Select
            aria-label="Condition match mode"
            style={{ width: 'auto', minWidth: 240 }}
            value={value.matchMode}
            onChange={(event) =>
              onChange({
                ...value,
                matchMode: event.target.value as SieveMatchMode,
              })
            }
          >
            <option value="all">Match all conditions (AND)</option>
            <option value="any">Match any condition (OR)</option>
            <option value="all_messages">Match all incoming messages</option>
          </Select>
        </SectionHeader>

        {value.matchMode !== 'all_messages' ? (
          <>
            {errors.conditions ? (
              <ErrorMsg role="alert">{errors.conditions}</ErrorMsg>
            ) : null}

            {value.conditions.map((cond, index) => {
              const allowedOps = getAllowedOperatorsForField(cond.field);
              const needsValue = operatorRequiresValue(cond.operator);
              const headerErr = errors[`condition.${cond.id}.headerName`];
              const valErr = errors[`condition.${cond.id}.value`];

              return (
                <ItemCard key={cond.id}>
                  <ConditionGrid>
                    <Select
                      aria-label={`Condition ${index + 1} field`}
                      value={cond.field}
                      onChange={(event) =>
                        updateCondition(cond.id, (prev) =>
                          normalizeConditionField(
                            prev,
                            event.target.value as SieveConditionField,
                          ),
                        )
                      }
                    >
                      {ALL_FIELDS.map((fieldKey) => (
                        <option key={fieldKey} value={fieldKey}>
                          {SIEVE_FIELD_LABELS[fieldKey]}
                        </option>
                      ))}
                    </Select>

                    <Select
                      aria-label={`Condition ${index + 1} operator`}
                      value={cond.operator}
                      onChange={(event) =>
                        updateCondition(cond.id, (prev) => {
                          const nextOp = event.target.value as SieveConditionOperator;
                          return {
                            ...prev,
                            operator: nextOp,
                            value: operatorRequiresValue(nextOp) ? prev.value : '',
                          };
                        })
                      }
                    >
                      {allowedOps.map((op) => (
                        <option key={op} value={op}>
                          {SIEVE_OPERATOR_LABELS[op]}
                        </option>
                      ))}
                    </Select>

                    {needsValue ? (
                      cond.field === 'size' ? (
                        <div>
                          <SizeInline>
                            <Control
                              type="number"
                              min={1}
                              aria-label={`Condition ${index + 1} size value`}
                              placeholder="500"
                              value={cond.value}
                              $hasError={Boolean(valErr)}
                              onChange={(event) =>
                                updateCondition(cond.id, (prev) => ({
                                  ...prev,
                                  value: event.target.value,
                                }))
                              }
                            />
                            <Select
                              aria-label={`Condition ${index + 1} size unit`}
                              value={cond.sizeUnit ?? 'KB'}
                              onChange={(event) =>
                                updateCondition(cond.id, (prev) => ({
                                  ...prev,
                                  sizeUnit: event.target.value as SieveSizeUnit,
                                }))
                              }
                            >
                              <option value="KB">KB</option>
                              <option value="MB">MB</option>
                            </Select>
                          </SizeInline>
                          {valErr ? <ErrorMsg role="alert">{valErr}</ErrorMsg> : null}
                        </div>
                      ) : (
                        <div>
                          <Control
                            type="text"
                            aria-label={`Condition ${index + 1} value`}
                            placeholder={
                              cond.operator === 'regex' || cond.operator === 'not_regex'
                                ? '^\\[URGENT\\].*'
                                : 'Match text…'
                            }
                            value={cond.value}
                            $hasError={Boolean(valErr)}
                            onChange={(event) =>
                              updateCondition(cond.id, (prev) => ({
                                ...prev,
                                value: event.target.value,
                              }))
                            }
                          />
                          {valErr ? <ErrorMsg role="alert">{valErr}</ErrorMsg> : null}
                        </div>
                      )
                    ) : (
                      <div />
                    )}

                    {value.conditions.length > 1 ? (
                      <IconButton
                        type="button"
                        size="sm"
                        variant="danger"
                        aria-label={`Remove condition ${index + 1}`}
                        onClick={() => removeCondition(cond.id)}
                      >
                        <TrashIcon size={16} />
                      </IconButton>
                    ) : null}
                  </ConditionGrid>

                  {cond.field !== 'size' ? (
                    <SubOptionsRow>
                      {cond.field === 'header' ? (
                        <div style={{ flex: '1 1 240px' }}>
                          <Control
                            type="text"
                            aria-label={`Condition ${index + 1} custom header name`}
                            placeholder="Header name (e.g. X-Spam-Flag, List-Id)"
                            value={cond.headerName ?? ''}
                            $hasError={Boolean(headerErr)}
                            onChange={(event) =>
                              updateCondition(cond.id, (prev) => ({
                                ...prev,
                                headerName: event.target.value,
                              }))
                            }
                          />
                          {headerErr ? (
                            <ErrorMsg role="alert">{headerErr}</ErrorMsg>
                          ) : null}
                        </div>
                      ) : (
                        <span />
                      )}

                      {needsValue ? (
                        <CheckboxLabel>
                          <input
                            type="checkbox"
                            checked={Boolean(cond.caseSensitive)}
                            onChange={(event) =>
                              updateCondition(cond.id, (prev) => ({
                                ...prev,
                                caseSensitive: event.target.checked,
                              }))
                            }
                          />
                          <span>Case-sensitive (i;octet)</span>
                        </CheckboxLabel>
                      ) : null}
                    </SubOptionsRow>
                  ) : null}
                </ItemCard>
              );
            })}

            <div>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={addCondition}
              >
                <PlusIcon size={15} />
                <span>Add condition</span>
              </Button>
            </div>
          </>
        ) : null}
      </SectionCard>

      <SectionCard aria-label="Filter actions">
        <SectionHeader>
          <SectionTitle>Perform these actions</SectionTitle>
        </SectionHeader>

        {warnings.map((warn) => (
          <Alert key={warn} variant="warning">
            {warn}
          </Alert>
        ))}

        {errors.actions ? <ErrorMsg role="alert">{errors.actions}</ErrorMsg> : null}

        {value.actions.map((action, index) => {
          const folderErr = errors[`action.${action.id}.folder`];
          const addrErr = errors[`action.${action.id}.addresses`];
          const labelErr = errors[`action.${action.id}.label`];

          return (
            <ItemCard key={action.id}>
              <ActionGrid>
                <Select
                  aria-label={`Action ${index + 1} type`}
                  value={action.type}
                  onChange={(event) =>
                    changeActionType(
                      action.id,
                      event.target.value as SieveActionType,
                    )
                  }
                >
                  {ALL_ACTIONS.map((actType) => (
                    <option key={actType} value={actType}>
                      {SIEVE_ACTION_LABELS[actType]}
                    </option>
                  ))}
                </Select>

                <div>
                  {(action.type === 'move_to' || action.type === 'copy_to') && (
                    <>
                      <Select
                        aria-label={`Action ${index + 1} destination folder`}
                        value={action.folder ?? ''}
                        $hasError={Boolean(folderErr)}
                        onChange={(event) =>
                          updateAction(action.id, (prev) => ({
                            ...prev,
                            folder: event.target.value,
                          }))
                        }
                      >
                        <option value="">Choose destination folder…</option>
                        {folders.map((folder) => {
                          const indent = '\u00A0\u00A0'.repeat(folder.depth ?? 0);
                          return (
                            <option key={folder.id} value={folder.id}>
                              {indent}
                              {folder.name}
                            </option>
                          );
                        })}
                      </Select>
                      {folderErr ? (
                        <ErrorMsg role="alert">{folderErr}</ErrorMsg>
                      ) : null}
                      <div style={{ marginTop: 6 }}>
                        <CheckboxLabel>
                          <input
                            type="checkbox"
                            checked={action.createFolderIfMissing !== false}
                            onChange={(event) =>
                              updateAction(action.id, (prev) => ({
                                ...prev,
                                createFolderIfMissing: event.target.checked,
                              }))
                            }
                          />
                          <span>Create folder automatically if missing (:create)</span>
                        </CheckboxLabel>
                      </div>
                    </>
                  )}

                  {action.type === 'forward_to' && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <Control
                          type="email"
                          aria-label={`Action ${index + 1} forward email`}
                          placeholder="colleague@atelier.studio"
                          value={forwardDrafts[action.id] ?? ''}
                          $hasError={Boolean(addrErr)}
                          onChange={(event) =>
                            setForwardDrafts((prev) => ({
                              ...prev,
                              [action.id]: event.target.value,
                            }))
                          }
                          onKeyDown={(event) => {
                            if (event.key === 'Enter' || event.key === ',') {
                              event.preventDefault();
                              commitForwardDraft(action);
                            }
                          }}
                        />
                        <Button
                          type="button"
                          variant="secondary"
                          size="sm"
                          onClick={() => commitForwardDraft(action)}
                        >
                          Add
                        </Button>
                      </div>
                      {(action.addresses ?? []).length > 0 ? (
                        <ChipsWrap>
                          {(action.addresses ?? []).map((addr) => (
                            <AddressChip key={addr}>
                              <span>{addr}</span>
                              <ChipClose
                                type="button"
                                aria-label={`Remove recipient ${addr}`}
                                onClick={() =>
                                  updateAction(action.id, (prev) => ({
                                    ...prev,
                                    addresses: (prev.addresses ?? []).filter(
                                      (item) => item !== addr,
                                    ),
                                  }))
                                }
                              >
                                <CloseIcon size={12} />
                              </ChipClose>
                            </AddressChip>
                          ))}
                        </ChipsWrap>
                      ) : null}
                      {addrErr ? <ErrorMsg role="alert">{addrErr}</ErrorMsg> : null}
                    </div>
                  )}

                  {action.type === 'add_label' && (
                    <>
                      {labels.length > 0 ? (
                        <Select
                          aria-label={`Action ${index + 1} label`}
                          value={action.label ?? ''}
                          $hasError={Boolean(labelErr)}
                          onChange={(event) =>
                            updateAction(action.id, (prev) => ({
                              ...prev,
                              label: event.target.value,
                            }))
                          }
                        >
                          <option value="">Choose label…</option>
                          {labels.map((lbl) => (
                            <option key={lbl.id} value={lbl.id}>
                              {lbl.name}
                            </option>
                          ))}
                        </Select>
                      ) : (
                        <Control
                          type="text"
                          aria-label={`Action ${index + 1} label`}
                          placeholder="Label name"
                          value={action.label ?? ''}
                          $hasError={Boolean(labelErr)}
                          onChange={(event) =>
                            updateAction(action.id, (prev) => ({
                              ...prev,
                              label: event.target.value,
                            }))
                          }
                        />
                      )}
                      {labelErr ? <ErrorMsg role="alert">{labelErr}</ErrorMsg> : null}
                    </>
                  )}

                  {action.type === 'reject' && (
                    <Control
                      type="text"
                      aria-label={`Action ${index + 1} reject reason`}
                      placeholder="Optional bounce message sent to sender"
                      value={action.rejectMessage ?? ''}
                      onChange={(event) =>
                        updateAction(action.id, (prev) => ({
                          ...prev,
                          rejectMessage: event.target.value,
                        }))
                      }
                    />
                  )}
                </div>

                {value.actions.length > 1 ? (
                  <IconButton
                    type="button"
                    size="sm"
                    variant="danger"
                    aria-label={`Remove action ${index + 1}`}
                    onClick={() => removeAction(action.id)}
                  >
                    <TrashIcon size={16} />
                  </IconButton>
                ) : null}
              </ActionGrid>
            </ItemCard>
          );
        })}

        <div>
          <Button type="button" variant="secondary" size="sm" onClick={addAction}>
            <PlusIcon size={15} />
            <span>Add action</span>
          </Button>
        </div>

        <Switch
          checked={value.stopProcessing}
          onChange={(stopProcessing) => onChange({ ...value, stopProcessing })}
          label="Stop evaluating lower-priority filters when matched"
          description="Appends Sieve stop; so subsequent rules in your list do not also run on the same message."
        />
      </SectionCard>

      <PreviewToggle
        type="button"
        aria-expanded={showSievePreview}
        onClick={() => setShowSievePreview((prev) => !prev)}
      >
        <CodeIcon size={14} />
        <span>{showSievePreview ? 'Hide live Sieve preview' : 'Show live Sieve preview'}</span>
      </PreviewToggle>

      {showSievePreview ? (
        <SieveScriptViewer
          title="Rule Sieve preview"
          subtitle="Generated RFC 5228 block for this rule."
          script={preview.script}
          extensions={preview.extensions}
        />
      ) : null}

      {!hideActions ? (
        <FooterRow>
          <Button type="button" variant="ghost" onClick={onCancel}>
            Cancel
          </Button>
          <Button type="submit" variant="primary">
            Save filter
          </Button>
        </FooterRow>
      ) : null}
    </Form>
  );
}
