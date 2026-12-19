import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { dispatch, orderFromSession } from "@/lib/fulfillment";
import { stripe } from "@/lib/stripe";

// Card payments arrive as checkout.session.completed (paid).
// Pix arrives as completed (unpaid) and later checkout.session.async_payment_succeeded.
const PAID_EVENTS = new Set(["checkout.session.completed", "checkout.session.async_payment_succeeded"]);

export async function POST(req: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret) return NextResponse.json({ error: "not configured" }, { status: 500 });

  let event: Stripe.Event;
  try {
    event = stripe().webhooks.constructEvent(await req.text(), req.headers.get("stripe-signature") ?? "", secret);
  } catch {
    return NextResponse.json({ error: "invalid signature" }, { status: 400 });
  }

  if (PAID_EVENTS.has(event.type)) {
    const session = event.data.object as Stripe.Checkout.Session;
    if (session.payment_status === "paid") {
      const order = orderFromSession(session);
      if (session.mode === "subscription") order.product = "Clube Baratô (1º mês)";
      await dispatch(order, event.id); // throws -> 500 -> Stripe retries
    }
  }

  // Club renewals: every paid monthly invoice after the first becomes a new box to ship.
  if (event.type === "invoice.paid") {
    const inv = event.data.object as Stripe.Invoice;
    if (inv.billing_reason === "subscription_cycle") {
      await dispatch(
        {
          id: inv.id ?? event.id,
          product: "Clube Baratô (renovação)",
          size: "",
          qty: 1,
          total: inv.amount_paid,
          supplierUrl: "",
          customer: { name: inv.customer_name, email: inv.customer_email, phone: inv.customer_phone },
          address: inv.customer_shipping?.address ?? inv.customer_address,
        },
        event.id,
      );
    }
  }
  return NextResponse.json({ received: true });
}
