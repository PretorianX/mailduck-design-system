# Apricot Slate Design System Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Refresh `@mailduck/design-system` styles to the approved Apricot Slate direction while preserving existing component APIs.

**Architecture:** Start with semantic tokens so most visual changes flow through the existing theme object, then refine component-level styles where current components hard-code shadows, borders, and focus rings. Keep changes inside the design system package and avoid layout API rewrites.

**Tech Stack:** React 18, TypeScript, styled-components, Jest + React Testing Library, Storybook 8.

---

## File Structure

- Modify: `src/tokens/colors.ts` for Apricot Slate light/dark color values.
- Modify: `src/tokens/shadows.ts` for softer, warmer elevation tokens.
- Modify: `src/theme/theme.ts` only if token shape or dark semantic mapping needs adjustment.
- Modify: `src/components/Button/Button.tsx` and `src/components/Button/Button.test.tsx`.
- Modify: `src/components/Input/Input.tsx` and `src/components/Input/Input.test.tsx`.
- Modify: `src/components/TextArea/TextArea.tsx` and `src/components/TextArea/TextArea.test.tsx`.
- Modify: `src/components/Card/Card.tsx` and `src/components/Card/Card.test.tsx`.
- Modify: `src/components/Badge/Badge.tsx`, `src/components/Alert/Alert.tsx`, and their tests only if style assertions are needed.
- Modify: layout/navigation styles in `Header`, `SideMenu`, `NavRail`, `WebmailLayout`, `AdminLayout`, and `MobileMenu`.
- Modify: `.storybook/preview.tsx` to present the refreshed theme.
- Modify: representative stories such as `Button.stories.tsx`, `Input.stories.tsx`, `Card.stories.tsx`, `AdminLayout.stories.tsx`, and `WebmailLayout.stories.tsx` if examples need warmer product context.

Do not edit `CHANGELOG.md`. Do not commit unless the user explicitly asks for a commit.

## Task 1: Refresh Theme Tokens

**Files:**
- Modify: `src/tokens/colors.ts`
- Modify: `src/tokens/shadows.ts`
- Test: `src/theme/theme.test.ts` if no existing theme test covers token mapping

- [ ] **Step 1: Write token assertions**

Create or update a theme test that verifies the approved light theme values flow through the exported theme:

```ts
import { lightTheme } from './theme';

describe('lightTheme', () => {
  it('uses the Apricot Slate palette', () => {
    expect(lightTheme.colors.primary).toBe('#DC7A2A');
    expect(lightTheme.colors.background).toBe('#FBF8F3');
    expect(lightTheme.colors.text.primary).toBe('#2B2F34');
    expect(lightTheme.colors.border).toBe('#DDD6CC');
  });
});
```

- [ ] **Step 2: Run the focused failing test**

Run: `npm test -- src/theme/theme.test.ts --runInBand`

Expected: FAIL before implementation because current theme uses `#FF6B00`, `#F0F0F0`, `#333333`, and `#DDDDDD`.

- [ ] **Step 3: Update colors and shadows**

Set the light palette to Apricot Slate values:

```ts
primary: '#DC7A2A',
primaryLight: '#F6D9C2',
primaryDark: '#B85F1F',
accent: '#6E8F8A',
background: { light: '#FBF8F3', dark: '#121620' },
surface: { light: '#FFFDF8', dark: '#1E2635' },
text: {
  light: { primary: '#2B2F34', secondary: '#626B73', disabled: '#9B948A' },
  dark: { primary: '#E8EDF2', secondary: '#A8B2BD', disabled: '#687281' },
},
border: { light: '#DDD6CC', dark: '#3A4654' },
```

Replace generic shadows with warmer restrained values:

```ts
sm: '0 1px 2px rgba(43, 47, 52, 0.06)',
md: '0 8px 20px rgba(43, 47, 52, 0.08)',
lg: '0 18px 42px rgba(43, 47, 52, 0.12)',
xl: '0 24px 70px rgba(43, 47, 52, 0.14)',
'2xl': '0 32px 90px rgba(43, 47, 52, 0.18)',
```

- [ ] **Step 4: Run the focused test**

Run: `npm test -- src/theme/theme.test.ts --runInBand`

Expected: PASS.

## Task 2: Mature Core Form And Surface Components

**Files:**
- Modify: `src/components/Button/Button.tsx`
- Modify: `src/components/Button/Button.test.tsx`
- Modify: `src/components/Input/Input.tsx`
- Modify: `src/components/Input/Input.test.tsx`
- Modify: `src/components/TextArea/TextArea.tsx`
- Modify: `src/components/TextArea/TextArea.test.tsx`
- Modify: `src/components/Card/Card.tsx`
- Modify: `src/components/Card/Card.test.tsx`

- [ ] **Step 1: Add focused style assertions**

Add tests that check rendered components use theme-driven Apricot Slate values, without pixel-perfect snapshots:

```ts
expect(screen.getByRole('button')).toHaveStyleRule('background', lightTheme.colors.primary);
expect(screen.getByRole('button')).toHaveStyleRule('border-radius', lightTheme.borderRadius.lg);
```

For inputs/cards, assert representative border, background, and shadow rules through `jest-styled-components`.

- [ ] **Step 2: Run focused tests**

Run: `npm test -- src/components/Button/Button.test.tsx src/components/Input/Input.test.tsx src/components/TextArea/TextArea.test.tsx src/components/Card/Card.test.tsx --runInBand`

Expected: FAIL for new visual expectations before implementation.

- [ ] **Step 3: Update component styles**

Implement these style changes:

- Button primary uses `theme.colors.primary`, `theme.colors.primaryDark`, white text, restrained `theme.shadows.sm/md`, and `outline: 3px solid ${theme.colors.primaryLight}` on focus-visible.
- Button secondary uses warm surface, `theme.colors.border`, slate text, and no glossy black shadow.
- Button ghost hover uses a warm orange/surface tint instead of generic black alpha.
- Input/TextArea borders use `theme.colors.border`; focus ring uses `theme.colors.primaryLight`; labels/helper text use slate hierarchy.
- Card default uses `theme.colors.surface`, `theme.colors.border`, and `theme.shadows.sm`; elevated uses `theme.shadows.md/lg`.

- [ ] **Step 4: Run focused tests**

Run: `npm test -- src/components/Button/Button.test.tsx src/components/Input/Input.test.tsx src/components/TextArea/TextArea.test.tsx src/components/Card/Card.test.tsx --runInBand`

Expected: PASS.

## Task 3: Align Semantic And Feedback Components

**Files:**
- Modify: `src/components/Badge/Badge.tsx`
- Modify: `src/components/Alert/Alert.tsx`
- Modify: `src/components/Toggle/Toggle.tsx`
- Modify: tests only if existing assertions need updates

- [ ] **Step 1: Inspect current feedback component tests**

Read the local tests for Badge, Alert, and Toggle before editing to avoid brittle assertions.

- [ ] **Step 2: Update styles with existing APIs**

Use toned semantic backgrounds and the refreshed orange accent:

```ts
accent: theme.colors.primaryLight background with theme.colors.primary text
default: warm neutral background with theme.colors.text.secondary
error/success/warning/info: existing semantic token pairs
```

For Toggle, align active state to `theme.colors.primary` and focus ring to `theme.colors.primaryLight`.

- [ ] **Step 3: Run focused tests**

Run: `npm test -- src/components/Badge/Badge.test.tsx src/components/Alert/Alert.test.tsx src/components/Toggle/Toggle.test.tsx --runInBand`

Expected: PASS.

## Task 4: Refresh Layout And Navigation Surfaces

**Files:**
- Modify: `src/components/Header/Header.tsx`
- Modify: `src/components/SideMenu/SideMenu.tsx`
- Modify: `src/components/NavRail/NavRail.tsx`
- Modify: `src/components/WebmailLayout/WebmailLayout.tsx`
- Modify: `src/components/AdminLayout/AdminLayout.tsx`
- Modify: `src/components/MobileMenu/MobileMenu.tsx`
- Run existing layout tests

- [ ] **Step 1: Add or adjust focused assertions only where useful**

If existing layout tests only assert rendering, add no broad snapshots. Add a style assertion only for a critical visual contract such as `AdminLayout` background using `lightTheme.colors.background`.

- [ ] **Step 2: Update layout styling**

Apply Apricot Slate surfaces:

- App roots use `theme.colors.background`.
- Headers use near-white surface with warm border and subtle blur only when sticky.
- Sidebars and mobile menus use warm apricot-neutral surface.
- Active navigation uses orange text or a soft orange tint, not heavy filled blocks everywhere.
- Borders use `theme.colors.border` rather than repeated hard-coded alpha values.

- [ ] **Step 3: Run layout tests**

Run: `npm test -- src/components/Header/Header.test.tsx src/components/SideMenu/SideMenu.test.tsx src/components/NavRail/NavRail.test.tsx src/components/WebmailLayout/WebmailLayout.test.tsx src/components/AdminLayout/AdminLayout.test.tsx src/components/MobileMenu/MobileMenu.test.tsx --runInBand`

Expected: PASS.

## Task 5: Polish Storybook Presentation

**Files:**
- Modify: `.storybook/preview.tsx`
- Modify: `src/components/Button/Button.stories.tsx`
- Modify: `src/components/Input/Input.stories.tsx`
- Modify: `src/components/Card/Card.stories.tsx`
- Modify: `src/components/AdminLayout/AdminLayout.stories.tsx`
- Modify: `src/components/WebmailLayout/WebmailLayout.stories.tsx`

- [ ] **Step 1: Update Storybook global frame**

Make the decorator use the refreshed theme background plus a subtle product canvas:

```tsx
style={{
  background: theme.colors.background,
  color: theme.colors.text.primary,
  padding: '24px',
  minHeight: '100vh',
  fontFamily: theme.typography.fontFamily.sans,
}}
```

Keep the theme switcher intact.

- [ ] **Step 2: Improve representative stories**

Add grouped examples for Button/Input/Card and replace inline generic gray copy in layout stories with `theme.colors.text.secondary` where practical.

- [ ] **Step 3: Build Storybook**

Run: `npm run build-storybook`

Expected: PASS and no TypeScript/Storybook build errors.

## Task 6: Full Verification

**Files:**
- No new files unless tests were added in earlier tasks

- [ ] **Step 1: Run all tests**

Run: `npm test -- --runInBand`

Expected: PASS.

- [ ] **Step 2: Run lint**

Run: `npm run lint`

Expected: PASS.

- [ ] **Step 3: Run package build**

Run: `npm run build`

Expected: PASS.

- [ ] **Step 4: Review git diff**

Run: `git status --short && git diff --stat`

Expected: only design-system files related to the approved refresh are changed. `.superpowers/` visual brainstorming files may exist locally and should not be committed unless intentionally tracked.

## Self-Review

- Spec coverage: tokens, core components, semantic components, layout surfaces, Storybook, and verification are covered.
- Placeholder scan: no placeholder implementation steps remain.
- Type consistency: all referenced theme fields already exist in the current `Theme` shape.
- Scope check: the plan avoids public API redesign and keeps changes inside `mailduck-design-system`.
