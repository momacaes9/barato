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
