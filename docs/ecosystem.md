# mailduck-design-system — Ecosystem

## Purpose

`@mailduck/design-system` — reusable UI components and tokens for all MailDuck frontends.

## Dependencies

| Direction | Package |
|-----------|---------|
| Peer | react `^18.0.0 \|\| ^19.0.0`, react-dom `^18.0.0 \|\| ^19.0.0`, styled-components `^6.0.0` |
| Optional | @mailduck/i18n-react |
| Used by | mailduck-admin, mail-duck-client |

## When your change affects others

- Breaking prop or token changes → major version bump; update Storybook and consumer apps
- Architecture: [../../docs/architecture.md](../../docs/architecture.md)
