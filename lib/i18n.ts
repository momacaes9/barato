import type { Product } from "./catalog";

export type Lang = "pt" | "en";
export const LANGS: Lang[] = ["pt", "en"];
export const isLang = (v: unknown): v is Lang => v === "pt" || v === "en";

const dict = {
  pt: {
    promo: (free: string) => `Frete grátis acima de ${free} · Pix ou cartão parcelado`,
    shop: "Loja", delivery: "Entrega", returns: "Trocas", saved: "Salvos",
    heroA: "Roupa boa,", heroB: "preço baixo",
    heroSub: "Básicos que você usa toda semana, sem marca e sem exagero no preço. Pague no Pix ou no cartão.",
    chips: ["Tudo", "Camisetas", "Moletons", "Calças", "Bermudas", "Vestidos", "Acessórios"],
    empty: "Nada nessa categoria por enquanto",
    products: "Produtos", pixOrCard: "no Pix ou parcelado no cartão",
    size: "Tamanho", qty: "Quantidade", less: "Menos", more: "Mais",
    buy: "Comprar agora", pickSize: "Escolha um tamanho", opening: "Abrindo pagamento…", payError: "Erro ao abrir o pagamento",
    perks: ["Pix aprovado na hora", "Entrega em 15 a 30 dias úteis, com rastreio", "7 dias para desistir depois de receber"],
    waitTitle: "Novidades do dia no seu e-mail",
    waitSub: "Peças novas entram todo dia. Sem senha, sem spam, e você sai com um clique.",
    email: "E-mail", birth: "Data de nascimento",
    consent: "Tenho 18 anos ou mais e aceito receber e-mails da Baratô",
    join: "Quero receber", joining: "Enviando…",
    joined: "Pronto, você está na lista", tooYoung: "A lista é só para maiores de 18 anos", formError: "Não deu certo. Confira os dados e tente de novo",
    clubTitle: "Clube Baratô",
    clubSub: (price: string) => `Uma peça escolhida pelas tendências do mês, todo mês, por ${price}. Renova sozinho e você cancela quando quiser.`,
    clubCta: "Assinar o clube", clubManage: "Gerenciar ou cancelar assinatura",
    unsubTitle: "Sair da lista", unsubText: (e: string) => `Parar de enviar e-mails para ${e}?`, unsubBtn: "Sair da lista",
    unsubDone: "Pronto. Você não vai receber mais e-mails", unsubBad: "Este link não é válido",
    save: "Salvar", unsave: "Remover dos salvos",
    savedTitle: "Seus salvos", savedEmpty: "Você ainda não salvou nada. Toque no ♡ de uma peça para guardar aqui.",
    savedNote: "Ficam guardados neste aparelho.",
    privacy: "Privacidade", terms: "Termos e trocas", backToShop: "Continuar comprando →",
    tags: { "Em alta": "Em alta", Novo: "Novo", "Mais vendida": "Mais vendida", Verão: "Verão" } as Record<string, string>,
  },
  en: {
    promo: (free: string) => `Free shipping over ${free} · Pix or card in installments`,
    shop: "Shop", delivery: "Delivery", returns: "Returns", saved: "Saved",
    heroA: "Good clothes,", heroB: "low prices",
    heroSub: "Everyday basics, no logos and no inflated prices. Pay with Pix or card.",
    chips: ["All", "T-shirts", "Sweatshirts", "Pants", "Shorts", "Dresses", "Accessories"],
    empty: "Nothing in this category yet",
    products: "Products", pixOrCard: "with Pix or card in installments",
    size: "Size", qty: "Quantity", less: "Less", more: "More",
    buy: "Buy now", pickSize: "Pick a size", opening: "Opening checkout…", payError: "Could not open checkout",
    perks: ["Pix approved instantly", "Delivery in 15 to 30 business days, with tracking", "7 days to return after delivery"],
    waitTitle: "New arrivals in your inbox",
    waitSub: "New pieces land every day. No password, no spam, and you can leave in one click.",
    email: "E-mail", birth: "Date of birth",
    consent: "I am 18 or older and agree to receive e-mails from Baratô",
    join: "Sign me up", joining: "Sending…",
    joined: "Done, you are on the list", tooYoung: "The list is for people 18 and older", formError: "That didn't work. Check your details and try again",
    clubTitle: "Baratô Club",
    clubSub: (price: string) => `One piece picked from the month's trends, every month, for ${price}. Renews automatically and you can cancel anytime.`,
    clubCta: "Join the club", clubManage: "Manage or cancel subscription",
    unsubTitle: "Leave the list", unsubText: (e: string) => `Stop sending e-mails to ${e}?`, unsubBtn: "Leave the list",
    unsubDone: "Done. You won't get any more e-mails", unsubBad: "This link is not valid",
    save: "Save", unsave: "Remove from saved",
    savedTitle: "Your saved items", savedEmpty: "Nothing saved yet. Tap ♡ on any item to keep it here.",
    savedNote: "Saved on this device.",
    privacy: "Privacy", terms: "Terms & returns", backToShop: "Keep shopping →",
    tags: { "Em alta": "Trending", Novo: "New", "Mais vendida": "Best seller", Verão: "Summer" } as Record<string, string>,
  },
};

export type Dict = (typeof dict)["pt"];
export const t = (lang: Lang): Dict => dict[lang];

export const productName = (p: Product, lang: Lang) => (lang === "en" && p.nameEn) || p.name;
export const productDescription = (p: Product, lang: Lang) => (lang === "en" && p.descriptionEn) || p.description;
