import { NextResponse } from "next/server";
import { buildSessionParams, CheckoutError, CheckoutInput } from "@/lib/checkout";
import { allow } from "@/lib/ratelimit";
import { baseUrl, stripe } from "@/lib/stripe";

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (!allow(`checkout:${ip}`)) {
    return NextResponse.json({ error: "Muitas tentativas. Espere um minuto." }, { status: 429 });
  }

  const parsed = CheckoutInput.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Pedido inválido" }, { status: 400 });

  try {
    const params = buildSessionParams(parsed.data, baseUrl()); // validate before touching Stripe
    const session = await stripe().checkout.sessions.create(params);
    return NextResponse.json({ url: session.url });
  } catch (e) {
    if (e instanceof CheckoutError) return NextResponse.json({ error: e.message }, { status: 400 });
    console.error("checkout failed", e instanceof Error ? e.message : e);
    return NextResponse.json({ error: "Não foi possível abrir o pagamento" }, { status: 500 });
  }
}
