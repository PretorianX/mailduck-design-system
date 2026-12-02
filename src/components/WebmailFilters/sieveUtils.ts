import type {
  SieveAction,
  SieveActionType,
  SieveCompiledOutput,
  SieveCondition,
  SieveConditionField,
  SieveConditionOperator,
  SieveFilterRule,
  SieveFolderOption,
  SieveForwardConfig,
  SieveLabelOption,
  SieveMessageSeed,
  SieveVacationConfig,
  SieveValidationResult,
  SieveWeekday,
} from './sieveTypes';

export const MAX_FORWARD_ADDRESSES = 10;
export const MAX_REGEX_PATTERN_LENGTH = 256;

const HEADER_TOKEN_RE = /^[!#$%&'*+\-.^_`|~0-9A-Za-z]+$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const TEXT_OPERATORS: SieveConditionOperator[] = [
  'contains',
  'not_contains',
  'is',
  'is_not',
  'starts_with',
  'ends_with',
  'matches',
  'not_matches',
  'regex',
  'not_regex',
];

export const HEADER_OPERATORS: SieveConditionOperator[] = [
  ...TEXT_OPERATORS,
  'exists',
  'not_exists',
];

export const SIZE_OPERATORS: SieveConditionOperator[] = ['over', 'under'];

export const SIEVE_FIELD_LABELS: Record<SieveConditionField, string> = {
  from: 'From',
  to: 'To',
  cc: 'CC',
  to_or_cc: 'To or CC',
  subject: 'Subject',
  header: 'Custom header',
  body: 'Body',
  size: 'Size',
};

export const SIEVE_OPERATOR_LABELS: Record<SieveConditionOperator, string> = {
  contains: 'contains',
  not_contains: 'does not contain',
  is: 'is',
  is_not: 'is not',
  starts_with: 'starts with',
  ends_with: 'ends with',
  matches: 'matches wildcard',
  not_matches: 'does not match wildcard',
  regex: 'matches regex',
  not_regex: 'does not match regex',
  exists: 'exists',
  not_exists: 'does not exist',
  over: 'is over',
  under: 'is under',
};

export const SIEVE_ACTION_LABELS: Record<SieveActionType, string> = {
  move_to: 'Move to folder',
  copy_to: 'Copy to folder',
  forward_to: 'Forward to email',
  mark_read: 'Mark as read',
  star: 'Star message',
  add_label: 'Apply label',
  keep: 'Keep in Inbox',
  discard: 'Discard silently',
  reject: 'Reject with message',
};

const WEEKDAY_TO_SIEVE_INDEX: Record<SieveWeekday, string> = {
  sun: '0',
  mon: '1',
  tue: '2',
  wed: '3',
  thu: '4',
  fri: '5',
  sat: '6',
};

export function escapeSieveString(raw: string): string {
  const sanitized = Array.from(raw)
    .filter((ch) => {
      const code = ch.charCodeAt(0);
      return code === 9 || (code >= 32 && code !== 127);
    })
    .join('');
  return sanitized.replace(/\\/g, '\\\\').replace(/"/g, '\\"');
}

export function isValidHeaderToken(value: string): boolean {
  return HEADER_TOKEN_RE.test(value.trim());
}

export function isValidEmailAddress(value: string): boolean {
  return EMAIL_RE.test(value.trim());
}

export function getAllowedOperatorsForField(
  field: SieveConditionField,
): SieveConditionOperator[] {
  if (field === 'size') return SIZE_OPERATORS;
  if (field === 'header') return HEADER_OPERATORS;
  return TEXT_OPERATORS;
}

export function operatorRequiresValue(operator: SieveConditionOperator): boolean {
  return operator !== 'exists' && operator !== 'not_exists';
}

export function normalizeConditionField(
  condition: SieveCondition,
  nextField: SieveConditionField,
): SieveCondition {
  const allowed = getAllowedOperatorsForField(nextField);
  const nextOperator = allowed.includes(condition.operator)
    ? condition.operator
    : allowed[0];

  return {
    ...condition,
    field: nextField,
    operator: nextOperator,
    headerName: nextField === 'header' ? (condition.headerName ?? '') : undefined,
    sizeUnit: nextField === 'size' ? (condition.sizeUnit ?? 'KB') : undefined,
    value: operatorRequiresValue(nextOperator) ? condition.value : '',
  };
}

export function summarizeCondition(condition: SieveCondition): string {
  const fieldLabel =
    condition.field === 'header'
      ? `Header "${condition.headerName || '?'}"`
      : SIEVE_FIELD_LABELS[condition.field];
  const opLabel = SIEVE_OPERATOR_LABELS[condition.operator];

  if (!operatorRequiresValue(condition.operator)) {
    return `${fieldLabel} ${opLabel}`;
  }

  if (condition.field === 'size') {
    const unit = condition.sizeUnit ?? 'KB';
    return `${fieldLabel} ${opLabel} ${condition.value || '0'} ${unit}`;
  }

  return `${fieldLabel} ${opLabel} "${condition.value}"`;
}

export function summarizeFilterConditions(rule: SieveFilterRule): string {
  if (rule.readOnly && rule.conditions.length === 0) {
    return 'Custom Sieve expression';
  }
  if (rule.matchMode === 'all_messages') {
    return 'All incoming messages';
  }
  if (rule.conditions.length === 0) {
    return 'No conditions configured';
  }
  const joiner = rule.matchMode === 'any' ? ' OR ' : ' AND ';
  return rule.conditions.map(summarizeCondition).join(joiner);
}

export function summarizeAction(
  action: SieveAction,
  folders: SieveFolderOption[] = [],
  labels: SieveLabelOption[] = [],
): string {
  const folderName = (folderId?: string) =>
    folders.find((f) => f.id === folderId)?.name ?? folderId ?? 'Folder';
  const labelName = (labelId?: string) =>
    labels.find((l) => l.id === labelId)?.name ?? labelId ?? 'Label';

  switch (action.type) {
    case 'move_to':
      return `Move to ${folderName(action.folder)}`;
    case 'copy_to':
      return `Copy to ${folderName(action.folder)}`;
    case 'forward_to': {
      const list = action.addresses?.filter(Boolean) ?? [];
      if (list.length === 0) return 'Forward';
      if (list.length === 1) return `Forward to ${list[0]}`;
      return `Forward to ${list[0]} +${list.length - 1}`;
    }
    case 'mark_read':
      return 'Mark as read';
    case 'star':
      return 'Star message';
    case 'add_label':
      return `Label "${labelName(action.label)}"`;
    case 'keep':
      return 'Keep in Inbox';
    case 'discard':
      return 'Discard silently';
    case 'reject':
      return 'Reject message';
  }
}

export function detectActionConflicts(actions: SieveAction[]): string[] {
  const warnings: string[] = [];
  const types = new Set(actions.map((a) => a.type));

  if (types.has('reject') && actions.length > 1) {
    warnings.push(
      'Reject bounces the message at delivery and cannot be combined reliably with folder, flag, or forwarding actions (RFC 5429).',
    );
  }

  if (
    types.has('discard') &&
    (types.has('move_to') || types.has('copy_to') || types.has('keep'))
  ) {
    warnings.push(
      'Discard is combined with a folder delivery action — filing into a folder overrides implicit discard in Sieve.',
    );
  }

  if (actions.filter((a) => a.type === 'move_to').length > 1) {
    warnings.push(
      'Multiple "Move to folder" actions will deliver copies into each destination folder. Use "Copy to folder" if intentional.',
    );
  }

  return warnings;
}

export function validateSieveFilterRule(rule: SieveFilterRule): SieveValidationResult {
  const errors: Record<string, string> = {};
  const warnings = detectActionConflicts(rule.actions);

  const trimmedName = rule.name.trim();
  if (!trimmedName) {
    errors.name = 'Enter a filter name.';
  } else if (trimmedName.length > 128) {
    errors.name = 'Filter name must be 128 characters or fewer.';
  }

  if (!rule.readOnly && rule.matchMode !== 'all_messages') {
    if (rule.conditions.length === 0) {
      errors.conditions = 'Add at least one condition or choose "Match all incoming messages".';
    }

    for (const cond of rule.conditions) {
      if (cond.field === 'header') {
        const header = (cond.headerName ?? '').trim();
        if (!header) {
          errors[`condition.${cond.id}.headerName`] = 'Enter a header name (e.g. X-Spam-Flag).';
        } else if (!isValidHeaderToken(header)) {
          errors[`condition.${cond.id}.headerName`] =
            'Header name may only contain RFC 5322 token characters (no spaces or colons).';
        }
      }

      if (operatorRequiresValue(cond.operator)) {
        const val = cond.value.trim();
        if (!val) {
          errors[`condition.${cond.id}.value`] = 'Enter a value to match.';
        } else if (cond.field === 'size') {
          const num = Number(val);
          if (!Number.isFinite(num) || num <= 0) {
            errors[`condition.${cond.id}.value`] = 'Enter a positive size number.';
          }
        } else if (cond.operator === 'regex' || cond.operator === 'not_regex') {
          if (val.length > MAX_REGEX_PATTERN_LENGTH) {
            errors[`condition.${cond.id}.value`] =
              `Regex pattern must be ${MAX_REGEX_PATTERN_LENGTH} characters or fewer.`;
          } else {
            try {
              new RegExp(val);
            } catch {
              errors[`condition.${cond.id}.value`] = 'Invalid regular expression syntax.';
            }
          }
        }
      }
    }
  }

  if (!rule.readOnly) {
    if (rule.actions.length === 0) {
      errors.actions = 'Add at least one action.';
    }

    for (const action of rule.actions) {
      if (action.type === 'move_to' || action.type === 'copy_to') {
        if (!(action.folder ?? '').trim()) {
          errors[`action.${action.id}.folder`] = 'Choose a destination folder.';
        }
      } else if (action.type === 'forward_to') {
        const addrs = (action.addresses ?? []).map((a) => a.trim()).filter(Boolean);
        if (addrs.length === 0) {
          errors[`action.${action.id}.addresses`] = 'Add at least one forwarding email address.';
        } else if (addrs.length > MAX_FORWARD_ADDRESSES) {
          errors[`action.${action.id}.addresses`] =
            `You can forward to at most ${MAX_FORWARD_ADDRESSES} addresses.`;
        } else if (addrs.some((a) => !isValidEmailAddress(a))) {
          errors[`action.${action.id}.addresses`] = 'Enter valid email addresses.';
        }
      } else if (action.type === 'add_label') {
        if (!(action.label ?? '').trim()) {
          errors[`action.${action.id}.label`] = 'Choose or enter a label.';
        }
      }
    }
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    warnings,
  };
}

function compileSingleCondition(
  cond: SieveCondition,
  extensions: Set<string>,
): string {
  const isNegated =
    cond.operator === 'not_contains' ||
    cond.operator === 'is_not' ||
    cond.operator === 'not_matches' ||
    cond.operator === 'not_regex' ||
    cond.operator === 'not_exists';

  const prefix = isNegated ? 'not ' : '';
  const comparator = cond.caseSensitive ? ' :comparator "i;octet"' : '';

  if (cond.field === 'size') {
    const dir = cond.operator === 'under' ? ':under' : ':over';
    const num = Math.max(1, Math.round(Number(cond.value) || 0));
    const suffix = (cond.sizeUnit ?? 'KB') === 'MB' ? 'M' : 'K';
    return `size ${dir} ${num}${suffix}`;
  }

  if (cond.operator === 'exists' || cond.operator === 'not_exists') {
    const header = escapeSieveString((cond.headerName ?? 'X-Header').trim());
    return `${prefix}exists "${header}"`;
  }

  let matchFlag = ':contains';
  let pattern = cond.value;

  switch (cond.operator) {
    case 'is':
    case 'is_not':
      matchFlag = ':is';
      break;
    case 'starts_with':
      matchFlag = ':matches';
      pattern = `${cond.value}*`;
      break;
    case 'ends_with':
      matchFlag = ':matches';
      pattern = `*${cond.value}`;
      break;
    case 'matches':
    case 'not_matches':
      matchFlag = ':matches';
      break;
    case 'regex':
    case 'not_regex':
      extensions.add('regex');
      matchFlag = ':regex';
      break;
    default:
      matchFlag = ':contains';
  }

  const escapedVal = escapeSieveString(pattern);

  if (cond.field === 'body') {
    extensions.add('body');
    return `${prefix}body ${matchFlag}${comparator} "${escapedVal}"`;
  }

  let headersExpr = '"Subject"';
  switch (cond.field) {
    case 'from':
      headersExpr = '"From"';
      break;
    case 'to':
      headersExpr = '"To"';
      break;
    case 'cc':
      headersExpr = '"Cc"';
      break;
    case 'to_or_cc':
      headersExpr = '["To", "Cc"]';
      break;
    case 'subject':
      headersExpr = '"Subject"';
      break;
    case 'header':
      headersExpr = `"${escapeSieveString((cond.headerName ?? 'X-Header').trim())}"`;
      break;
  }

  return `${prefix}header ${matchFlag}${comparator} ${headersExpr} "${escapedVal}"`;
}

function compileRuleBlock(rule: SieveFilterRule, extensions: Set<string>): string {
  if (rule.readOnly) {
    if (!rule.sieveSource) {
      return `# [Read-only] ${escapeSieveString(rule.name)}\n# WARNING: Custom rule has no Sieve source and was skipped`;
    }
    return `# [Read-only] ${escapeSieveString(rule.name)}\n${rule.sieveSource.trim()}`;
  }

  const lines: string[] = [];
  lines.push(`# Filter: ${escapeSieveString(rule.name)}`);

  let headerLine = 'if true {';
  if (rule.matchMode !== 'all_messages' && rule.conditions.length > 0) {
    const compiledConds = rule.conditions.map((c) => compileSingleCondition(c, extensions));
    if (compiledConds.length === 1) {
      headerLine = `if ${compiledConds[0]} {`;
    } else {
      const combiner = rule.matchMode === 'any' ? 'anyof' : 'allof';
      headerLine = `if ${combiner} (\n  ${compiledConds.join(',\n  ')}\n) {`;
    }
  }
  lines.push(headerLine);

  for (const action of rule.actions) {
    switch (action.type) {
      case 'move_to': {
        extensions.add('fileinto');
        const createFlag = action.createFolderIfMissing ? ' :create' : '';
        if (action.createFolderIfMissing) extensions.add('mailbox');
        lines.push(`  fileinto${createFlag} "${escapeSieveString(action.folder ?? 'INBOX')}";`);
        break;
      }
      case 'copy_to': {
        extensions.add('fileinto');
        extensions.add('copy');
        const createFlag = action.createFolderIfMissing ? ' :create' : '';
        if (action.createFolderIfMissing) extensions.add('mailbox');
        lines.push(
          `  fileinto :copy${createFlag} "${escapeSieveString(action.folder ?? 'INBOX')}";`,
        );
        break;
      }
      case 'forward_to': {
        extensions.add('copy');
        for (const addr of action.addresses ?? []) {
          if (addr.trim()) {
            lines.push(`  redirect :copy "${escapeSieveString(addr.trim())}";`);
          }
        }
        break;
      }
      case 'mark_read':
        extensions.add('imap4flags');
        lines.push('  addflag "\\\\Seen";');
        break;
      case 'star':
        extensions.add('imap4flags');
        lines.push('  addflag "\\\\Flagged";');
        break;
      case 'add_label':
        extensions.add('imap4flags');
        lines.push(`  addflag "${escapeSieveString(action.label ?? '$Label1')}";`);
        break;
      case 'keep':
        lines.push('  keep;');
        break;
      case 'discard':
        lines.push('  discard;');
        break;
      case 'reject':
        extensions.add('reject');
        lines.push(
          `  reject "${escapeSieveString(action.rejectMessage || 'Message rejected by recipient filter.')}";`,
        );
        break;
    }
  }

  if (rule.stopProcessing) {
    lines.push('  stop;');
  }
  lines.push('}');
  return lines.join('\n');
}

function compileForwardBlock(
  forwarding: SieveForwardConfig,
  extensions: Set<string>,
): string | null {
  const validAddrs = forwarding.addresses.map((a) => a.trim()).filter(Boolean);
  if (!forwarding.enabled || validAddrs.length === 0) return null;

  const lines: string[] = ['# Forwarding'];
  for (const addr of validAddrs) {
    if (forwarding.keepCopy) {
      extensions.add('copy');
      lines.push(`redirect :copy "${escapeSieveString(addr)}";`);
    } else {
      lines.push(`redirect "${escapeSieveString(addr)}";`);
    }
  }
  if (!forwarding.keepCopy) {
    lines.push('stop;');
  }
  return lines.join('\n');
}

function compileVacationBlock(
  vacation: SieveVacationConfig,
  extensions: Set<string>,
): string | null {
  if (!vacation.enabled || !vacation.body.trim()) return null;

  extensions.add('vacation');
  const days = Math.max(1, Math.round(vacation.responseIntervalDays || 1));
  const subjectPart = vacation.subject.trim()
    ? ` :subject "${escapeSieveString(vacation.subject.trim())}"`
    : '';
  const bodyText = vacation.body.trim();
  const bodyPart = bodyText.includes('\n')
    ? `text:\n${bodyText}\n.`
    : `"${escapeSieveString(bodyText)}"`;
  const vacationStmt = `vacation :days ${days}${subjectPart} ${bodyPart};`;

  const guards: string[] = [];
  if (vacation.scheduleEnabled && vacation.startDate && vacation.endDate) {
    extensions.add('date');
    extensions.add('relational');
    guards.push(`currentdate :value "ge" "date" "${escapeSieveString(vacation.startDate)}"`);
    guards.push(`currentdate :value "le" "date" "${escapeSieveString(vacation.endDate)}"`);
  }
  if (vacation.hoursEnabled && vacation.startTime && vacation.endTime) {
    extensions.add('date');
    extensions.add('relational');
    if (vacation.startTime <= vacation.endTime) {
      guards.push(`currentdate :value "ge" "time" "${escapeSieveString(vacation.startTime)}:00"`);
      guards.push(`currentdate :value "le" "time" "${escapeSieveString(vacation.endTime)}:00"`);
    } else {
      const overnightGuard = `anyof (\n  currentdate :value "ge" "time" "${escapeSieveString(vacation.startTime)}:00",\n  currentdate :value "le" "time" "${escapeSieveString(vacation.endTime)}:00"\n)`;
      guards.push(overnightGuard);
    }
  }
  if (vacation.weekdaysEnabled && vacation.weekdays && vacation.weekdays.length > 0) {
    extensions.add('date');
    const indices = vacation.weekdays
      .map((day) => `"${WEEKDAY_TO_SIEVE_INDEX[day]}"`)
      .join(', ');
    guards.push(`currentdate :is "weekday" [${indices}]`);
  }

  if (guards.length === 0) {
    return `# Auto-Reply (Vacation)\n${vacationStmt}`;
  }

  return [
    '# Auto-Reply (Vacation)',
    `if allof (\n  ${guards.join(',\n  ')}\n) {`,
    `  ${vacationStmt}`,
    '}',
  ].join('\n');
}

export function compileSievePreview(input: {
  filters: SieveFilterRule[];
  vacation?: SieveVacationConfig;
  forwarding?: SieveForwardConfig;
}): SieveCompiledOutput {
  const extensions = new Set<string>();
  const blocks: string[] = [];

  if (input.forwarding?.runBeforeFilters) {
    const fwd = compileForwardBlock(input.forwarding, extensions);
    if (fwd) blocks.push(fwd);
  }

  if (input.vacation?.runBeforeFilters) {
    const vac = compileVacationBlock(input.vacation, extensions);
    if (vac) blocks.push(vac);
  }

  for (const rule of input.filters) {
    if (!rule.enabled) continue;
    blocks.push(compileRuleBlock(rule, extensions));
  }

  if (input.forwarding && !input.forwarding.runBeforeFilters) {
    const fwd = compileForwardBlock(input.forwarding, extensions);
    if (fwd) blocks.push(fwd);
  }

  if (input.vacation && !input.vacation.runBeforeFilters) {
    const vac = compileVacationBlock(input.vacation, extensions);
    if (vac) blocks.push(vac);
  }

  const extList = Array.from(extensions).sort();
  const headerLines = ['# Generated by MailDuck Sieve Builder (RFC 5228)'];
  if (extList.length > 0) {
    headerLines.push(`require [${extList.map((e) => `"${e}"`).join(', ')}];`);
  }

  if (blocks.length === 0) {
    headerLines.push('', '# No active rules — incoming mail is delivered to INBOX.', 'keep;');
    return { script: headerLines.join('\n'), extensions: extList };
  }

  return {
    script: [headerLines.join('\n'), ...blocks].join('\n\n'),
    extensions: extList,
  };
}

function extractAddressFromHeader(raw?: string): string {
  if (!raw) return '';
  const match = raw.match(/<([^>]+)>/);
  return (match ? match[1] : raw).trim();
}

export function createEmptyFilterRule(id = 'rule-new'): SieveFilterRule {
  return {
    id,
    name: '',
    enabled: true,
    matchMode: 'all',
    conditions: [
      {
        id: `${id}-c1`,
        field: 'from',
        operator: 'contains',
        value: '',
      },
    ],
    actions: [
      {
        id: `${id}-a1`,
        type: 'move_to',
        folder: '',
        createFolderIfMissing: true,
      },
    ],
    stopProcessing: true,
  };
}

export function createFilterSeedFromMessage(seed: SieveMessageSeed): SieveFilterRule {
  const sender = extractAddressFromHeader(seed.from);
  const conditions: SieveCondition[] = [];

  if (seed.listId) {
    conditions.push({
      id: 'seed-c-list',
      field: 'header',
      headerName: 'List-Id',
      operator: 'contains',
      value: seed.listId,
    });
  } else if (sender) {
    conditions.push({
      id: 'seed-c-from',
      field: 'from',
      operator: 'contains',
      value: sender,
    });
  }

  if (conditions.length === 0 && seed.subject) {
    conditions.push({
      id: 'seed-c-subject',
      field: 'subject',
      operator: 'contains',
      value: seed.subject,
    });
  }

  const label = sender || seed.listId || seed.subject || 'New filter';

  return {
    id: 'rule-from-message',
    name: `Messages from ${label}`,
    enabled: true,
    matchMode: 'all',
    conditions:
      conditions.length > 0
        ? conditions
        : [{ id: 'seed-c1', field: 'from', operator: 'contains', value: '' }],
    actions: [
      {
        id: 'seed-a1',
        type: 'move_to',
        folder: 'Archive',
        createFolderIfMissing: true,
      },
    ],
    stopProcessing: true,
  };
}
