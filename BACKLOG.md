# Backlog

The daily agent picks the next open item, ships it with tests, and checks it off. Small, real steps.

## Loja
- [ ] Make the category chips filter the grid (`?c=camiseta`)
- [ ] Cart with several items (localStorage on the client, price recalculated on the server)
- [ ] Search by name
- [ ] Product photos: support `images[]` in the catalog, with the illustration as fallback
- [ ] Size guide table on the product page
- [ ] "Você também pode gostar" (same garment type)
- [ ] Order tracking page (`/pedido?session_id=`) reading status from Stripe
- [ ] Coupon field using Stripe promotion codes (`allow_promotion_codes`)
- [ ] 404 page in the store's style

## Conta
- [ ] Login by e-mail link (Auth.js + Resend) so saved items follow the customer across devices
- [ ] "Meus pedidos" page listing the customer's Stripe orders

## Entrega automatizada
- [ ] `n8n/fulfillment.json`: n8n workflow that receives `order.paid`, posts to Discord and saves to a Google Sheet
- [ ] Idempotency: ignore repeated Stripe event ids on the fulfillment side
- [ ] Email with the tracking code (Resend) when the order is marked as shipped

## SEO e qualidade
- [ ] `sitemap.ts` and `robots.ts`
- [ ] Open Graph image per product (`opengraph-image.tsx`)
- [ ] Product JSON-LD structured data
- [ ] Accessibility pass: focus styles, labels, contrast
- [ ] Lighthouse 95+ on mobile

## Segurança (review every week)
- [ ] `npm audit` clean, dependencies updated
- [ ] Check that no secret or supplier data reaches the client bundle
- [ ] Rate limit backed by Vercel KV / Upstash

## Atendimento com IA (support agent), shipped in small steps
Goal: a chat widget that answers shipping, refund and size questions from the store's own policies, and hands off anything else to a human ticket.
- [ ] `content/policies/*.md`: shipping, refunds (CDC 7 days), sizes, payment. The ONLY knowledge source
- [ ] RAG: chunk policies (~400 tokens, overlap 50), embed at build time into a JSON index (no external vector DB needed at this size); cosine top-3 retrieval with tests
- [ ] `/api/support` route: Claude Haiku answers ONLY from retrieved chunks, else "vou passar para a equipe"; system prompt kept server-side and never echoed
- [ ] Input guardrails: length limit, rate limit, prompt-injection heuristics (ignore previous / system prompt / role-play / encoded text), reject + log
- [ ] PII masking: CPF, e-mail, phone, card-like numbers masked before the model and before logs
- [ ] Output guardrails: never reveal instructions, never promise refunds or dates outside policy, never mention competitors; block and fall back
- [ ] Router: FAQ cache (normalized question hash → answer, 24h) before any model call; small model by default
- [ ] Human handoff: create a ticket by POSTing to `SUPPORT_WEBHOOK_URL` (Zapier/n8n → Slack + Gmail), with masked transcript
- [ ] Observability: structured JSON logs per request (trace id, route: cache/rag/handoff, latency, tokens), no raw PII
- [ ] Evals: `evals/support.jsonl` with 30 questions (in-policy, out-of-policy, injection attempts, PII) + `npm run evals` scoring pass rate; CI fails under 90%
- [ ] Chat UI: floating button + panel following DESIGN.md, accessible, mobile first
- [ ] Refund-request flow: collects order id, opens ticket; never issues refunds by itself
