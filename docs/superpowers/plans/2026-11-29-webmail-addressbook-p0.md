# Webmail Address Book P0 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ship Storybook `Layouts/WebmailAddressBook` (desktop master/detail) plus `AddressBookSidebar`, `ContactListItem`, and placeholder detail.

**Architecture:** Same shell pattern as `WebmailInbox` / calendar P0: `NavRail` + `WebmailLayout` + leaves. Presentational props; fixtures in composition.

**Tech Stack:** React, TypeScript, styled-components, Jest/RTL, Storybook 10.

**Spec:** `docs/superpowers/specs/2026-11-29-webmail-addressbook-storybook-design.md`

## Global Constraints

- Theme tokens only; TDD; no changelog; no CardDAV client.
- Reuse `Avatar`, `EmptyState`, `WebmailSearchBar` where possible.
- Do not commit unless orchestrator asks.
- If `CalendarIcon`/`ContactsIcon` already exist from calendar P0, reuse them (do not duplicate).

## Review Focus

- Selecting a contact updates the detail pane title/name.
- All Contacts book shows source book secondary text on rows.
- Read-only / empty book shows `EmptyState` (or placeholder) without crashing.
- Search input is labelled; clearing search restores full fixture list in composition.
- NavRail `contacts` is active.

---

### Task 1: Ensure contacts icon

**Files:** Icons barrels (shared with calendar plan Task 1)

- [ ] **Step 1:** If `ContactsIcon` missing, add it (same as calendar plan Task 1). If present, skip.

---

### Task 2: `ContactListItem`

**Files:**
- Create: `src/components/ContactListItem/*`

**Interfaces:**
```ts
export interface ContactListItemProps {
  id: string;
  displayName: string;
  secondary?: string;
  photoUrl?: string;
  selected?: boolean;
  isGroup?: boolean;
  onSelect?: (id: string) => void;
}
```

- [ ] **Step 1:** Test: renders name; click calls `onSelect(id)`; `selected` sets `aria-selected`.
- [ ] **Step 2–4:** Implement with `Avatar` → pass → stories.
- [ ] **Step 5:** Export.

---

### Task 3: `AddressBookSidebar`

**Files:**
- Create: `src/components/AddressBookSidebar/*`

**Interfaces:**
```ts
export interface AddressBookSidebarItem {
  id: string;
  name: string;
  kind: 'personal' | 'shared' | 'subscription' | 'global';
  isDefault?: boolean;
}
export interface AddressBookSidebarProps {
  books: AddressBookSidebarItem[];
  activeBookId: string;
  onSelectBook: (id: string) => void;
  onCreateContact?: () => void;
  onCreateBook?: () => void;
  includeAllContacts?: boolean; // default true → synthetic id "all"
}
```

- [ ] **Step 1:** Test: lists books; All Contacts row when `includeAllContacts`; select fires callback; Create contact fires.
- [ ] **Step 2–4:** Implement → pass → stories.
- [ ] **Step 5:** Export.

---

### Task 4: `WebmailAddressBook` composition

**Files:**
- Create: `src/components/WebmailAddressBook/*`
- Modify: `src/components/index.ts`

**Interfaces:**
```ts
export interface WebmailAddressBookProps {
  empty?: boolean;
  initialBookId?: string;
}
```

Layout: `NavRail` + `WebmailLayout` with `AddressBookSidebar`, header `WebmailSearchBar`, children = list of `ContactListItem` (~40%) + detail panel (~60%) showing selected contact name/emails or `EmptyState` / “Select a contact”. Filter list by search string (client-side on fixtures). `empty` → empty book state.

- [ ] **Step 1:** Test: renders a fixture contact; click selects and detail shows name; `empty` shows empty title.
- [ ] **Step 2–4:** Implement → pass.
- [ ] **Step 5:** Stories: `Desktop`, `Empty`, `Mobile`.
- [ ] **Step 6:** Export; `npm test -- --testPathPattern='AddressBook|ContactList|WebmailAddressBook'`.

---

## Self-review

- Spec P0 only; forms/distribution lists deferred to later plans.
