import type {
  SieveFilterRule,
  SieveFolderOption,
  SieveForwardConfig,
  SieveLabelOption,
  SieveVacationConfig,
} from './sieveTypes';

export const FIXTURE_SIEVE_FOLDERS: SieveFolderOption[] = [
  { id: 'INBOX', name: 'Inbox', depth: 0 },
  { id: 'Archive', name: 'Archive', depth: 0 },
  { id: 'Billing', name: 'Billing & Invoices', depth: 0 },
  { id: 'Billing/2026', name: '2026 Receipts', depth: 1 },
  { id: 'Newsletters', name: 'Newsletters', depth: 0 },
  { id: 'Engineering', name: 'Engineering Alerts', depth: 0 },
  { id: 'Quarantine', name: 'Spam Quarantine', depth: 0 },
];

export const FIXTURE_SIEVE_LABELS: SieveLabelOption[] = [
  { id: '$VIP', name: 'VIP' },
  { id: '$Finance', name: 'Finance' },
  { id: '$Automated', name: 'Automated' },
  { id: '$Urgent', name: 'Urgent' },
];

export const FIXTURE_SIEVE_FILTERS: SieveFilterRule[] = [
  {
    id: 'rule-vip',
    name: 'VIP leadership & client escalations',
    enabled: true,
    matchMode: 'any',
    conditions: [
      {
        id: 'c-vip-1',
        field: 'from',
        operator: 'contains',
        value: '@atelier.studio',
      },
      {
        id: 'c-vip-2',
        field: 'to_or_cc',
        operator: 'is',
        value: 'escalations@maild.uk',
      },
    ],
    actions: [
      { id: 'a-vip-1', type: 'star' },
      { id: 'a-vip-2', type: 'add_label', label: '$VIP' },
      { id: 'a-vip-3', type: 'keep' },
    ],
    stopProcessing: true,
  },
  {
    id: 'rule-billing',
    name: 'Stripe & cloud provider invoices',
    enabled: true,
    matchMode: 'all',
    conditions: [
      {
        id: 'c-bil-1',
        field: 'from',
        operator: 'contains',
        value: 'stripe.com',
      },
      {
        id: 'c-bil-2',
        field: 'subject',
        operator: 'starts_with',
        value: 'Invoice',
      },
    ],
    actions: [
      {
        id: 'a-bil-1',
        type: 'move_to',
        folder: 'Billing',
        createFolderIfMissing: true,
      },
      { id: 'a-bil-2', type: 'add_label', label: '$Finance' },
      { id: 'a-bil-3', type: 'forward_to', addresses: ['accounting@atelier.studio'] },
    ],
    stopProcessing: true,
  },
  {
    id: 'rule-spam-header',
    name: 'Upstream spam score quarantine',
    enabled: true,
    matchMode: 'all',
    conditions: [
      {
        id: 'c-spam-1',
        field: 'header',
        headerName: 'X-Spam-Flag',
        operator: 'is',
        value: 'YES',
      },
    ],
    actions: [
      {
        id: 'a-spam-1',
        type: 'move_to',
        folder: 'Quarantine',
        createFolderIfMissing: true,
      },
      { id: 'a-spam-2', type: 'mark_read' },
    ],
    stopProcessing: true,
  },
  {
    id: 'rule-newsletters',
    name: 'Digest & mailing list cleanup',
    enabled: false,
    matchMode: 'all',
    conditions: [
      {
        id: 'c-news-1',
        field: 'header',
        headerName: 'List-Unsubscribe',
        operator: 'exists',
        value: '',
      },
      {
        id: 'c-news-2',
        field: 'size',
        operator: 'over',
        value: '250',
        sizeUnit: 'KB',
      },
    ],
    actions: [
      {
        id: 'a-news-1',
        type: 'move_to',
        folder: 'Newsletters',
        createFolderIfMissing: true,
      },
      { id: 'a-news-2', type: 'mark_read' },
    ],
    stopProcessing: false,
  },
  {
    id: 'rule-custom-sieve',
    name: 'DMARC forensic subaddress router',
    enabled: true,
    matchMode: 'all',
    conditions: [],
    actions: [],
    stopProcessing: true,
    readOnly: true,
    sieveSource: `if allof (
  envelope :detail :is "to" "dmarc",
  anyof (
    header :contains "Content-Type" "application/tlsrpt+gzip",
    header :contains "Content-Type" "application/zip"
  )
) {
  fileinto :create "Engineering";
  addflag "\\\\Seen";
  stop;
}`,
  },
];

export const FIXTURE_VACATION_CONFIG: SieveVacationConfig = {
  enabled: false,
  subject: 'Out of office: ${subject}',
  body: 'Thanks for your email. I am away from my desk with limited access to mail and will reply when I return.',
  responseIntervalDays: 3,
  runBeforeFilters: false,
  scheduleEnabled: true,
  startDate: '2026-12-21',
  endDate: '2026-12-28',
  hoursEnabled: false,
  startTime: '18:00',
  endTime: '09:00',
  weekdaysEnabled: true,
  weekdays: ['mon', 'tue', 'wed', 'thu', 'fri'],
};

export const FIXTURE_FORWARD_CONFIG: SieveForwardConfig = {
  enabled: true,
  addresses: ['archive@atelier.studio'],
  keepCopy: true,
  runBeforeFilters: true,
};
