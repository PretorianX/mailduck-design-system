---
name: design-system
description: MailDuck shared React component library. Use for components, tokens, Storybook, and tests. See docs/ecosystem.md.
---

# MailDuck Design System Skill

## Description

This skill provides guidance for working with the `@mailduck/design-system` shared React component library. It covers component creation, token usage, theming, and testing conventions used across the MailDuck Portal ecosystem.

## When to Use

- Creating new UI components for the design system
- Modifying existing components (Button, Input, Card, etc.)
- Working with design tokens (colors, typography, spacing)
- Adding or updating Storybook stories
- Writing component tests
- Integrating the design system into consuming applications

## Component Creation Workflow (TDD)

1. **Write the test first** — Create `ComponentName.test.tsx` with basic rendering and interaction tests
2. **Define the interface** — Create `ComponentName.tsx` with a TypeScript props interface
3. **Implement the component** — Use styled-components with theme tokens
4. **Add stories** — Create `ComponentName.stories.tsx` with all variants and controls
5. **Export** — Add barrel export in `index.ts` and re-export from `src/components/index.ts` and `src/index.ts`

## Key Conventions

- All styling via styled-components using theme tokens — no hardcoded values
- Transient props (prefixed with `$`) for styled-components to avoid DOM warnings
- `forwardRef` for input-like components
- Each component lives in its own folder: `src/components/ComponentName/`
- Required files per component: `.tsx`, `.stories.tsx`, `.test.tsx`, `index.ts`

## Detailed Guide

See [components-guide.md](./components-guide.md) for full details on adding a new component, naming conventions, and token usage.
