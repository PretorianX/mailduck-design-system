# Theme Schemes Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans. Steps use checkbox (`- [ ]`) syntax.

**Goal:** Add duckwebmail theme schemes (including pure-email) to `@pretorianx/mailduck-design-system` and switch duckwebmail onto them.

**Architecture:** `getTheme(scheme, mode)` builds styled-components themes; `MailDuckThemeProvider` exposes scheme+mode; CSS var bridge keeps duckwebmail modules working; publish `0.3.0` and consume in duckwebmail.

**Tech Stack:** TypeScript, styled-components, Jest, Storybook, GitHub Packages

**Spec:** `docs/superpowers/specs/2026-11-29-theme-schemes-design.md`

## Global Constraints

- Scheme ids: `duck` | `duck2` | `paper` | `mono` | `pure-email`
- Pure-email colors from duckwebmail `schemes.ts`
- Default scheme `duck` = current Apricot Slate light/dark
- Additive API; bump minor to `0.3.0`

## Review Focus

- Unknown scheme id → fall back to duck (or throw) — pin in unit test
- pure-email dark primary `#14b8a6` — pin in unit test
- Provider without scheme prop still yields Apricot/duck light — pin in test
- CSS vars for pure-email accent match `#0d9488` — pin in test
- Duckwebmail storage keys still accept `pure-email` — pin via existing ThemeContext tests

---

### Task 1: getTheme + scheme tokens

**Files:**
- Create: `src/theme/schemes.ts`
- Create: `src/theme/getTheme.ts`
- Modify: `src/theme/theme.test.ts`
- Modify: `src/theme/index.ts`

- [ ] Tests for pure-email light/dark and duck default
- [ ] Implement schemes + getTheme
- [ ] Commit

### Task 2: MailDuckThemeProvider scheme API + CSS bridge

**Files:**
- Modify: `src/theme/ThemeProvider.tsx`
- Create: `src/theme/SchemeStyle.tsx` (or applyCssVars helper)
- Modify: Storybook preview toolbar

- [ ] Provider tests for setScheme
- [ ] Implement provider + CSS var injection
- [ ] Commit

### Task 3: Publish 0.3.0 and wire duckwebmail

**Files:**
- Modify: package.json version
- Modify: duckwebmail ThemeContext / GlobalStyle / schemes

- [ ] Publish tag
- [ ] Duckwebmail uses DS schemes / provider
- [ ] Tests green
