# Webmail Calendar P0 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ship Storybook `Layouts/WebmailCalendar` (week shell) plus leaf `CalendarToolbar` and `CalendarSidebar` with fixtures — presentational only.

**Architecture:** Mirror `WebmailInbox`: composed layout using `WebmailLayout` + `NavRail` + new calendar leaves. Controlled props; mock fixtures inside the composition for stories.

**Tech Stack:** React, TypeScript, styled-components, Jest/RTL, Storybook 10 (`@storybook/react-vite`, `storybook/test`).

**Spec:** `docs/superpowers/specs/2026-11-29-webmail-calendar-storybook-design.md`

## Global Constraints

- Theme tokens only (no hardcoded colors).
- TDD: test → component → stories → export from `src/components/index.ts`.
- Do not edit `changelog.md`.
- Do not add CalDAV/network clients.
- Do not commit unless the orchestrator asks (leave changes on the feature branch).
- Conventional commit messages if committing later: `feat(calendar): …`

## Review Focus

- Toolbar view buttons must expose accessible names and call `onViewChange` with the exact view id.
- Hidden calendars must not appear in the main week grid event list while remaining in the sidebar.
- Empty state when no visible calendars have events.
- NavRail `calendar` active while on the composition.
- Keyboard: toolbar buttons focusable; sidebar visibility toggles are checkboxes with labels.

---

### Task 1: Calendar icons

**Files:**
- Modify: `src/components/Icons/Icons.tsx`
- Modify: `src/components/Icons/index.ts`
- Modify: `src/components/index.ts` (re-export)

**Interfaces:**
- Produces: `CalendarIcon`, `ContactsIcon` (`IconProps`)

- [ ] **Step 1:** Add failing test that `CalendarIcon` and `ContactsIcon` render an `svg` (extend existing Icons test or add `Icons.calendar.test.tsx`).
- [ ] **Step 2:** Run test — expect FAIL (missing export).
- [ ] **Step 3:** Implement icons via `makeIcon` (simple calendar + address-book/users paths), register in `iconRegistry`.
- [ ] **Step 4:** Run test — PASS.
- [ ] **Step 5:** Export from barrels.

---

### Task 2: `CalendarToolbar`

**Files:**
- Create: `src/components/CalendarToolbar/CalendarToolbar.tsx`
- Create: `src/components/CalendarToolbar/CalendarToolbar.test.tsx`
- Create: `src/components/CalendarToolbar/CalendarToolbar.stories.tsx`
- Create: `src/components/CalendarToolbar/index.ts`

**Interfaces:**
```ts
export type CalendarViewId = 'day' | 'week' | 'month' | 'agenda';
export interface CalendarToolbarProps {
  label: string;
  view: CalendarViewId;
  onViewChange: (view: CalendarViewId) => void;
  onPrev: () => void;
  onNext: () => void;
  onToday: () => void;
}
```

- [ ] **Step 1:** Failing test: renders `label`; clicking Week calls `onViewChange('week')`; Today calls `onToday`.
- [ ] **Step 2:** Run — FAIL.
- [ ] **Step 3:** Implement with `Button`/`IconButton` + tokens; views as toggle group (`aria-pressed`).
- [ ] **Step 4:** Run — PASS.
- [ ] **Step 5:** Stories: Default; export from `index.ts` + package barrel.

---

### Task 3: `CalendarSidebar`

**Files:**
- Create: `src/components/CalendarSidebar/*` (tsx, test, stories, index)

**Interfaces:**
```ts
export interface CalendarSidebarItem {
  id: string;
  name: string;
  color: string;
  kind: 'personal' | 'shared' | 'subscription';
  hidden?: boolean;
  writable?: boolean;
}
export interface CalendarSidebarProps {
  calendars: CalendarSidebarItem[];
  onToggleCalendar: (id: string) => void;
  onCreateEvent?: () => void;
  onCreateCalendar?: () => void;
}
```

- [ ] **Step 1:** Failing test: groups personal vs subscription; checkbox toggle calls `onToggleCalendar`; Create event button fires callback.
- [ ] **Step 2–4:** Implement → pass → stories (`Default`, `WithHidden`).
- [ ] **Step 5:** Barrel export.

---

### Task 4: `WebmailCalendar` composition + stories

**Files:**
- Create: `src/components/WebmailCalendar/WebmailCalendar.tsx`
- Create: `src/components/WebmailCalendar/WebmailCalendar.test.tsx`
- Create: `src/components/WebmailCalendar/WebmailCalendar.stories.tsx`
- Create: `src/components/WebmailCalendar/index.ts`
- Modify: `src/components/index.ts`

**Interfaces:**
```ts
export interface WebmailCalendarProps {
  empty?: boolean;
  initialView?: CalendarViewId;
}
```

Composition: horizontal flex with `NavRail` (mail/calendar/contacts) + `WebmailLayout` whose `sidebar` is `CalendarSidebar`, `header` has search placeholder + profile stub, children = `CalendarToolbar` + week grid mock (CSS grid of hours × days with `EventChip`-like colored blocks from fixtures). Filter events by non-hidden calendars. `empty` → `EmptyState`.

- [ ] **Step 1:** Failing test: renders toolbar + a fixture event title; with `empty` shows empty title.
- [ ] **Step 2–4:** Implement → pass.
- [ ] **Step 5:** Stories: `DesktopWeek`, `Empty`, `Mobile` (viewport like WebmailInbox).
- [ ] **Step 6:** Export; run `npm test -- --testPathPattern='Calendar|WebmailCalendar'`.

---

## Self-review notes

- Spec P0 covered by Tasks 1–4; P1+ deferred.
- DnD engine out of scope (spec call).
