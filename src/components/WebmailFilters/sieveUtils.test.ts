import {
  compileSievePreview,
  createFilterSeedFromMessage,
  detectActionConflicts,
  escapeSieveString,
  getAllowedOperatorsForField,
  normalizeConditionField,
  summarizeAction,
  summarizeFilterConditions,
  validateSieveFilterRule,
} from './sieveUtils';
import type { SieveFilterRule, SieveFolderOption, SieveLabelOption } from './sieveTypes';

const FOLDERS: SieveFolderOption[] = [
  { id: 'INBOX', name: 'Inbox' },
  { id: 'Billing', name: 'Billing & Invoices' },
];

const LABELS: SieveLabelOption[] = [
  { id: 'vip', name: 'VIP' },
];

describe('sieveUtils', () => {
  it('escapes quotes, backslashes, and strips NUL bytes to prevent Sieve injection', () => {
    expect(escapeSieveString('hello "world" \\ test\u0000')).toBe('hello \\"world\\" \\\\ test');
  });

  it('returns field-appropriate operators and normalizes operator when switching to size or header', () => {
    expect(getAllowedOperatorsForField('size')).toEqual(['over', 'under']);
    expect(getAllowedOperatorsForField('header')).toContain('exists');
    expect(getAllowedOperatorsForField('from')).not.toContain('exists');

    const normalizedSize = normalizeConditionField(
      { id: 'c1', field: 'from', operator: 'contains', value: 'stripe' },
      'size',
    );
    expect(normalizedSize.field).toBe('size');
    expect(normalizedSize.operator).toBe('over');
    expect(normalizedSize.sizeUnit).toBe('KB');
  });

  it('summarizes conditions and actions in human-readable form', () => {
    const rule: SieveFilterRule = {
      id: 'r1',
      name: 'Stripe receipts',
      enabled: true,
      matchMode: 'all',
      conditions: [
        { id: 'c1', field: 'from', operator: 'contains', value: '@stripe.com' },
        { id: 'c2', field: 'size', operator: 'over', value: '2', sizeUnit: 'MB' },
      ],
      actions: [
        { id: 'a1', type: 'move_to', folder: 'Billing', createFolderIfMissing: true },
        { id: 'a2', type: 'mark_read' },
      ],
      stopProcessing: true,
    };

    expect(summarizeFilterConditions(rule)).toBe(
      'From contains "@stripe.com" AND Size is over 2 MB',
    );
    expect(summarizeAction(rule.actions[0], FOLDERS, LABELS)).toBe(
      'Move to Billing & Invoices',
    );
    expect(summarizeAction(rule.actions[1], FOLDERS, LABELS)).toBe('Mark as read');
  });

  it('detects terminal action conflicts like discard + move_to', () => {
    const warnings = detectActionConflicts([
      { id: 'a1', type: 'discard' },
      { id: 'a2', type: 'move_to', folder: 'Billing' },
    ]);
    expect(warnings.length).toBeGreaterThan(0);
    expect(warnings[0]).toMatch(/Discard/i);
  });

  it('validates invalid header tokens, broken regex patterns, and missing action parameters', () => {
    const brokenRule: SieveFilterRule = {
      id: 'r-bad',
      name: '',
      enabled: true,
      matchMode: 'any',
      conditions: [
        {
          id: 'c1',
          field: 'header',
          headerName: 'Bad Header Name!',
          operator: 'regex',
          value: '[unclosed',
        },
      ],
      actions: [{ id: 'a1', type: 'move_to', folder: '' }],
      stopProcessing: false,
    };

    const result = validateSieveFilterRule(brokenRule);
    expect(result.valid).toBe(false);
    expect(result.errors.name).toBeDefined();
    expect(result.errors['condition.c1.headerName']).toBeDefined();
    expect(result.errors['condition.c1.value']).toBeDefined();
    expect(result.errors['action.a1.folder']).toBeDefined();
  });

  it('compiles a valid, escaped Sieve script with required extensions across pipeline stages', () => {
    const compiled = compileSievePreview({
      forwarding: {
        enabled: true,
        addresses: ['ops@atelier.studio'],
        keepCopy: true,
        runBeforeFilters: true,
      },
      vacation: {
        enabled: true,
        subject: 'Out of office: ${subject}',
        body: 'Back on Monday.',
        responseIntervalDays: 3,
        runBeforeFilters: true,
        scheduleEnabled: true,
        startDate: '2026-12-20',
        endDate: '2026-12-27',
      },
      filters: [
        {
          id: 'r1',
          name: 'Move "Billing"',
          enabled: true,
          matchMode: 'all',
          conditions: [
            { id: 'c1', field: 'from', operator: 'contains', value: '@stripe.com' },
            { id: 'c2', field: 'cc', operator: 'is_not', value: 'ceo@atelier.studio' },
          ],
          actions: [
            { id: 'a1', type: 'move_to', folder: 'Billing', createFolderIfMissing: true },
            { id: 'a2', type: 'mark_read' },
          ],
          stopProcessing: true,
        },
      ],
    });

    expect(compiled.extensions).toEqual(
      expect.arrayContaining(['copy', 'vacation', 'date', 'fileinto', 'mailbox', 'imap4flags']),
    );
    expect(compiled.script).toContain('redirect :copy "ops@atelier.studio";');
    expect(compiled.script).toContain('vacation :days 3');
    expect(compiled.script).toContain('fileinto :create "Billing";');
    expect(compiled.script).toContain('addflag "\\\\Seen";');
    expect(compiled.script).toContain('stop;');
  });

  it('creates a pre-seeded filter rule from a message seed', () => {
    const seeded = createFilterSeedFromMessage({
      from: 'Maya Chen <maya@atelier.studio>',
      subject: 'Invoice #402',
    });
    expect(seeded.name).toContain('maya@atelier.studio');
    expect(seeded.conditions[0]).toMatchObject({
      field: 'from',
      operator: 'contains',
      value: 'maya@atelier.studio',
    });
  });
});
