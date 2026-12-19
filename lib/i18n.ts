import type { Product } from "./catalog";

export type Lang = "pt" | "en";
export const LANGS: Lang[] = ["pt", "en"];
export const isLang = (v: unknown): v is Lang => v === "pt" || v === "en";

const dict = {
  pt: {
    promo: (free: string) => `Frete grátis acima de ${free} · Pix ou cartão parcelado`,
    shop: "Loja", delivery: "Entrega", returns: "Trocas", saved: "Salvos",
    heroA: "Roupa boa,", heroB: "preço baixo.",
    heroSub: "Básicos que você usa toda semana, sem marca e sem exagero no preço. Pague no Pix ou no cartão.",
    chips: ["Camisetas", "Moletons", "Calças", "Vestidos", "Acessórios"],
    products: "Produtos", pixOrCard: "no Pix ou parcelado no cartão",
    size: "Tamanho", qty: "Quantidade", less: "Menos", more: "Mais",
    buy: "Comprar agora", pickSize: "Escolha um tamanho", opening: "Abrindo pagamento…", payError: "Erro ao abrir o pagamento",
    perks: ["⚡ Pix aprovado na hora", "📦 Entrega em 15 a 30 dias úteis com rastreio", "↩︎ 7 dias para desistir após receber"],
    save: "Salvar", unsave: "Remover dos salvos",
    savedTitle: "Seus salvos", savedEmpty: "Você ainda não salvou nada. Toque no ♡ de uma peça para guardar aqui.",
    savedNote: "Ficam guardados neste aparelho.",
    privacy: "Privacidade", terms: "Termos e trocas", backToShop: "Continuar comprando →",
    tags: { "Em alta": "Em alta", Novo: "Novo", "Mais vendida": "Mais vendida", Verão: "Verão" } as Record<string, string>,
  },
  en: {
    promo: (free: string) => `Free shipping over ${free} · Pix or card in installments`,
    shop: "Shop", delivery: "Delivery", returns: "Returns", saved: "Saved",
    heroA: "Good clothes,", heroB: "low prices.",
    heroSub: "Everyday basics, no logos and no inflated prices. Pay with Pix or card.",
    chips: ["T-shirts", "Sweatshirts", "Pants", "Dresses", "Accessories"],
    products: "Products", pixOrCard: "with Pix or card in installments",
    size: "Size", qty: "Quantity", less: "Less", more: "More",
    buy: "Buy now", pickSize: "Pick a size", opening: "Opening checkout…", payError: "Could not open checkout",
    perks: ["⚡ Pix approved instantly", "📦 Delivery in 15-30 business days with tracking", "↩︎ 7 days to return after delivery"],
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
