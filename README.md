<img src="public/logo.svg" height="40" alt="Baratô">

Loja de roupas básicas baratas em reais, com **Stripe Checkout (Pix + cartão)**, entrega automatizada e deploy na **Vercel**.

```
cliente escolhe a peça ─► /api/checkout (preço sempre vem do servidor) ─► Stripe Checkout (Pix ou cartão)
   ─► /api/webhook (assinatura verificada) ─► pedido enviado ao seu n8n/Zapier/Discord ─► compra no fornecedor ─► rastreio
```

## Stack
Next.js 15 (App Router) · TypeScript · Stripe · Zod · Vitest · GitHub Actions · Vercel

## Segurança
- O preço e o frete são calculados no servidor a partir de `lib/catalog.ts`, e o navegador nunca define valores.
- O webhook só aceita eventos com assinatura válida do Stripe. Pix é tratado via `async_payment_succeeded`.
- A entrada é validada com Zod e há rate limit no checkout.
- Headers rígidos: CSP, HSTS, `X-Frame-Options: DENY`, sem scripts de terceiros.
- Links e custos de fornecedor ficam em `lib/suppliers.ts` (`server-only`) e nunca vão para o navegador.
- Sem IA voltada ao cliente, então não há superfície para prompt injection.
- Segredos só em variáveis de ambiente. A CI roda typecheck, testes, `npm audit` e build.

## Rodar
```bash
npm install
cp .env.example .env.local   # chaves de teste do Stripe
npm run dev
stripe listen --forward-to localhost:3000/api/webhook
```

## Publicar
1. Stripe → Configurações → Métodos de pagamento: ative **Pix** e **cartão** (conta brasileira).
2. Vercel → New Project → importe este repo → adicione as variáveis do `.env.example`.
3. Stripe → Webhooks → `https://SEU-SITE/api/webhook` com os eventos `checkout.session.completed` e `checkout.session.async_payment_succeeded`.
4. Coloque os links dos fornecedores em `lib/suppliers.ts` e a URL do seu fluxo em `FULFILLMENT_WEBHOOK_URL`.

## Antes de vender
Os textos de privacidade e termos são modelos. Revise impostos de importação e CDC com um contador. Venda só peças sem marca.
