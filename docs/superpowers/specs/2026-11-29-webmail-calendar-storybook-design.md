# Webmail Calendar Storybook (from SOGo REA)

**Date:** 2026-11-29  
**Contract owner:** `mailduck-design-system` (Storybook + component props)  
**Consumers:** `duckwebmail` (feature modules after DS publish)  
**REA source:** Alinto/SOGo6-UI (cloned at `/Users/andreymartynyuk/Personal/SOGo6-UI`), evidence `docs/superpowers/evidence/2026-11-29-sogo6-ui-rea-bundle.json`

## Intent

Define MailDuck Storybook surfaces for **calendar** so duckwebmail can implement Calendar feature-by-feature against a stable UI contract — same pattern as `Layouts/WebmailInbox` for mail. SOGo6-UI is the behavioral reference, not a visual clone: MailDuck Apricot Slate tokens, existing `WebmailLayout` / `NavRail` / modals.

## Why now

duckwebmail is mail-only. Stalwart already mentions calendars in bootstrap; groupware parity needs Calendar UI before protocol wiring. Storybook-first keeps cross-repo order: DS contract → consumer.

## Goals

- Storybook compositions for calendar shell, views, event CRUD, sidebar, search.
- Presentational props only (no RTK / Next / SOGo API in DS).
- Reuse `WebmailLayout`, `NavRail`, `Modal`, `EmptyState`, `LoadingState`, `Button`, `IconButton`, `DropdownMenu`, `ConfirmDialog`.
- Mobile + desktop stories mirroring mail density rules.
- Fixture-driven stories (mock calendars/events) suitable for later MSW in duckwebmail.

## Non-goals

- No CalDAV / JMAP Calendar / Stalwart protocol in the design system.
- No tasks module (SOGo scopes tasks to calendars; out of this spec).
- No sharing ACL UI beyond a stub story if needed for layout.
- No pixel-perfect SOGo/shadcn clone; no Tailwind in DS (styled-components + tokens).
- No changelog edits.

## Anti-goals

- Shipping a calendar grid that cannot be driven by props (hardcoded demo-only state with no controlled API).
- Pulling `react-big-calendar` into DS without a thin MailDuck wrapper and a11y story coverage.

## Constraints

- TDD: test → component → stories → export (`AGENTS.md`).
- Theme tokens only; package `@pretorianx/mailduck-design-system`.
- Keep files agent-sized; one folder per component.
- duckwebmail currently uses DS for theme only; calendar pages will adopt `WebmailLayout` + `NavRail` when consumed.

## Approaches considered

| Approach | Trade-off |
|----------|-----------|
| **A. Composed shells + atomic props (recommended)** — `WebmailCalendar` layout story + leaf components (`CalendarToolbar`, `CalendarSidebar`, `EventForm`, …) | Matches `WebmailInbox` pattern; duckwebmail can adopt leaves first. Slightly more DS surface area. |
| B. Page mocks only in Storybook, no exported leaves | Fast demos; duckwebmail rebuilds everything → duplicate work. |
| C. Vendor `react-big-calendar` skin only | Thin; misses sidebar/forms/search that define the product. |

**Pick for this design:** Approach A.

## SOGo REA — observed product shape

### Module chrome

- Module rail entries: calendar, address-book, tasks, notes (`src/components/sidebar/module-rail.tsx`).
- Route: `/[locale]/calendars` (single page; deep link `?event=`).
- Sidebar swaps to calendar list when path is calendars.

### Views

- Desktop: **week** (default), month, day, agenda (“schedule”).
- Mobile: custom day/week/month stacks; agenda shared.
- Desktop DnD + resize for writable events; click/drag slot → create.

### Sidebar

- Groups: Personals (+ add), Shared, Subscriptions (+ external ICS).
- Per calendar: color visibility checkbox, overflow (edit/delete/link/share/sync for ICS).
- Create event opener (FAB / split button).

### Event surfaces

- Create dialog / global create host; edit form; read-only visualization + RSVP.
- Fields: calendar, title, all-day, start/end, timezone, description, location, visibility, show-as, status, URL, attendees + freebusy, reminders, categories, recurrence.
- Recurrence scope: ONE / THISANDFUTURE / ALL.

### Data (for fixtures only)

Normalize to MailDuck-friendly props (do not expose SOGo `key` vs `id` quirks):

```ts
type CalendarRef = {
  id: string;
  name: string;
  color: string;
  writable: boolean;
  kind: 'personal' | 'shared' | 'subscription';
  hidden?: boolean;
};

type CalendarEventRef = {
  id: string;
  calendarId: string;
  title: string;
  start: string; // ISO
  end: string;
  allDay?: boolean;
  location?: string;
  description?: string;
  recurring?: boolean;
};
```

## Design — Storybook / DS deliverables

### 1. Icons / NavRail items

Extend Icons + document NavRail story with `mail | calendar | contacts` (and optional settings). Active id drives module chrome.

### 2. Leaf components (export)

| Component | Responsibility |
|-----------|----------------|
| `CalendarToolbar` | Prev / Today / Next, title label, view select (day/week/month/agenda) |
| `CalendarSidebar` | Grouped calendar list, visibility toggle, create calendar / create event actions (callbacks) |
| `CalendarEventChip` | Colored event block for grid/list |
| `CalendarAgendaList` | Schedule/list of events for agenda view |
| `EventForm` | Presentational create/edit fields (controlled) |
| `EventDetails` | Read-only visualization + optional RSVP / Edit / Delete actions |
| `RecurrenceScopeDialog` | Scope picker before edit/delete |

### 3. Composed layout

| Story composition | Path title |
|-------------------|------------|
| `Layouts/WebmailCalendar` | Desktop week shell: NavRail + `WebmailLayout` sidebar=`CalendarSidebar` + toolbar + week grid mock |
| Month / Day / Agenda | Same shell, view prop |
| MobileCalendar | Narrow viewport |
| Empty / Loading | EmptyState / LoadingState in main pane |
| EventCreate / EventView / EventEdit | Modal compositions |
| Sidebar states | Hidden calendars, read-only subscription, ICS sync badge stub |

### 4. Interaction contract (props)

Controlled where duckwebmail will own state:

- `view`, `onViewChange`, `anchorDate`, `onNavigate`
- `calendars`, `onToggleCalendar`, `onCreateCalendar`, `onCreateEvent`
- `events`, `onSelectEvent`, `onSelectSlot` (optional for grid)
- Form: `value` / `onChange` / `onSubmit` / `onCancel`

No network inside DS.

### 5. Phased Storybook delivery (parallelizable)

1. **P0 shell** — NavRail calendar item + `WebmailCalendar` week composition with fixtures  
2. **P1 toolbar + agenda + sidebar** — leaves + stories  
3. **P2 event form/details/recurrence dialog**  
4. **P3 mobile views + empty/loading/permission variants**

## Duckwebmail consumption (after DS publish)

Order per `mailduck_portal/docs/cross-repo-changes.md`:

1. Bump `@pretorianx/mailduck-design-system`.
2. Add `/calendar` route + `routes/calendar/` module (mirror `routes/mail/`).
3. Wire `NavRail` in shared shell (mail + calendar + contacts).
4. Protocol client later (CalDAV / JMAP Calendar) behind hooks — UI first with fixtures/MSW.

Feature slices for parallel prep (post-approval):

- F1: App shell NavRail + route stubs  
- F2: Calendar page chrome (toolbar + sidebar) using DS  
- F3: Week/month views (app may wrap a calendar lib; DS chips/toolbar stay)  
- F4: Event create/edit dialogs  
- F5: Protocol + sync (separate; not blocked by Storybook P0–P2)

## Testing

- Jest/RTL for leaves (render, callbacks, a11y roles).
- Storybook stories for compositions; Playwright smoke on `Layouts/WebmailCalendar` after P0.
- No changelog.

## Open calls (builder defaults)

- **Calendar grid engine:** duckwebmail may use `react-big-calendar` or FullCalendar; DS ships chips + toolbar + agenda list, not necessarily the full DnD engine in v1. *(My call: P0–P1 without DnD engine in DS; document slot/event callbacks for app-owned grid.)*
- **Tasks:** excluded until a separate spec.
- **Module id:** `calendar` in NavRail (SOGo uses `calendar`).

## How to review

```bash
cd mailduck_portal/mailduck-design-system
npm run storybook
# after implementation: Layouts/WebmailCalendar
```

## Approval

Approve this design to unlock writing-plans + parallel duckwebmail feature prep (F1–F4) and DS implementation of P0–P2.
