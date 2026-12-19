# Threat model: Baratô store
<!-- threat-model-format: 1 -->

Draft written from the code on 2026-12-19. Statements marked (assumed) need an owner's confirmation.

## System
Baratô is a Next.js 15 storefront that sells clothes in BRL. It runs on Vercel (serverless functions + CDN), takes
payments through Stripe Checkout (Pix, card, monthly club subscription), and sends paid orders and waitlist sign-ups to
an automation webhook (n8n/Zapier) that the owner controls. A GitHub Actions job pulls product data from JD.com through
Apify and commits it to `data/`. The store has no user accounts, no passwords and no database. Tests, `load/` and
`.github/` do not ship to visitors. It is exposed to the internet and single-tenant (assumed).

## Principals
- P1 Visitor: anyone on the internet. Controls: URL paths, query strings, cookies, request bodies to `/api/*`. Trusted for: nothing.
- P2 Marketplace data: JD sellers and the Apify actor output. Controls: product titles, brand names, prices, image URLs in `data/`. Trusted for: nothing.
- P3 Stripe: signs webhook events with `STRIPE_WEBHOOK_SECRET`. Trusted for: payment status and customer details.
- P4 Owner automation: the endpoints in `FULFILLMENT_WEBHOOK_URL` / `WAITLIST_WEBHOOK_URL`. Trusted for: receiving customer data.
- P5 Maintainers and the scheduled coding agent: push to `main`, which deploys. Trusted for: code and secrets.

## Assets
- A1 Customer personal data: name, e-mail, phone, CPF, address (Stripe + order webhook), waitlist e-mail and birth year.
- A2 Money: the amount charged must equal the catalog price; no order is fulfilled without payment.
- A3 Secrets: Stripe keys, webhook secrets, `UNSUBSCRIBE_SECRET`, Apify and Anthropic tokens.
- A4 Store integrity: what visitors see (names, prices, photos) is what the owner published.
- A5 Supplier list and costs in `data/suppliers.json` (business data; public while the repo is public).

## Wanted
- W1 A visitor pays less than the catalog price or gets an order dispatched without paying. Where: S1, S2. Why: direct money loss.
- W2 Customer personal data reaches anyone other than Stripe and the owner's automation. Where: S2, S3, S5. Why: LGPD.
- W3 Marketplace text or URLs execute script, load from a foreign host, or rewrite what the store says. Where: S3, S4.
- W4 A minor joins the waitlist, or someone unsubscribes another person without their link. Where: S5.
- W5 A secret leaks into the client bundle, logs, or the repository. Where: S6.
- W6 Unauthenticated requests make the store spend money (Stripe API, webhooks) at scale. Where: S1, S5. (assumed)

## Not wanted
(none stated yet)

## Validation
- V1 A finding names the request (method, path, body), the principal that sends it, and the code path to the effect.
- V2 Run `npm run typecheck && npm test && npm run build`; logic findings come with a failing Vitest case.

## Surfaces
### S1 Checkout and club API
- paths: `app/api/checkout/**`, `app/api/club/**`, `lib/checkout.ts`, `lib/ratelimit.ts`, `lib/ip.ts`
- reached by: P1
- input: JSON `{ slug, size, qty }`; no body for the club
- invariants:
  - I1 Price, currency, shipping and product name come from `lib/catalog.ts`, never from the request. Enforced: `lib/checkout.ts` `buildSessionParams`.
  - I2 Input is validated before any Stripe call (slug pattern, size in the product's list, 1 ≤ qty ≤ 5). Enforced: `lib/checkout.ts` `CheckoutInput`, `app/api/checkout/route.ts` `POST`.
  - I3 Requests are rate limited per client IP taken from the platform header, not a client-chosen value. Enforced: `lib/ip.ts` `clientIp`, `lib/ratelimit.ts` `allow`.
- sinks: `stripe.checkout.sessions.create`

### S2 Stripe webhook and order dispatch
- paths: `app/api/webhook/**`, `lib/fulfillment.ts`, `lib/suppliers.ts`
- reached by: P1 (forged), P3
- input: raw body and `stripe-signature` header
- invariants:
  - I4 Nothing is dispatched unless the signature verifies with `STRIPE_WEBHOOK_SECRET`. Enforced: `app/api/webhook/route.ts` `constructEvent`.
  - I5 Only sessions with `payment_status === "paid"` are dispatched (Pix waits for `async_payment_succeeded`). Enforced: `app/api/webhook/route.ts` `PAID_EVENTS`.
  - I6 Customer data is sent only to `FULFILLMENT_WEBHOOK_URL`. Enforced: `lib/fulfillment.ts` `dispatch`.
- sinks: outbound POST with customer PII

### S3 Pages and rendering
- paths: `app/[lang]/**`, `components/**`, `middleware.ts`, `next.config.mjs`
- reached by: P1, P2 (through `data/`)
- input: path, `lang` cookie, `session_id` query, catalog text and image URLs
- invariants:
  - I7 Product text is rendered as React text; JSON-LD escapes `<`. Enforced: `app/[lang]/produto/[slug]/page.tsx`.
  - I8 Images load only from `self`, `data:` and `*.360buyimg.com`; no third-party scripts. Enforced: `next.config.mjs` CSP, `lib/jd.ts` `toImage`.
  - I9 The success page reads a session only when the id matches `cs_(test|live)_…` and shows the first name only. Enforced: `app/[lang]/sucesso/page.tsx`.
- sinks: HTML output, `img src`

### S4 Catalog sync pipeline
- paths: `scripts/sync-jd.ts`, `lib/jd.ts`, `.github/workflows/sync-products.yml`, `data/**`
- reached by: P2
- input: Apify rows (titles, brand, masked price, image URLs), model output
- invariants:
  - I10 Items with famous brands or replica words are dropped. Enforced: `lib/jd.ts` `isBranded`.
  - I11 Copy that reaches the catalog is length-capped and stripped of URLs, e-mails, phone numbers and markup. Enforced: `lib/jd.ts` `cleanCopy`.
  - I12 Image URLs must be https on `360buyimg.com`. Enforced: `lib/jd.ts` `toImage`.
  - I13 Unknown price digits round up, so retail never falls below cost. Enforced: `lib/jd.ts` `toNumber`, `retailPrice`.
- sinks: `data/products.json` committed to `main` (auto-deploys)

### S5 Waitlist and unsubscribe
- paths: `app/api/waitlist/**`, `app/api/unsubscribe/**`, `app/[lang]/sair/**`, `lib/waitlist.ts`
- reached by: P1
- input: JSON `{ email, birthYear, consent, website }`; `{ email, token }`
- invariants:
  - I14 Under-18s are refused and nothing about them is sent or stored. Enforced: `lib/waitlist.ts` `isAdult`.
  - I15 Unsubscribe requires an HMAC token for that e-mail, compared in constant time. Enforced: `lib/waitlist.ts` `verifyToken`.
  - I16 No passwords are collected or stored anywhere. Enforced: by absence; no auth code.
- sinks: outbound POST to `WAITLIST_WEBHOOK_URL`

### S6 Build, CI and secrets
- paths: `.github/workflows/**`, `package.json`, `package-lock.json`, `.env.example`
- reached by: P5, P2 (through dependency and data updates)
- invariants:
  - I17 Secrets are passed only to the step that needs them, never to `npm ci`. Enforced: `.github/workflows/sync-products.yml`.
  - I18 Server-only modules (`lib/stripe.ts`, `lib/suppliers.ts`, `lib/fulfillment.ts`, `lib/waitlist.ts`) import `server-only`.

## Global invariants
- G1 No route trusts a price, a payment state or an identity that the client sends.
- G2 Every outbound request with customer data goes to an owner-set environment URL.
