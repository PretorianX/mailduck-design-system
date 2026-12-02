export type SieveMatchMode = 'all' | 'any' | 'all_messages';

export type SieveConditionField =
  | 'from'
  | 'to'
  | 'cc'
  | 'to_or_cc'
  | 'subject'
  | 'header'
  | 'body'
  | 'size';

export type SieveConditionOperator =
  | 'contains'
  | 'not_contains'
  | 'is'
  | 'is_not'
  | 'starts_with'
  | 'ends_with'
  | 'matches'
  | 'not_matches'
  | 'regex'
  | 'not_regex'
  | 'exists'
  | 'not_exists'
  | 'over'
  | 'under';

export type SieveSizeUnit = 'KB' | 'MB';

export interface SieveCondition {
  id: string;
  field: SieveConditionField;
  operator: SieveConditionOperator;
  value: string;
  /** RFC 5322 header field name when field === 'header' (e.g. 'X-Spam-Flag'). */
  headerName?: string;
  /** Size unit when field === 'size'. Defaults to 'KB'. */
  sizeUnit?: SieveSizeUnit;
  /** Optional case-sensitive matching (`:comparator "i;octet"`). */
  caseSensitive?: boolean;
}

export type SieveActionType =
  | 'move_to'
  | 'copy_to'
  | 'forward_to'
  | 'mark_read'
  | 'star'
  | 'add_label'
  | 'keep'
  | 'discard'
  | 'reject';

export interface SieveAction {
  id: string;
  type: SieveActionType;
  /** Destination mailbox id/path for move_to / copy_to. */
  folder?: string;
  /** Emit `:create` on fileinto so missing folders are created on delivery. */
  createFolderIfMissing?: boolean;
  /** Destination email addresses for forward_to (`redirect`). */
  addresses?: string[];
  /** Label/keyword id or name for add_label. */
  label?: string;
  /** Optional explanation sent when type === 'reject'. */
  rejectMessage?: string;
}

export interface SieveFilterRule {
  id: string;
  name: string;
  enabled: boolean;
  matchMode: SieveMatchMode;
  conditions: SieveCondition[];
  actions: SieveAction[];
  /** Emit `stop;` at the end of this rule so lower-priority filters are skipped. */
  stopProcessing: boolean;
  /** True when the rule uses custom/nested Sieve AST not editable in the visual form. */
  readOnly?: boolean;
  /** Raw Sieve block for readOnly rules (prevents SOGo's blank-modal lockout). */
  sieveSource?: string;
}

export type SieveWeekday = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun';

export interface SieveVacationConfig {
  enabled: boolean;
  subject: string;
  body: string;
  responseIntervalDays: number;
  runBeforeFilters: boolean;
  scheduleEnabled: boolean;
  startDate?: string;
  endDate?: string;
  hoursEnabled?: boolean;
  startTime?: string;
  endTime?: string;
  weekdaysEnabled?: boolean;
  weekdays?: SieveWeekday[];
}

export interface SieveForwardConfig {
  enabled: boolean;
  addresses: string[];
  keepCopy: boolean;
  runBeforeFilters: boolean;
}

export interface SieveFolderOption {
  id: string;
  name: string;
  depth?: number;
}

export interface SieveLabelOption {
  id: string;
  name: string;
}

export type SieveSectionId = 'filters' | 'vacation' | 'forwarding' | 'script';

export interface SieveMessageSeed {
  from?: string;
  to?: string;
  subject?: string;
  listId?: string;
}

export interface SieveValidationResult {
  valid: boolean;
  errors: Record<string, string>;
  warnings: string[];
}

export interface SieveCompiledOutput {
  script: string;
  extensions: string[];
}
