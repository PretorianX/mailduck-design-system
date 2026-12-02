# Webmail Sieve Rules & Filters Storybook (from SOGo6 REA)

**Date:** 2026-12-01  
**Contract owner:** `mailduck-design-system` (Storybook + component props + pure Sieve preview/validation helpers)  
**Consumers:** `duckwebmail` (Stalwart JMAP Sieve RFC 9661 & VacationResponse), `mail-duck-client`  
**REA source:** Alinto/SOGo6-UI (`/Users/andreymartynyuk/Personal/SOGo6-UI`, `src/features/user-settings/mail/{filters,vacation,forward,notifications}`)

---

## 1. Intent & Business Drivers (P3a)

Define MailDuck's complete Storybook UI contract and user flows for **Sieve mail filtering, out-of-office auto-replies (vacation), mail forwarding, and Sieve script inspection** so `duckwebmail` can ship server-side mail automation against Stalwart JMAP (`urn:ietf:params:jmap:sieve` RFC 9661 and `urn:ietf:params:jmap:vacationresponse`) without coupling UI components to network/protocol state.

**Priority drivers:**
1. **Inbox automation parity:** Filtering, auto-reply, and forwarding are table-stakes groupware features alongside Mail (`WebmailInbox`), Calendar (`WebmailCalendar`), and Contacts (`WebmailAddressBook`).
2. **Eliminate SOGo6 UX traps before implementation:** Reverse-engineering SOGo6-UI uncovered 12 concrete bugs and UX defects (including a self-locking `CC`/`Body` read-only bug, a silent-data-loss double-Save bar, raw `\Flagged` IMAP string inputs, and opaque blank modals on complex rules) that we solve at the design-system contract layer.
3. **Contract-first velocity:** Shipping interactive, accessible (`addon-a11y` error-clean), mobile-first (`<= 880px`) leaves and composed shells in `@pretorianx/mailduck-design-system` unblocks parallel JMAP protocol wiring in `duckwebmail`.

---

## 2. Decision & Alternatives Considered (P10, P3d)

**Recommendation:** **Option A — Unified Mail Rules Hub (`WebmailFilters`) + Atomic Controlled Leaves + Pure Sieve Preview/Validator**, exposed in Storybook both as a dedicated top-level **`Sieve Rules/*`** section (flows + domain leaves) and under **`Layouts/WebmailFilters`** for shell parity.

| Option | Summary | Trade-offs & Why Chosen / Rejected |
|--------|---------|------------------------------------|
| **A. Unified Mail Rules Hub + Controlled Leaves + Flat `AND`/`OR`/`ALL` Builder + Live Sieve Preview (Recommended)** | Single cohesive rules workspace (`Filter Rules`, `Auto-Reply`, `Forwarding`, `Sieve Script`) connected by a visual `SievePipelineBar`, with immediate per-action save semantics, scannable rule summary cards, human-readable actions, conflict guardrails, and read-only Sieve source fallback. | **Chosen.** Covers 95%+ of real-world rules with low cognitive load, makes pipeline ordering (`Forwarding → Auto-Reply → Filters → Inbox`) explicit, works cleanly with both Stalwart JMAP Sieve (`SieveScript/set`, `SieveScript/validate`) and SOGo-style structured JSON APIs, and degrades gracefully when custom scripts exist. |
| **B. Separate disconnected Settings cards (1:1 SOGo6-UI clone)** | Four isolated settings pages (`Filters`, `Vacation`, `Forward`, `Notifications`) with a page-level sticky "Unsaved changes" Save bar and minimal `[Switch] [Name]` filter rows. | **Rejected.** Causes double-Save data loss when modals say "Save" locally, hides what rules actually do in the list view, and forces confusing *"Always send before filters"* checkboxes because users cannot see pipeline order. |
| **C. Arbitrary nested Boolean AST tree builder + raw Sieve editor** | Full recursive `AND`/`OR`/`NOT` group tree editor in the modal for every user. | **Rejected for v1 UI builder.** High mobile friction and cognitive complexity for rare nested expressions; flat `all` / `any` / `all_messages` plus a read-only `SieveScriptViewer` (for server-imported custom scripts) delivers far better maintainability (P3f). |

---

## 3. SOGo6-UI Reverse Engineering Summary (REA)

### 3.1 Observed Architecture in `SOGo6-UI`
- **4 separate routes under `/user_settings/mail/*`:**
  1. `filters` (`GET/POST mailboxes/{accountId}/filters`) — ordered array of `{ name, enabled, rules: { op: 'and'|'or', rules: [...] }, actions: [{ method, arguments }] }`.
  2. `vacation` (`GET/POST mailboxes/{accountId}/vacation`) — RFC 5230 auto-reply with custom subject (`${subject}`), body, `:days` interval, `alwaysSend` (before filters), and schedule constraints (date range, hours window, weekdays).
  3. `forward` (`GET/POST mailboxes/{accountId}/forward`) — Sieve `redirect` up to 10 tag-chip addresses, `keepCopy` (`:copy`), `alwaysSend` (before filters).
  4. `notifications` (`GET/POST mailboxes/{accountId}/notify`) — RFC 5435 `notify` to external emails.
- **Fields & Operators in SOGo6:**
  - Fields: `from`, `to`, `cc`, `to or cc`, `subject`, `header` (`custom_header`), `body`, `size`.
  - Operators: `is`, `notis`, `contains`, `notcontains`, `matches`, `notmatches`, `regex`, `notregex`, `exists` / `notexists` (`header` only), `over` / `under` (`size` only). (`starts_with` and `ends_with` exist in i18n JSON but were never wired).
- **Actions in SOGo6:** `move` (`fileinto`, `keep_copy: false`), `copy` (`fileinto`, `keep_copy: true`), `forward` (`redirect`), `flag` (`addflag`), `keep`, `discard`, `reject`, `stop`.

### 3.2 Concrete SOGo6 Defects Fixed in MailDuck's Design
1. **Self-locking `CC` / `To or CC` / `Body` bug:** SOGo6 lets users create filters with `cc`, `to or cc`, and `body`, then marks them `ADVANCED_FILTER_FIELDS` on reload — locking the filter `readOnly: true` and wiping `rules: []`. **MailDuck fix:** All 8 condition fields are first-class editable fields; `readOnly` is strictly for external/nested Sieve scripts.
2. **Double-"Save" trap & silent data loss:** SOGo6's modal "Save" only mutates local form state and requires a second click on a sticky bottom Save bar with no route-leave guard. **MailDuck fix:** Modal **"Save filter"** / **"Create filter"**, row `Switch` toggles, priority reordering, and `ConfirmDialog` deletion commit immediately via callbacks (optimistic/direct persistence).
3. **Zero summary in filter rows:** SOGo6 rows only show `[Grip] [Switch] [Inline Name Input]`. **MailDuck fix:** `SieveFilterRow` renders scannable cards with priority `#N`, active `Switch`, title, status badges, and an `If … → Then …` summary of conditions and actions.
4. **Raw IMAP flag text input (`\Flagged`):** SOGo6 asks users to type raw RFC 3501 flags. **MailDuck fix:** Human-friendly action types: `Mark as read` (`\Seen`), `Star message` (`\Flagged`), and `Apply label` (user label selector).
5. **Broken size units & unvalidated values:** SOGo6 labels size `"Size (Kb)"` with placeholder `"5M"` and no numeric validation. **MailDuck fix:** Dedicated numeric input + `KB` / `MB` unit selector.
6. **`Stop processing` buried as an action row + silent action conflicts:** Users in SOGo6 can place `stop` before other actions or combine `discard` + `move` + `reject`. **MailDuck fix:** Dedicated `stopProcessing` toggle on the filter + live `<Alert variant="warning">` conflict detection when terminal actions (`discard` / `reject`) are combined with delivery actions.
7. **Opaque `advancedStructure` blank modal:** SOGo6 wipes `rules: []` on read-only filters so users cannot see what the filter does. **MailDuck fix:** `ReadOnlyBanner` + formatted `SieveScriptViewer` showing the rule's Sieve source.
8. **No "Filter messages like this…" from mail reader:** **MailDuck fix:** Optional `onCreateFilter` action in `MessageActionsSheet` + `createFilterSeedFromMessage()` helper + dedicated end-to-end Storybook flow from `WebmailInbox`.
9. **Fragmented execution mental model across 4 pages:** **MailDuck fix:** `SievePipelineBar` at the top of `WebmailFilters` visualizes `1. Forwarding → 2. Auto-Reply → 3. Filter Rules (1..N) → 4. Inbox` with live active counts and click-to-navigate stages.
10. **Single-email limit on filter `forward` action:** **MailDuck fix:** Multi-email chip list (up to 10 recipients) shared conceptually with Forwarding.
11. **Unwired `starts_with` / `ends_with` & missing `caseSensitive` toggle + regex check:** **MailDuck fix:** Wired `starts_with` / `ends_with` (compiled to `:matches "prefix*"` / `"*suffix"`), per-condition `caseSensitive` option (`:comparator "i;octet"`), and live `new RegExp()` syntax validation.
12. **Silent loss of local mail when Forwarding unchecks "Keep a copy":** **MailDuck fix:** Explicit `<Alert variant="warning">` callout when `enabled && !keepCopy`.

---

## 4. Architecture-Significant Requirements, Security & NFRs (P3b, P3e, P3f)

*(Note: P3c & P7 LLM-specific NFRs are N/A — Sieve evaluation is deterministic RFC 5228 server-side execution with zero LLM runtime involvement.)*

### 4.1 Functional & Non-Functional Requirements (P3b)
- **Protocol neutrality in DS:** Components accept normalized TypeScript props (`SieveFilterRule`, `SieveVacationConfig`, `SieveForwardConfig`). `duckwebmail` maps them to Stalwart JMAP (`SieveScript/set`, `SieveScript/validate`, `VacationResponse/set`) or REST endpoints.
- **Accessibility (`addon-a11y: error`):** Every story must pass axe-core WCAG AA checks in light and dark modes across schemes (`duck`, `duck2`, `paper`, `mono`, `pure-email`). Reordering provides keyboard-accessible `Move up` / `Move down` `IconButton`s alongside HTML5 drag-and-drop; toggles use `role="switch"` with `aria-checked`.
- **Mobile-first density (`<= 880px`):** No horizontal overflow at `390×844`; rule rows stack condition/action summaries cleanly; section navigation collapses into a mobile drawer/pills + `ModuleBottomNav`.
- **Unified Webmail Left-Panel Chrome across all 4 modules (`Mail · Calendar · Contacts · Filters`):**
  1. Every composed webmail shell (`WebmailInbox`, `WebmailLayout` stories, `WebmailCalendar`, `WebmailAddressBook`, and `WebmailFilters`) renders the identical 56px thin left `NavRail` on desktop (with Duck brand mark at top + `Mail`, `Calendar`, `Contacts`, `Filters`) and `ModuleBottomNav` on mobile (`showNavRail` defaults to `true`, toggleable to `false` when mounted inside an app-level `ModuleShell`).
  2. Every 260px inner sidebar follows the identical two-zone anatomy: scrollable navigation list at the top (`padding: md`) and a pinned `SidebarFooter` (`border-top`, `padding: md`) at the bottom holding the full-width primary creation CTA (`Compose` / `+ Create event` / `+ Create contact` / `+ New filter rule`).
  3. Users reach Filters from Mail via two clear paths: clicking **`Filters`** in the thin left `NavRail` (or mobile `ModuleBottomNav`), or opening `⋯` (`MessageActionsSheet`) on any email and selecting **"Filter messages like this…"**.
- **Zero external UI runtime dependencies:** Pure React 18 + `styled-components` + MailDuck tokens (`AGENTS.md`).

### 4.2 Security Risks & Mitigations (P3e)
1. **Sieve Script Injection:** User-supplied strings (subject/sender patterns, folder names, reject messages, vacation body) compiled into Sieve scripts could break out of quoted strings and inject arbitrary commands (`redirect "attacker@evil.tld";`).
   - *Mitigation:* `escapeSieveString()` in `sieveUtils.ts` escapes all backslashes (`\\`), double quotes (`\"`), and strips NUL/control bytes; custom header names are strictly validated against RFC 5322 `ftext` token syntax (`/^[!#$%&'*+\-.^_`|~0-9A-Za-z]+$/`); server-side consumer MUST also call JMAP `SieveScript/validate` before activation.
2. **Auto-Responder & Forwarding Mail Loops / Amplification:** Vacation auto-replies or open redirects can trigger infinite loops or spam backscatter.
   - *Mitigation:* `SieveVacationForm` enforces `responseIntervalDays >= 1` (RFC 5230 `:days`), caps forwarding recipients at `MAX_FORWARD_ADDRESSES = 10`, validates email format, and warns clearly when local copy retention is disabled.
3. **Catastrophic Backtracking (ReDoS) in `regex` Conditions:**
   - *Mitigation:* Client-side `new RegExp()` syntax validation + pattern length cap (`<= 256` chars) in UI; Stalwart enforces server-side Sieve regex execution limits (`sieve.limits`).

### 4.3 Value & Cost Profile (P3f)
- **Development effort:** 7 modular DS components + pure compiler/validator utilities, reusable across `duckwebmail` and `mail-duck-client`.
- **Maintainability cost:** Low — zero third-party DnD/form library lock-in, full Jest + RTL coverage, deterministic pure helpers for Sieve codegen and validation.

---

## 5. User Flows & Storybook Deliverables

### 5.1 End-to-End User Flows
1. **Flow 1 — Mail Delivery Pipeline Overview:** User opens Filters/Rules, sees active pipeline stages (`Forwarding → Auto-Reply → Filter Rules → Inbox`), searches rules, toggles a rule's `Switch` immediately, and clicks pipeline stages to switch sections.
2. **Flow 2 — Empty State → First Filter Creation:** New mailbox shows `EmptyState` with `"+ Create your first filter"` CTA → opens `SieveFilterFormModal` → user defines condition & folder move → clicks **"Create filter"** → rule appears immediately at `#1`.
3. **Flow 3 — Multi-Condition & Multi-Action Rule Authoring:** User creates a rule with `Match all (AND)`, `Header` (`X-Spam-Flag` `is` `YES` or `List-Id` `contains`), `Size` (`over` `2 MB`), `Move to folder` (`+ Create folder if missing`), `Mark as read`, `Stop processing`, and inspects the live Sieve preview.
4. **Flow 4 — "Filter Messages Like This…" from Mail Reader:** Inside `WebmailInbox`, user opens `MessageActionsSheet` on an email → clicks **"Filter messages like this…"** → `SieveFilterFormModal` opens pre-populated with `From` and `Subject` from that message.
5. **Flow 5 — Guardrails, Conflict Detection & Validation:** Combining terminal actions (`Discard silently` + `Move to folder`) triggers a non-blocking `<Alert variant="warning">` explaining why delivery actions will be ignored or conflict; invalid regex or invalid RFC 5322 header name blocks submission with inline field errors.
6. **Flow 6 — Priority Reordering & Duplicate/Delete:** User reorders rules via `Move up` / `Move down` buttons or drag-and-drop (changing execution priority `#1..#N`), duplicates an existing rule as a template, or deletes via `ConfirmDialog`.
7. **Flow 7 — Read-Only Custom / Imported Sieve Rule:** Opening a rule flagged `readOnly: true` displays `ReadOnlyBanner` and `SieveScriptViewer` with the exact Sieve block instead of blanking out fields.
8. **Flow 8 — Out-of-Office (Vacation) Schedule:** User enables auto-reply, sets subject & message, `:days` interval, date window, weekday pills (`Mon`–`Fri`), and active hours.
9. **Flow 9 — Forwarding & No-Copy Safety Warning:** User adds multiple forwarding recipients as removable chips and toggles `Keep a copy in Inbox` off, surfacing the data-loss warning alert.
10. **Flow 10 — Mobile (`390×844`) Responsive Experience:** Mobile topbar with section drawer trigger + search, stacked rule summary cards, touch-sized controls, and `ModuleBottomNav`.

### 5.2 Exported Components & Storybook Hierarchy

| Component | Path | Storybook Title | Responsibility |
|-----------|------|-----------------|----------------|
| `Switch` | `src/components/Switch/` | `Components/Switch` | Accessible `role="switch"` sliding toggle primitive (`sm` / `md`) |
| `GripVerticalIcon` | `src/components/Icons/` | `Components/Icons` | 6-dot drag handle icon in `iconRegistry` |
| `MessageActionsSheet` | `src/components/MessageActionsSheet/` | `Components/MessageActionsSheet` | Extended with optional `onCreateFilter` (*"Filter messages like this…"*) |
| `SievePipelineBar` | `src/components/SievePipelineBar/` | `Sieve Rules/SievePipelineBar` | Interactive visual execution pipeline (`Forwarding → Auto-Reply → Filters → Inbox`) |
| `SieveFilterRow` | `src/components/SieveFilterRow/` | `Sieve Rules/SieveFilterRow` | Priority badge, drag/arrow reorder, `Switch`, `If → Then` summary, Edit/Duplicate/Delete |
| `SieveFilterForm` + `SieveFilterFormModal` | `src/components/SieveFilterForm/` | `Sieve Rules/SieveFilterForm` | Controlled condition/action rule editor, conflict alert, live Sieve preview, modal host |
| `SieveVacationForm` | `src/components/SieveVacationForm/` | `Sieve Rules/SieveVacationForm` | Controlled RFC 5230 auto-reply form with date/time/weekday schedule constraints |
| `SieveForwardForm` | `src/components/SieveForwardForm/` | `Sieve Rules/SieveForwardForm` | Controlled multi-recipient chip forwarding form with keep-copy guardrail |
| `SieveScriptViewer` | `src/components/SieveScriptViewer/` | `Sieve Rules/SieveScriptViewer` | Line-numbered Sieve script viewer with `require` badges, validation banner, and copy callback |
| `WebmailFilters` | `src/components/WebmailFilters/` | `Layouts/WebmailFilters` & `Sieve Rules/Flows` | Composed desktop + mobile webmail rules hub (`NavRail` + `WebmailLayout` + modals) |

---

## 6. Action Items & Next Steps (B4)

| # | Action Item | Owner | Target / Next Step |
|---|-------------|-------|--------------------|
| 1 | Ship TDD-tested `Switch`, `Sieve*` leaves, `sieveUtils` compiler/validator, `WebmailFilters` shell, and interactive `Sieve Rules/Flows` in `mailduck-design-system` | Design System (`mailduck-design-system`) | Verify via Jest, ESLint, `tsc` build, and live Playwright browser walkthrough on `:6006` (light/dark + a11y + mobile) |
| 2 | Bump `@pretorianx/mailduck-design-system` to `0.4.0` (minor additive release) and pack tarball for `duckwebmail` | Design System / Release | Run `npm run build && npm pack` after review |
| 3 | Implement `src/jmap/sieve.ts` & `src/jmap/vacation.ts` in `duckwebmail` against Stalwart (`SieveScript/get`, `SieveScript/set`, `SieveScript/validate`, `VacationResponse/get`, `VacationResponse/set`) | Webmail Team (`duckwebmail`) | Mount `<WebmailFilters showNavRail={false} />` at `/filters` (or `/settings/filters`) inside `ModuleShell` and wire `onCreateFilter` in `MailPage` |
| 4 | Enable `urn:ietf:params:jmap:sieve` & `vacationresponse` permissions in `duckwebmail/stalwart/etc/config.toml` | Infra / Backend (`duckwebmail`) | Verify end-to-end LMTP delivery filtering with Stalwart integration test |
