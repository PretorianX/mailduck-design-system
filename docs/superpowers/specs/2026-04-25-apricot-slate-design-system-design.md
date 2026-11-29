# Apricot Slate Design System Refresh

## Context

The current `@mailduck/design-system` has a useful React component base, but the visual language is still early-stage. Tokens are simple, shadows are generic, components hand-roll elevation and focus states, and the palette feels either raw or too close to developer tooling.

The selected direction is **Apricot Slate**: orange remains the main MailDuck brand/action color, while warm neutral surfaces and slate text make the system feel calmer, more mature, and more suitable for admin and webmail workflows.

## Goals

- Preserve orange as the primary brand color.
- Make the palette milder and less saturated than the current bright orange/teal pairing.
- Replace generic gray surfaces with warm off-white, apricot, and slate neutrals.
- Make components feel consistent through shared token decisions for focus, borders, shadows, and state colors.
- Improve Storybook presentation so components are shown in realistic product surfaces instead of isolated raw examples.

## Non-Goals

- No component API redesign unless a styling fix requires it.
- No new layout architecture.
- No brand logo or icon redesign.
- No changelog updates.

## Visual Direction

Apricot Slate should feel like a mature product interface with subtle warmth:

- **Primary orange:** a milder apricot orange for primary buttons, active navigation, focus rings, and brand accents.
- **Backgrounds:** warm off-white page backgrounds instead of flat gray.
- **Surfaces:** white or near-white panels with low-contrast borders.
- **Navigation areas:** warm apricot-gray surfaces, not dark console panels.
- **Text:** slate/charcoal text instead of pure black or generic gray.
- **Depth:** restrained, soft shadows for elevated surfaces only.
- **Shape:** slightly rounded but not playful; keep radius values moderate and consistent.

The system should not look like VS Code, terminal tooling, or a playful toy brand. It should read as professional SaaS with MailDuck warmth.

## Token Changes

Update design tokens around a richer semantic palette:

- `primary`: apricot orange, around `#DC7A2A`.
- `primaryLight`: soft orange tint for subtle backgrounds.
- `primaryDark`: deeper burnt orange for hover/active states.
- `background.light`: warm paper tone, around `#FBF8F3`.
- `surface.light`: near-white, around `#FFFFFF` or `#FFFDF8`.
- `border.light`: warm low-contrast stroke, around `rgba(43, 47, 52, 0.10)` converted to a stable token.
- `text.light.primary`: slate charcoal, around `#2B2F34`.
- `text.light.secondary`: softer slate, around `#626B73`.
- `accent`: should no longer compete with orange as a bright teal. Use accent sparingly for information or interactive secondary moments.

Dark theme should remain supported, but this refresh should prioritize light theme maturity first. Dark theme token updates should keep contrast accessible and avoid introducing a separate visual identity.

## Component Treatment

Apply the refresh to existing components through tokens and local style refinements:

- **Button:** primary uses the milder orange, smoother hover, restrained elevation, and a clear accessible focus ring. Secondary and ghost buttons should use warm surface/border treatments instead of generic gray.
- **Input/TextArea/PinInput:** use warm borders, subtle focus rings, and slate label/helper text. Error states stay direct and readable.
- **Card/Modal/Dropdown:** use consistent surface, border, radius, and shadow rules. Elevated variants should feel intentional, not glossy.
- **Badge/Alert:** semantic colors should be toned down and balanced against the warmer palette.
- **Header/SideMenu/NavRail/WebmailLayout/AdminLayout:** navigation surfaces should adopt the apricot-slate background stack. Active states should be orange-led without overusing filled orange blocks.
- **Loading/Empty states:** should inherit typography and color hierarchy so they feel designed, not placeholder-like.

## Storybook Direction

Storybook should demonstrate components in realistic MailDuck product context:

- Global preview background should use the refreshed `theme.colors.background`.
- Stories should include grouped examples on warm surfaces where useful.
- Layout stories should show the Apricot Slate shell clearly, especially admin and webmail flows.
- Component stories should still keep controls simple and testable.

## Testing And Verification

Implementation should follow the repo TDD workflow:

- Add or update focused Jest/RTL assertions where visual behavior is represented through rendered styles or variants.
- Keep tests practical; avoid brittle pixel-perfect assertions.
- Run `npm test`.
- Run `npm run lint`.
- Run `npm run build`.
- Run or build Storybook if changes affect Storybook configuration.

## Open Decisions

Implementation may choose exact hex values within the approved Apricot Slate range, but must preserve these constraints:

- Orange remains the primary color.
- Palette is milder than the current theme.
- Light theme avoids code-editor styling.
- Components stay compatible with existing public APIs.
