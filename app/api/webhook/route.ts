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
      await dispatch(orderFromSession(session), event.id); // throws -> 500 -> Stripe retries
    }
  }
  return NextResponse.json({ received: true });
}
