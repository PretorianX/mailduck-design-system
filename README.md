# @mailduck/design-system

Shared React component library for the MailDuck Portal ecosystem. Built with TypeScript, styled-components, and Storybook.

## Getting Started

```bash
npm install
npm run storybook
```

Storybook will open at [http://localhost:6006](http://localhost:6006).

## Scripts

| Command | Description |
|---------|-------------|
| `npm run storybook` | Start Storybook dev server on port 6006 |
| `npm run build-storybook` | Build static Storybook site |
| `npm run build` | Compile TypeScript to `dist/` |
| `npm test` | Run Jest tests |
| `npm run lint` | Lint source files |

## Components

| Component | Variants | Description |
|-----------|----------|-------------|
| `Button` | primary, secondary, ghost | Action trigger with size options (sm, md, lg) |
| `Input` | default, error | Text input with label and helper text support |
| `Card` | default, elevated | Content container with padding options |

## Usage

```tsx
import { Button, Input, Card, MailDuckThemeProvider } from '@mailduck/design-system';

function App() {
  return (
    <MailDuckThemeProvider defaultMode="light">
      <Card variant="elevated">
        <Input label="Email" placeholder="you@mailduck.io" />
        <Button variant="primary">Submit</Button>
      </Card>
    </MailDuckThemeProvider>
  );
}
```

## Design Tokens

Colors, typography, and spacing tokens are exported from `@mailduck/design-system` for use in consuming applications:

```tsx
import { colors, spacing, typography } from '@mailduck/design-system';
```

## Theming

Wrap your app with `MailDuckThemeProvider` to enable light/dark mode. Use the `useThemeMode` hook to toggle:

```tsx
import { useThemeMode } from '@mailduck/design-system';

function ThemeToggle() {
  const { mode, toggleMode } = useThemeMode();
  return <button onClick={toggleMode}>Current: {mode}</button>;
}
```

## i18n

All user-facing strings should use internationalization. i18n integration is planned but not yet implemented. When adding components with visible text, design them to accept string props rather than hardcoding text content.

## Contributing

Follow the TDD workflow: write tests first, implement the component, add Storybook stories. See `.cursor/skills/design-system/components-guide.md` for detailed conventions.
