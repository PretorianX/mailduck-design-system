# Theme schemes in the design system

**Date:** 2026-11-29  
**Status:** approved — implementing  
**Repos:** PretorianX/mailduck-design-system (+ consumer duckwebmail)

## Intent

DuckWebmail must fully use `@pretorianx/mailduck-design-system` for UI chrome while **keeping every existing visual scheme**, especially **pure-email**. Schemes become first-class design-system themes so Storybook and webmail share one source of truth.

## Why

- Webmail already ships schemes: `duck`, `duck2`, `paper`, `mono`, `pure-email` (CSS variables + light/dark).
- The DS today only has Apricot Slate `light` / `dark` via `MailDuckThemeProvider`.
- Adopting DS components without schemes would erase pure-email and the others.
- Putting schemes in the package avoids an adapter that drifts from Storybook.

## Goals

- Express all current duckwebmail schemes as DS **scheme + mode** themes.
- `MailDuckThemeProvider` selects `scheme` and `mode` (light/dark); styled-components `theme` updates accordingly.
- Storybook can switch scheme the same way as webmail.
- Duckwebmail deletes (or thin-re-exports) local scheme token ownership once it consumes the package.
- Pure-email light and dark match today’s duckwebmail look (teal accent, clean white/slate surfaces).

## Non-goals

- Redesigning pure-email or Apricot Slate aesthetics in this work.
- Migrating every webmail screen to DS components in the same change set (that’s the next phase after schemes land).
- Supporting arbitrary user-defined schemes at runtime.
- Changing Stalwart / JMAP behavior.

## Anti-goals

- Shipping DS components in webmail that ignore the selected scheme.
- Leaving scheme definitions duplicated long-term in both repos.
- Breaking existing `data-scheme` / `localStorage` scheme ids (`pure-email`, etc.).

## Constraints

- Package: `@pretorianx/mailduck-design-system` (styled-components theme object).
- Duckwebmail today: CSS variables under `[data-scheme='…']` and `[data-theme='dark'][data-scheme='…']`.
- Scheme ids must remain: `duck` | `duck2` | `paper` | `mono` | `pure-email`.
- Default Apricot Slate behavior remains the default scheme (map current DS light/dark to scheme id `duck` or a dedicated `apricot` — **builder call:** prefer keeping default scheme id as `duck` for webmail compatibility, with Apricot tokens as that scheme’s palette unless product wants a rename).
- Public package consumers may only care about light/dark; scheme API must be additive (`scheme` optional, default = current Apricot / duck).

## Approaches considered

| Approach | Trade-off |
|----------|-----------|
| **1. Schemes in the DS** (chosen) | Shared Storybook + webmail; more package work up front |
| 2. Adapter only in webmail | Faster screens; schemes stay app-owned and drift |
| 3. CSS-variable bridge only | Thin; Storybook and typed theme stay disconnected |

**Chosen:** 1 — move schemes (including pure-email) into the design system.

## Design

### Model

- **Mode:** `light` | `dark` (existing).
- **Scheme:** `duck` | `duck2` | `paper` | `mono` | `pure-email`.
- Resolved theme = `createTheme({ scheme, mode })` → styled-components `DefaultTheme`.

### Token mapping

- Port duckwebmail `THEME_SCHEMES` colors into DS token modules (per-scheme color overlays).
- Each scheme supplies at least: `primary`, `primaryLight`/`Dark`, `background`, `surface`, `text`, `border`, `brand`, compose-related tokens if components need them.
- Pure-email values taken from duckwebmail `schemes.ts` light `vars` and `darkVars` (teal `#0d9488` / `#14b8a6`, white/slate surfaces).
- Apricot Slate remains the visual definition of scheme `duck` (current `lightTheme`/`darkTheme`), unless a later rename is approved.

### Provider API

```tsx
<MailDuckThemeProvider defaultMode="light" defaultScheme="pure-email">
  {children}
</MailDuckThemeProvider>

const { mode, scheme, setScheme, setMode, toggleMode } = useThemeMode();
```

- Optional controlled props later (`mode` / `scheme`) — **builder call:** start uncontrolled with defaults + setters; add controlled mode only if webmail needs it in the first consumer PR.
- Also export `getTheme(scheme, mode)` and scheme metadata (`id`, `label`) for settings UI.

### CSS variables (compatibility)

- DS may emit the same CSS custom properties duckwebmail uses today onto `:root` / `[data-scheme]` / `[data-theme]` so residual CSS modules keep working during the component migration.
- Long-term, new UI should read `theme` from styled-components; CSS vars are a bridge, not the forever API.

### Storybook

- Global toolbar: scheme select + existing light/dark.
- Pure-email stories verified for Button / WebmailLayout / MailMessageList at minimum.

### Duckwebmail consumer (follow-on in same initiative, after package publish)

1. Depend on DS version that includes schemes.
2. Wrap app with `MailDuckThemeProvider`; sync `scheme`/`mode` with existing storage keys where possible.
3. Remove duplicated `THEME_SCHEMES` once parity is tested.
4. Then migrate screens to DS components (separate plan tasks).

### Versioning

- Bump design-system minor (e.g. `0.3.0`) — additive theme API.
- Publish to GitHub Packages; duckwebmail locks the new version.

## What’s left to the builder

- Exact file layout under `src/theme` / `src/tokens`.
- Whether compose typography tokens live on `theme` or only as CSS vars.
- Test matrix details beyond: unit tests for `getTheme('pure-email', 'light'|'dark')` color assertions; Storybook smoke.
- Order of porting schemes (pure-email first vs all at once) — prefer **all schemes in one package PR** so webmail can delete local tables in one cut.

## Success

- Storybook can render webmail chrome in pure-email light and dark.
- Duckwebmail can select pure-email (and other schemes) via DS provider with no local palette tables.
- Existing scheme ids and user storage values keep working.
