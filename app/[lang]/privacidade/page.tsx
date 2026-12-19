export const metadata = { title: "Privacidade | Baratô" };

// Modelo inicial. Revise com um advogado antes de vender.
export default function Privacy() {
  return (
    <article className="legal">
      <h1>Política de Privacidade</h1>
      <p className="small">Seguimos a Lei Geral de Proteção de Dados (Lei nº 13.709/2018, LGPD).</p>

      <h2>Quais dados coletamos</h2>
      <ul>
        <li>Nome, e-mail, telefone, CPF e endereço de entrega, informados por você no pagamento.</li>
        <li>Dados do pagamento, processados pela Stripe. Não vemos nem guardamos o número do seu cartão.</li>
      </ul>
      <p>Não usamos cookies de rastreamento nem de publicidade.</p>

      <h2>Para que usamos</h2>
      <ul>
        <li>Processar, enviar e rastrear o seu pedido (execução de contrato).</li>
        <li>Emitir documentos e cumprir obrigações legais.</li>
        <li>Responder ao seu atendimento.</li>
      </ul>

      <h2>Com quem compartilhamos</h2>
      <p>
        Somente com quem é necessário para entregar o pedido: a Stripe (pagamento), o fornecedor e as
        transportadoras (nome, endereço e telefone para a entrega). Não vendemos seus dados.
      </p>

      <h2>Por quanto tempo guardamos</h2>
      <p>Pelo tempo necessário para o pedido, trocas e obrigações legais e fiscais.</p>

      <h2>Seus direitos</h2>
      <p>
        Você pode pedir acesso, correção, portabilidade ou exclusão dos seus dados a qualquer momento pelo
        e-mail <b>contato@barato.example</b>. Respondemos em até 15 dias.
      </p>
    </article>
  );
}
