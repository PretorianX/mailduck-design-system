# @pretorianx/mailduck-design-system

Shared React component library for MailDuck / DuckWebmail. Built with TypeScript, styled-components, and Storybook.

Published to **GitHub Packages** (`npm.pkg.github.com`).

## Install (consumers)

GitHub Packages needs an auth token even for public packages.

```bash
# .npmrc (project or user)
@pretorianx:registry=https://npm.pkg.github.com
//npm.pkg.github.com/:_authToken=${GITHUB_TOKEN}
```

```bash
npm install @pretorianx/mailduck-design-system
```

In GitHub Actions, `GITHUB_TOKEN` works for packages under the same user/org when `packages: read` is granted.

## Local development

```bash
npm install
npm run storybook
```

Storybook: [http://localhost:6006](http://localhost:6006).

## Scripts

| Command | Description |
|---------|-------------|
| `npm run storybook` | Start Storybook on port 6006 |
| `npm run build-storybook` | Build static Storybook |
| `npm run build` | Compile TypeScript to `dist/` |
| `npm test` | Jest |
| `npm run lint` | ESLint |
| `npm publish` | Publish to GitHub Packages (CI on `v*` tags) |

## Usage

```tsx
import {
  Button,
  Input,
  Card,
  MailDuckThemeProvider,
  MailMessageList,
  WebmailLayout,
} from '@pretorianx/mailduck-design-system';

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

## Design tokens

```tsx
import { colors, spacing, typography } from '@pretorianx/mailduck-design-system';
```

## Publishing

1. Bump `version` in `package.json`
2. Commit and tag: `git tag v0.2.0 && git push origin v0.2.0`
3. The `publish` workflow builds, tests, and publishes to GitHub Packages

## License

MIT
