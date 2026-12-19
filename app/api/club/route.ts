import { NextResponse } from "next/server";
import { clientIp } from "@/lib/ip";
import { allow } from "@/lib/ratelimit";
import { baseUrl, stripe } from "@/lib/stripe";

// Clube Baratô: monthly subscription (card), renews every month until the customer cancels in Stripe's portal.
export async function POST(req: Request) {
  if (!allow(`club:${clientIp(req.headers)}`)) return NextResponse.json({ error: "rate" }, { status: 429 });
  const price = process.env.STRIPE_CLUB_PRICE_ID;
  if (!price) return NextResponse.json({ error: "Clube ainda não disponível" }, { status: 503 });
  try {
    const session = await stripe().checkout.sessions.create({
      mode: "subscription",
      locale: "pt-BR",
      line_items: [{ price, quantity: 1 }],
      shipping_address_collection: { allowed_countries: ["BR"] },
      phone_number_collection: { enabled: true },
      tax_id_collection: { enabled: true },
      metadata: { kind: "club" },
      subscription_data: { metadata: { kind: "club" } },
      success_url: `${baseUrl()}/sucesso?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${baseUrl()}/#clube`,
    });
    return NextResponse.json({ url: session.url });
  } catch (e) {
    console.error("club checkout failed", e instanceof Error ? e.message : e);
    return NextResponse.json({ error: "Não foi possível abrir o pagamento" }, { status: 500 });
  }
}
