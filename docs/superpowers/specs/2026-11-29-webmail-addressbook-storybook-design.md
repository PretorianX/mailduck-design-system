# Webmail Address Book Storybook (from SOGo REA)

**Date:** 2026-11-29  
**Contract owner:** `mailduck-design-system` (Storybook + component props)  
**Consumers:** `duckwebmail`  
**REA source:** Alinto/SOGo6-UI `src/features/address_books` (+ routes under `address_books/`), evidence bundle alongside calendar spec.

## Intent

Define MailDuck Storybook surfaces for **address book / contacts** so duckwebmail can ship Contacts as a first-class module with the same contract-first flow as mail (`WebmailInbox`) and calendar.

## Why now

Contacts unblock compose autocomplete and groupware parity. SOGo’s master/detail + multi-book sidebar is the clearest open reference. DS owns presentational API; duckwebmail owns CardDAV/JMAP Contacts later.

## Goals

- Storybook compositions: module shell, book sidebar, contact list, detail pane, forms, empty/search/read-only states.
- Presentational, fixture-driven props (no RTK / Next / SOGo API).
- Reuse `WebmailLayout`, `NavRail`, `Modal`, `EmptyState`, `LoadingState`, `Avatar`, `Badge`, `ConfirmDialog`, `DropdownMenu`, `Input`, `Search`-style patterns from `WebmailSearchBar`.
- Support **individuals**, **organizations**, and **distribution lists** in the UI model (lists can be v1 stub if form is deferred).
- Mobile: list → fullscreen detail with back (SOGo pattern).

## Non-goals

- No CardDAV / JMAP Contacts protocol in DS.
- No mail compose integration stories beyond optional “Write message” callback stub.
- No global address book sync / LDAP admin.
- No changelog edits.
- No visual clone of SOGo/shadcn.

## Anti-goals

- A contacts UI that only works as an uncontrollable Storybook demo.
- Duplicating mail message-row density rules onto contact rows without a dedicated contact list API.

## Constraints

- TDD + tokens + modular folders (`components-guide.md`).
- Cross-repo: DS first, then duckwebmail bump (`docs/cross-repo-changes.md`).
- duckwebmail has no contacts routes today; extension points are `App.tsx` + `routes/contacts/` + shared NavRail shell.

## Approaches considered

| Approach | Trade-off |
|----------|-----------|
| **A. Shell + leaves matching SOGo master/detail (recommended)** | Clear Storybook path; duckwebmail mirrors layout. More components. |
| B. Single “Contacts page” mock only | Fast; poor reuse for forms/sidebar. |
| C. Contacts as mail sidebar panel only (SOGo fast-access) | Incomplete; misses full module. |

**Pick:** Approach A. Mail autocomplete can consume contact fixtures later without blocking the module.

## SOGo REA — observed product shape

### Routes

- `/address_books` → redirect to default book.
- `/address_books/[book_id]` — list master.
- `/address_books/[book_id]/[contact_id]` — detail (parallel `@visualization` slot).
- `/address_books/all` — virtual All Contacts.
- `?kind=group` — distribution list detail.

### Shell

- Module rail id `address-book` → `/address_books`.
- Header `ContactsSearch` (debounce, min length 2).
- Global `ContactFormHost` / `DistributionListFormHost`.

### Sidebar groups

Personals (+ add book, All Contacts), Shared, Subscriptions (read-only), Globals (nav only).  
Overflow: edit, delete (non-default), CardDAV link, share, import/export.

### List

- Sections: distribution lists vs contacts.
- Sort: display_name, last_name, first_name, organization, created_at, updated_at.
- Pagination; multi-select → bulk delete / create list (≥2).
- Empty / search empty states; read-only banner.

### Detail

- Contact: header (name, org, title, photo) → emails → phones → addresses → URLs → note.
- Actions: Write message, Export, Edit, Delete (permission-gated).
- Distribution list: members + list actions.

### Form fields (contact)

Book picker (create), kind individual|org, structured name, org/dept/job, emails/phones (typed + preferred), addresses, URLs, IMPP, birthday/anniversary, categories, photo, note.

### Fixtures (MailDuck props)

```ts
type AddressBookRef = {
  id: string;
  name: string;
  kind: 'personal' | 'shared' | 'subscription' | 'global';
  isDefault?: boolean;
  writable: boolean;
};

type ContactRef = {
  id: string;
  bookId: string;
  kind: 'individual' | 'org' | 'group';
  displayName: string;
  organization?: string;
  emails?: Array<{ value: string; type?: string; preferred?: boolean }>;
  phones?: Array<{ value: string; type?: string; preferred?: boolean }>;
  photoUrl?: string;
  memberCount?: number; // groups
};
```

## Design — Storybook / DS deliverables

### Leaf components

| Component | Responsibility |
|-----------|----------------|
| `AddressBookSidebar` | Grouped books, All Contacts row, create book / create contact callbacks |
| `ContactList` | Sections, selection, sort controls, pagination footer, empty/loading |
| `ContactListItem` | Avatar, name, secondary line, optional source book, checkbox, group icon |
| `ContactDetails` | Read-only sections + action slot |
| `ContactForm` | Controlled create/edit |
| `DistributionListForm` | Name + member checklist (can land in P2) |
| `ContactsSearchField` | Thin wrapper or story using `WebmailSearchBar` / `Input` patterns |
| `ReadOnlyBanner` | Non-writable book notice |

### Composed layout

| Story | Title |
|-------|--------|
| `Layouts/WebmailAddressBook` | Desktop: NavRail + sidebar + list + detail |
| MobileAddressBook | List-only / detail overlay |
| EmptyBook / SearchEmpty / Loading | States |
| ContactCreate / ContactEdit | Modal form |
| AllContacts | Aggregated list with source labels, no multi-select |
| ReadOnlyBook | Banner + muted actions |
| SidebarStates | Personal / shared / subscription |

### Interaction contract

- `books`, `activeBookId`, `onSelectBook`, `onCreateBook`
- `contacts`, `selectedId`, `onSelectContact`, `search`, `onSearchChange`, `sort`, `onSortChange`
- `selectionIds`, `onToggleSelect` (optional bulk)
- Forms: controlled `value` / `onSubmit` / `onCancel`
- `onComposeToContact?(emails)`, `onDeleteContact?`

### Phased delivery

1. **P0** — `WebmailAddressBook` shell + sidebar + list item + placeholder detail  
2. **P1** — `ContactDetails` + search/empty/read-only  
3. **P2** — `ContactForm` + delete confirm  
4. **P3** — Distribution lists + bulk selection + import/export dialog shells (optional)

## Duckwebmail consumption

1. Publish DS with address-book exports.  
2. Routes: `/contacts` (prefer friendly path; map SOGo `address_books` mentally).  
3. Module: `routes/contacts/{components,hooks,types}`.  
4. Shared NavRail: `mail | calendar | contacts`.  
5. Later: protocol + wire into compose autocomplete.

Parallel feature prep (post-approval):

- C1: Route + NavRail stub  
- C2: Book sidebar + list page with fixtures  
- C3: Detail pane  
- C4: Create/edit form  
- C5: Protocol / import (separate)

## Testing

Jest/RTL for leaves; Storybook compositions; Playwright smoke on `Layouts/WebmailAddressBook` after P0.

## Open calls (builder defaults)

- **Route path in app:** `/contacts` (not `/address_books`). *(My call.)*
- **Distribution lists:** P3 in DS; duckwebmail can ship individuals-only first.
- **Import/export dialogs:** story shells only until protocol exists.

## How to review

```bash
cd mailduck_portal/mailduck-design-system
npm run storybook
# after implementation: Layouts/WebmailAddressBook
```

## Approval

Approve this design (with the calendar sister spec) to unlock writing-plans and parallel duckwebmail prep C1–C4 alongside calendar F1–F4.
