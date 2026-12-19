export const metadata = { title: "Termos e trocas | Baratô" };

// Modelo inicial. Revise com um contador e um advogado (impostos de importação, CDC).
export default function Terms() {
  return (
    <article className="legal">
      <h1>Termos de uso e trocas</h1>

      <h2>Produtos</h2>
      <p>
        Vendemos roupas e acessórios sem marca. Não vendemos réplicas nem produtos que imitem marcas
        registradas. As cores podem variar levemente em relação às imagens.
      </p>

      <h2 id="entrega">Entrega</h2>
      <p>
        Os produtos são enviados do exterior por fornecedores parceiros. O prazo estimado é de 15 a 30 dias
        úteis após a confirmação do pagamento, com código de rastreio enviado por e-mail.
      </p>

      <h2>Pagamento</h2>
      <p>
        Aceitamos Pix e cartão de crédito (à vista ou parcelado), processados pela Stripe. O código Pix vale por
        1 hora.
      </p>

      <h2 id="trocas">Arrependimento, trocas e devoluções</h2>
      <ul>
        <li>Você tem 7 dias corridos após o recebimento para desistir da compra (art. 49 do CDC), com reembolso integral, frete incluído.</li>
        <li>Produto com defeito: entre em contato em até 30 dias e trocamos ou devolvemos o valor.</li>
        <li>O reembolso volta pelo mesmo meio de pagamento.</li>
      </ul>

      <h2>Contato</h2>
      <p>contato@barato.example</p>
    </article>
  );
}
