import { langOf, type LangParams } from "@/lib/lang";

export const metadata = { title: "Termos e trocas" };

// Starting template. Have an accountant and a lawyer review it (import taxes, CDC).
const copy = {
  pt: {
    title: "Termos de uso e trocas",
    sections: [
      ["Quem pode comprar", "A loja é para maiores de 18 anos.", ""],
      ["Produtos", "Vendemos roupas e acessórios comprados de fornecedores na China, com fotos do próprio fornecedor. Não vendemos réplicas nem imitações de marcas. As cores podem variar um pouco em relação às fotos.", ""],
      ["Entrega", "Os produtos vêm do exterior. O prazo estimado é de 15 a 30 dias úteis depois da confirmação do pagamento, com código de rastreio por e-mail. O endereço que você informa no pagamento é usado só para a entrega.", "entrega"],
      ["Preço", "O preço já inclui o frete internacional estimado. O frete nacional aparece no pagamento e é grátis acima de R$ 149.", ""],
      ["Pagamento", "Aceitamos Pix e cartão de crédito (à vista ou parcelado), processados pela Stripe. O código Pix vale por 1 hora.", ""],
      ["Clube Baratô", "A assinatura é cobrada no cartão e renova todo mês até você cancelar. Você cancela a qualquer momento pelo link do portal da Stripe, sem multa. O mês já pago continua valendo.", ""],
      ["Arrependimento, trocas e devoluções", "Você tem 7 dias corridos depois de receber para desistir da compra (art. 49 do CDC), com reembolso integral, frete incluído. Produto com defeito: fale com a gente em até 30 dias para troca ou reembolso. O reembolso volta pelo mesmo meio de pagamento.", "trocas"],
      ["Contato", "contato@barato.example", ""],
    ],
  },
  en: {
    title: "Terms of use and returns",
    sections: [
      ["Who can buy", "The store is for people 18 and older.", ""],
      ["Products", "We sell clothes and accessories bought from suppliers in China, shown with the supplier's own photos. We do not sell replicas or brand imitations. Colors may differ slightly from the photos.", ""],
      ["Delivery", "Items ship from abroad. Estimated delivery is 15 to 30 business days after payment is confirmed, with a tracking code by e-mail. The address you enter at checkout is used only for delivery.", "entrega"],
      ["Price", "Prices already include estimated international shipping. Domestic shipping shows at checkout and is free over R$ 149.", ""],
      ["Payment", "We accept Pix and credit card (single payment or installments), processed by Stripe. A Pix code is valid for 1 hour.", ""],
      ["Baratô Club", "The subscription is charged to your card and renews every month until you cancel. Cancel anytime through Stripe's portal link, with no fee. The month you already paid stays active.", ""],
      ["Returns and refunds", "You have 7 calendar days after delivery to cancel the purchase (Brazilian Consumer Code, art. 49) with a full refund, shipping included. Defective item: contact us within 30 days for an exchange or refund. Refunds go back to the original payment method.", "trocas"],
      ["Contact", "contato@barato.example", ""],
    ],
  },
} as const;

export default async function Terms({ params }: { params: LangParams }) {
  const c = copy[await langOf(params)];
  return (
    <article className="legal">
      <h1>{c.title}</h1>
      {c.sections.map(([h, body, id]) => (
        <section key={h} id={id || undefined}>
          <h2>{h}</h2>
          <p>{body}</p>
        </section>
      ))}
    </article>
  );
}
