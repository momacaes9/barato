import "server-only";
import type Stripe from "stripe";
import { getProduct } from "./catalog";
import { suppliers } from "./suppliers";

export type Order = {
  id: string;
  product: string;
  size: string;
  color?: string;
  qty: number;
  total: number;
  supplierUrl: string;
  customer: { name?: string | null; email?: string | null; phone?: string | null };
  address: Stripe.Address | null | undefined;
};

export function orderFromSession(s: Stripe.Checkout.Session): Order {
  const slug = s.metadata?.slug ?? "";
  const shipping = s.collected_information?.shipping_details;
  return {
    id: s.id,
    product: getProduct(slug)?.name ?? slug,
    size: s.metadata?.size ?? "",
    color: s.metadata?.color,
    qty: Number(s.metadata?.qty ?? 1),
    total: s.amount_total ?? 0,
    supplierUrl: suppliers[slug]?.url ?? "",
    customer: { name: shipping?.name ?? s.customer_details?.name, email: s.customer_details?.email, phone: s.customer_details?.phone },
    address: shipping?.address ?? s.customer_details?.address,
  };
}

/**
 * Sends the paid order to your automation (n8n, Zapier, Make or a Discord webhook) so it can be bought
 * from the supplier. Customer data only goes to the URL you set in FULFILLMENT_WEBHOOK_URL.
 */
export async function dispatch(order: Order, eventId?: string): Promise<void> {
  const url = process.env.FULFILLMENT_WEBHOOK_URL;
  if (!url) {
    console.warn(`order ${order.id} paid, but FULFILLMENT_WEBHOOK_URL is not set`);
    return;
  }
  const res = await fetch(url, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      ...(process.env.FULFILLMENT_WEBHOOK_TOKEN ? { authorization: `Bearer ${process.env.FULFILLMENT_WEBHOOK_TOKEN}` } : {}),
    },
    body: JSON.stringify({ type: "order.paid", eventId, order }), // eventId lets the automation ignore Stripe retries
  });
  if (!res.ok) throw new Error(`fulfillment webhook failed: ${res.status}`);
}
