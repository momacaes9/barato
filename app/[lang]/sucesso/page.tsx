import Link from "next/link";
import { stripe } from "@/lib/stripe";

export const dynamic = "force-dynamic";

export default async function Success({ searchParams }: { searchParams: Promise<{ session_id?: string }> }) {
  const id = (await searchParams).session_id ?? "";
  let paid = false;
  let first = "";
  if (/^cs_(test|live)_[A-Za-z0-9]+$/.test(id)) {
    try {
      const s = await stripe().checkout.sessions.retrieve(id);
      paid = s.payment_status === "paid";
      first = s.customer_details?.name?.split(" ")[0] ?? "";
    } catch {
      /* invalid or expired session: show the generic message */
    }
  }

  return (
    <section className="legal">
      <h1>{paid ? `Pedido confirmado${first ? `, ${first}` : ""}! 🎉` : "Quase lá"}</h1>
      <p>
        {paid
          ? "Recebemos seu pagamento. Você vai receber o recibo por e-mail e o código de rastreio assim que o pedido for despachado."
          : "Se você pagou no Pix, a confirmação chega em instantes por e-mail. Ainda não pagou? O código Pix vale por 1 hora."}
      </p>
      <p><Link href="/" style={{ color: "var(--brand)", fontWeight: 600 }}>Continuar comprando →</Link></p>
    </section>
  );
}
