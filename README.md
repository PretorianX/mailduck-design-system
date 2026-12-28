# @pretorianx/mailduck-design-system

Shared React component library for MailDuck / DuckWebmail. Built with TypeScript, styled-components, and Storybook.

Peer dependencies: React and React DOM `^18.0.0 || ^19.0.0`, styled-components `^6.0.0`.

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

## Storybook review

Start with **Guide → Getting started** for an interactive tour. The built-in Storybook onboarding checklist tracks actions in the current browser. The CI artifacts record checks performed against this repository.

| Command | Result |
| --- | --- |
| `npm run test:coverage` | Jest tests, markup checks with axe, and HTML coverage in `coverage/lcov-report` |
| `npm run test:visual` | Re-render Cherry icons in a temporary directory and compare decoded pixels with the committed PNGs |
| `npm run build-storybook` | Static Storybook in `storybook-static` |
| `npm run test:storybook` | Run stories tagged `interaction` in Chromium using the Storybook test runner |
| `npm run test:browser` | Inspect seven mobile screens at three widths, save screenshots and an axe report under `coverage/storybook` |

The last two commands require `npx playwright install chromium` and a Storybook server on `127.0.0.1:6006`. Use `npm run storybook` or serve the static output locally. GitHub Actions starts its own server. The browser check fails on horizontal overflow and serious or critical accessibility violations. Review the saved screenshots for visual changes. Only the icon comparison has approved pixel references.

For mobile scenarios and asset generation, see [Cherry mobile notes](docs/cherry-mobile.md).

### Set up the Guide add-ons on Docker

Run `sh scripts/setup-storybook-guide.sh` from this repository. The installer updates the project dependencies and Storybook configuration, then recreates only the Storybook service on http://localhost:6006. Review the generated changes with `git diff`. The first install needs network access for npm and Chromium. No Chromatic build is triggered by the setup script.
