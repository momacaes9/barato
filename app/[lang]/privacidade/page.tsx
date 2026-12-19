import { langOf, type LangParams } from "@/lib/lang";

export const metadata = { title: "Privacidade" };

// Starting template. Have a lawyer review it before selling.
const copy = {
  pt: {
    title: "Política de Privacidade",
    law: "Seguimos a Lei Geral de Proteção de Dados (Lei nº 13.709/2018, LGPD).",
    sections: [
      ["Quais dados coletamos", [
        "Na compra: nome, e-mail, telefone, CPF e endereço de entrega, informados por você no pagamento da Stripe.",
        "No Clube Baratô: os mesmos dados, usados a cada mês para enviar a peça do clube.",
        "Na lista de novidades: seu e-mail e o ano de nascimento. A data completa serve só para confirmar que você tem 18 anos ou mais e não é guardada.",
        "Não pedimos nem guardamos senhas. Não vemos o número do seu cartão.",
        "Não usamos cookies de rastreamento nem de publicidade. Guardamos só o idioma escolhido e, no seu aparelho, as peças salvas.",
      ]],
      ["Menores de idade", ["A loja e a lista de novidades são para maiores de 18 anos. Se descobrirmos dados de um menor, apagamos."]],
      ["Para que usamos", ["Processar, enviar e rastrear pedidos e o clube (execução de contrato).", "Enviar novidades, só com o seu consentimento.", "Cumprir obrigações legais e fiscais e responder ao seu atendimento."]],
      ["Com quem compartilhamos", ["Só com quem é necessário: a Stripe (pagamento), nosso agente de compras e as transportadoras (nome, endereço e telefone para a entrega) e a ferramenta de e-mail da lista. Não vendemos seus dados."]],
      ["Por quanto tempo guardamos", ["Pedidos: pelo prazo das obrigações legais e fiscais. Lista de novidades: até você sair."]],
      ["Seus direitos", ["Você pode pedir acesso, correção, portabilidade ou exclusão dos seus dados pelo e-mail contato@barato.example. Para sair da lista, use o link no fim de qualquer e-mail. Respondemos em até 15 dias."]],
    ],
  },
  en: {
    title: "Privacy Policy",
    law: "We follow Brazil's General Data Protection Law (Law 13.709/2018, LGPD).",
    sections: [
      ["What we collect", [
        "When you buy: name, e-mail, phone, CPF (tax id) and delivery address, entered by you at Stripe's checkout.",
        "In the Baratô Club: the same details, used every month to ship the club piece.",
        "On the new-arrivals list: your e-mail and birth year. The full date only confirms you are 18 or older and is not kept.",
        "We never ask for or store passwords. We never see your card number.",
        "No tracking or advertising cookies. We keep only your language choice and, on your device, your saved items.",
      ]],
      ["Minors", ["The store and the list are for people 18 and older. If we find data from a minor, we delete it."]],
      ["How we use it", ["To process, ship and track orders and the club (contract).", "To send new arrivals, only with your consent.", "To meet legal and tax duties and answer support requests."]],
      ["Who we share it with", ["Only those needed: Stripe (payments), our purchasing agent and carriers (name, address and phone for delivery), and the list's e-mail tool. We never sell your data."]],
      ["How long we keep it", ["Orders: for the period legal and tax rules require. The list: until you leave."]],
      ["Your rights", ["Ask for access, correction, portability or deletion at contato@barato.example. To leave the list, use the link at the end of any e-mail. We reply within 15 days."]],
    ],
  },
} as const;

export default async function Privacy({ params }: { params: LangParams }) {
  const c = copy[await langOf(params)];
  return (
    <article className="legal">
      <h1>{c.title}</h1>
      <p className="small">{c.law}</p>
      {c.sections.map(([h, items]) => (
        <section key={h}>
          <h2>{h}</h2>
          {items.length > 1 ? <ul>{items.map((i) => <li key={i}>{i}</li>)}</ul> : <p>{items[0]}</p>}
        </section>
      ))}
    </article>
  );
}
