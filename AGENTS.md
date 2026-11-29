# MailDuck — mailduck-design-system

## Role in ecosystem

Shared React component library (TypeScript, styled-components, Storybook).

## Dependencies

- **Used by:** mailduck-admin, mail-duck-client, hide-mail.org (future)
- **Optional:** mailduck-i18n for translated components

## Before coding

1. Read [docs/ecosystem.md](./docs/ecosystem.md)
2. Skill: [.cursor/skills/design-system/SKILL.md](./.cursor/skills/design-system/SKILL.md)
3. New component: [components-guide.md](./.cursor/skills/design-system/components-guide.md)

## Commands

```bash
npm install && npm test && npm run lint && npm run storybook
```

## Non-negotiables

TDD (test → component → stories → export), conventional commits, never edit changelog.md, theme tokens only (no hardcoded colors).
