import { z } from "zod";
import type Stripe from "stripe";
import { getProduct, shippingFor, MAX_QTY } from "./catalog";

export const CheckoutInput = z.object({
  slug: z.string().regex(/^[a-z0-9-]{1,80}$/),
  size: z.string().min(1).max(10),
  qty: z.number().int().min(1).max(MAX_QTY),
  color: z.string().min(1).max(40).optional(),
});
export type CheckoutInput = z.infer<typeof CheckoutInput>;

export class CheckoutError extends Error {}

/** Builds the Stripe Checkout Session params from trusted server data only. */
export function buildSessionParams(input: CheckoutInput, baseUrl: string): Stripe.Checkout.SessionCreateParams {
  const product = getProduct(input.slug);
  if (!product) throw new CheckoutError("Produto não encontrado");
  if (!product.sizes.includes(input.size)) throw new CheckoutError("Tamanho indisponível");
  if (product.colors?.length && !product.colors.includes(input.color ?? "")) throw new CheckoutError("Escolha uma cor");
  const color = product.colors?.length ? input.color! : undefined;

  const subtotal = product.price * input.qty;
  const shipping = shippingFor(subtotal);

  return {
    mode: "payment",
    locale: "pt-BR",
    currency: "brl",
    // Pix and card are turned on in Stripe Dashboard > Settings > Payment methods.
    payment_method_options: {
      pix: { expires_after_seconds: 60 * 60 },
      card: { installments: { enabled: true } },
    },
    line_items: [
      {
        quantity: input.qty,
        price_data: {
          currency: "brl",
          unit_amount: product.price,
          product_data: { name: `${product.name} (${[color, input.size].filter(Boolean).join(", ")})` },
        },
      },
    ],
    shipping_address_collection: { allowed_countries: ["BR"] },
    shipping_options: [
      {
        shipping_rate_data: {
          type: "fixed_amount",
          display_name: shipping === 0 ? "Frete grátis" : "Entrega padrão",
          fixed_amount: { amount: shipping, currency: "brl" },
          delivery_estimate: {
            minimum: { unit: "business_day", value: 15 },
            maximum: { unit: "business_day", value: 30 },
          },
        },
      },
    ],
    phone_number_collection: { enabled: true },
    tax_id_collection: { enabled: true }, // CPF, needed by carriers in Brazil
    metadata: { slug: product.slug, size: input.size, qty: String(input.qty), ...(color ? { color } : {}) },
    success_url: `${baseUrl}/sucesso?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${baseUrl}/produto/${product.slug}`,
  };
}
