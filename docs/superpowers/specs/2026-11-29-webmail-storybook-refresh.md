# Webmail Storybook refresh (2026-11-29)

## Intent

Bring `@mailduck/design-system` Storybook to latest Storybook 10 and align webmail list / ops surfaces with duckwebmail’s accordion-in-list organization and the 2026-03-15 mail-list density redesign.

## Done

- Storybook **10.6.9** (docs, links, a11y, mcp, react-vite). Dropped broken SB8 interactions addon.
- Primary token restored to Apricot Slate `#DC7A2A`.
- `MailMessageRow`: desktop collapsed height constant `MAIL_MESSAGE_ROW_COLLAPSED_HEIGHT_DESKTOP = 44`; quieter desktop utilities until hover/focus/starred/expanded.
- New `MailMessageList`: semantic list, live region, empty/loading/load-more, `content-visibility` for collapsed rows.
- `MessageActionsSheet`: optional Archive / Move to… when callbacks provided.
- New `Layouts/WebmailInbox` composed shell (folders, search, accordion list, actions, compose).
- Jest: 194 tests passing.
- Playwright verified Storybook inbox expand + actions dialog on `:6006`.

## Duckwebmail note

`docker compose` UI runs on `:8002`. Local Stalwart hit a port conflict with another stack on `:8080`; remapped admin to `:18080`, but the image came up in bootstrap mode (config not applied as expected for JMAP login). Design reference used: duckwebmail source + redesign spec + Storybook composition. Full authenticated JMAP walkthrough still needs a clean Stalwart provision.

## How to review

```bash
cd mailduck_portal/mailduck-design-system
npm run storybook
# http://localhost:6006/?path=/story/layouts-webmailinbox--desktop-inbox
```
