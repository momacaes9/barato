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
};

export const SHIPPING_FLAT = 1990;
export const FREE_SHIPPING_FROM = 14900;
export const MAX_QTY = 5;

export const products: Product[] = [
  { slug: "cropped-canelado-branco", name: "Cropped canelado branco", description: "Malha canelada com elastano, alcinha regulável. A peça mais pedida do verão.", price: 3490, oldPrice: 4990, garment: "camiseta", color: "#FAF7F2", sizes: ["P", "M", "G"], tag: "Em alta" },
  { slug: "shorts-cargo-verde", name: "Shorts cargo verde-musgo", description: "Sarja leve, bolsos laterais e cós com passante. Tendência forte de 2026.", price: 5990, garment: "bermuda", color: "#5E6B45", sizes: ["36", "38", "40", "42"], tag: "Em alta" },
  { slug: "calca-pantalona-linho-off", name: "Calça pantalona de linho", description: "Alfaiataria leve, cintura alta e perna ampla. Fresca para o calor.", price: 8990, oldPrice: 11990, garment: "calca", color: "#E9E1D3", sizes: ["36", "38", "40", "42", "44"] },
  { slug: "saida-de-praia-tule", name: "Saída de praia em tule", description: "Tule leve e transparente, amarração na frente. Vai do mar ao bar.", price: 4990, garment: "vestido", color: "#F2C9B5", sizes: ["Único"], tag: "Verão" },
  { slug: "camiseta-basica-off-white", name: "Camiseta básica off-white", description: "Algodão 100%, gola careca, caimento reto. A peça que combina com tudo.", price: 3990, oldPrice: 5990, garment: "camiseta", color: "#F3EEE6", sizes: ["P", "M", "G", "GG"], tag: "Mais vendida" },
  { slug: "camiseta-oversized-preta", name: "Camiseta oversized preta", description: "Modelagem ampla, ombro caído, malha encorpada.", price: 4990, garment: "camiseta", color: "#2A2A2A", sizes: ["P", "M", "G", "GG"] },
  { slug: "moletom-canguru-areia", name: "Moletom canguru areia", description: "Moletom flanelado por dentro, capuz com cordão e bolso canguru.", price: 8990, oldPrice: 12990, garment: "moletom", color: "#D9C3A5", sizes: ["P", "M", "G", "GG"], tag: "Novo" },
  { slug: "moletom-verde-oliva", name: "Moletom verde-oliva", description: "Gola careca, punhos canelados, toque macio.", price: 7990, garment: "moletom", color: "#6B7A4B", sizes: ["P", "M", "G"] },
  { slug: "calca-cargo-bege", name: "Calça cargo bege", description: "Sarja leve, bolsos laterais e barra com regulagem.", price: 9990, garment: "calca", color: "#C9B38C", sizes: ["36", "38", "40", "42", "44"] },
  { slug: "bermuda-linho-azul", name: "Bermuda de linho azul", description: "Linho misto, cós com elástico. Feita para o calor.", price: 5990, garment: "bermuda", color: "#7DA0C4", sizes: ["P", "M", "G", "GG"] },
  { slug: "vestido-midi-terracota", name: "Vestido midi terracota", description: "Viscose fluida, alças finas e fenda lateral.", price: 8490, oldPrice: 10990, garment: "vestido", color: "#C2603F", sizes: ["P", "M", "G"], tag: "Novo" },
  { slug: "bone-aba-curva-preto", name: "Boné aba curva preto", description: "Sarja de algodão, fecho regulável. Sem estampa, sem logo.", price: 2990, garment: "bone", color: "#222222", sizes: ["Único"] },
];

export function getProduct(slug: string): Product | undefined {
  return products.find((p) => p.slug === slug);
}

export function shippingFor(subtotal: number): number {
  return subtotal >= FREE_SHIPPING_FROM ? 0 : SHIPPING_FLAT;
}
