// Public catalog. Prices are in centavos (BRL). The server always re-reads prices from here,
// never from the browser, so nobody can change what they pay.

export type Garment = "camiseta" | "moletom" | "calca" | "bermuda" | "vestido" | "bone";

export type Product = {
  slug: string;
  name: string;
  description: string;
  price: number; // centavos
  oldPrice?: number;
  garment: Garment;
  color: string; // hex used by the illustration
  sizes: string[];
  tag?: string;
  nameEn?: string;
  descriptionEn?: string;
  images?: string[]; // real photos (e.g. synced from JD); illustration is the fallback
  colors?: string[]; // when present, the customer must pick one (Portuguese labels)
  colorsEn?: string[]; // same order as colors
};

export const SHIPPING_FLAT = 1990;
export const FREE_SHIPPING_FROM = 14900;
export const MAX_QTY = 5;

import synced from "@/data/products.json";
import fansbuy from "@/data/fansbuy-products.json";

const curated: Product[] = [
  { slug: "cropped-canelado-branco", nameEn: "White ribbed crop top", descriptionEn: "Ribbed stretch knit, adjustable straps. The most wanted piece of the summer.", name: "Cropped canelado branco", description: "Malha canelada com elastano, alcinha regulável. A peça mais pedida do verão.", price: 3490, garment: "camiseta", color: "#FAF7F2", sizes: ["P", "M", "G"], tag: "Em alta" },
  { slug: "shorts-cargo-verde", nameEn: "Moss green cargo shorts", descriptionEn: "Light twill, side pockets and belt loops. A strong 2026 trend.", name: "Shorts cargo verde-musgo", description: "Sarja leve, bolsos laterais e cós com passante. Tendência forte de 2026.", price: 5990, garment: "bermuda", color: "#5E6B45", sizes: ["36", "38", "40", "42"], tag: "Em alta" },
  { slug: "calca-pantalona-linho-off", nameEn: "Linen wide-leg trousers", descriptionEn: "Light tailoring, high waist and wide leg. Cool in the heat.", name: "Calça pantalona de linho", description: "Alfaiataria leve, cintura alta e perna ampla. Fresca para o calor.", price: 8990, garment: "calca", color: "#E9E1D3", sizes: ["36", "38", "40", "42", "44"] },
  { slug: "saida-de-praia-tule", nameEn: "Tulle beach cover-up", descriptionEn: "Light sheer tulle with a front tie. From the beach to the bar.", name: "Saída de praia em tule", description: "Tule leve e transparente, amarração na frente. Vai do mar ao bar.", price: 4990, garment: "vestido", color: "#F2C9B5", sizes: ["Único"], tag: "Verão" },
  { slug: "camiseta-basica-off-white", nameEn: "Off-white basic tee", descriptionEn: "100% cotton, crew neck, straight fit. Goes with everything.", name: "Camiseta básica off-white", description: "Algodão 100%, gola careca, caimento reto. A peça que combina com tudo.", price: 3990, garment: "camiseta", color: "#F3EEE6", sizes: ["P", "M", "G", "GG"] },
  { slug: "camiseta-oversized-preta", nameEn: "Black oversized tee", descriptionEn: "Relaxed fit, dropped shoulders, heavyweight knit.", name: "Camiseta oversized preta", description: "Modelagem ampla, ombro caído, malha encorpada.", price: 4990, garment: "camiseta", color: "#2A2A2A", sizes: ["P", "M", "G", "GG"] },
  { slug: "moletom-canguru-areia", nameEn: "Sand hoodie", descriptionEn: "Brushed fleece inside, drawstring hood and kangaroo pocket.", name: "Moletom canguru areia", description: "Moletom flanelado por dentro, capuz com cordão e bolso canguru.", price: 8990, garment: "moletom", color: "#D9C3A5", sizes: ["P", "M", "G", "GG"], tag: "Novo" },
  { slug: "moletom-verde-oliva", nameEn: "Olive sweatshirt", descriptionEn: "Crew neck, ribbed cuffs, soft touch.", name: "Moletom verde-oliva", description: "Gola careca, punhos canelados, toque macio.", price: 7990, garment: "moletom", color: "#6B7A4B", sizes: ["P", "M", "G"] },
  { slug: "calca-cargo-bege", nameEn: "Beige cargo pants", descriptionEn: "Light twill, side pockets and adjustable hem.", name: "Calça cargo bege", description: "Sarja leve, bolsos laterais e barra com regulagem.", price: 9990, garment: "calca", color: "#C9B38C", sizes: ["36", "38", "40", "42", "44"] },
  { slug: "bermuda-linho-azul", nameEn: "Blue linen shorts", descriptionEn: "Linen blend, elastic waist. Made for the heat.", name: "Bermuda de linho azul", description: "Linho misto, cós com elástico. Feita para o calor.", price: 5990, garment: "bermuda", color: "#7DA0C4", sizes: ["P", "M", "G", "GG"] },
  { slug: "vestido-midi-terracota", nameEn: "Terracotta midi dress", descriptionEn: "Flowy viscose, thin straps and side slit.", name: "Vestido midi terracota", description: "Viscose fluida, alças finas e fenda lateral.", price: 8490, garment: "vestido", color: "#C2603F", sizes: ["P", "M", "G"], tag: "Novo" },
  { slug: "bone-aba-curva-preto", nameEn: "Black curved-brim cap", descriptionEn: "Cotton twill, adjustable strap. No print, no logo.", name: "Boné aba curva preto", description: "Sarja de algodão, fecho regulável. Sem estampa, sem logo.", price: 2990, garment: "bone", color: "#222222", sizes: ["Único"] },
];

// Real products synced from JD by scripts/sync-jd.mjs (see .github/workflows/sync-products.yml).
// Fansbuy items (real photos) and JD items. The drawn placeholders only show when there is nothing real yet.
const real: Product[] = [...(fansbuy as Product[]), ...(synced as Product[])];
export const products: Product[] = real.length ? real : curated;

export function getProduct(slug: string): Product | undefined {
  return products.find((p) => p.slug === slug);
}

export function shippingFor(subtotal: number): number {
  return subtotal >= FREE_SHIPPING_FROM ? 0 : SHIPPING_FLAT;
}
