# Baratô: DESIGN.md

Design rules for anyone (or any agent) changing the UI. Based on the marketplace patterns in
[awesome-design-md](https://github.com/VoltAgent/awesome-design-md): one accent color, soft shapes, product first.

## Feel
Clean, warm, honest. Lots of white, the logo's red as the single action color (yellow only as a small highlight), the product does the talking. No loud gradients, no fake urgency timers.

## Colors
| Token | Hex | Use |
|---|---|---|
| `--brand` | #c1352d | Primary buttons, highlighted words (from the Baratô logo red). Used sparingly. |
| `--brand-active` | #a12a23 | Pressed state, disabled-button text |
| `--brand-soft` | #f8ddda | Disabled button background |
| `--accent` | #f2c230 | Logo yellow: hero underline and small highlights only |
| `--ink` | #222222 | Headlines and main text (never pure black) |
| `--body` | #3f3f3f | Long text |
| `--muted` | #6a6a6a | Labels, secondary info |
| `--hairline` | #e3ded8 | 1px borders |
| `--surface` | #f7f4f0 | Footer, product backgrounds |

## Type
Instrument Sans Variable (SIL Open Font License 1.1, self-hosted via `@fontsource-variable/instrument-sans`, no Google Fonts request). Two weights: 400 and 500, 600 only for prices. Hero clamp(40–64px)/500 with -0.035em tracking, product title 28px/500, card title 15px/500, body 16px/400. Prices use tabular numbers.

## Category chips
The chips above the grid filter the catalog on the client (all, then one per garment group, with a count). Selected chip = ink fill. Empty groups are hidden.

## Shape and depth
8px radius for buttons and inputs, 14px for cards and photos, pills for chips and badges.
One shadow only: `--shadow` (cards on hover, buy box, badges).

## Components
- **Card:** square photo, optional pill badge at the top left, name, price, struck-through old price.
- **Buy box:** sticky on desktop, size buttons (selected = 2px ink border), quantity stepper, full-width red button.
- **Primary button:** 52px tall, brand red, white text, 8px radius.

## Do and don't
- Do keep prices in BRL with `money()` from `lib/format.ts`.
- Do keep the accent for one action per screen.
- Don't add brand logos or replica products.
- Don't load third-party scripts (it breaks the CSP and the privacy policy).

## Logo
`public/brand/logo.png` (full, transparent) and `logo-96.png` (header, 48px tall). Never recolor or redraw it.
