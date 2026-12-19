// Pure helpers for turning JD product data into Baratô products. Used by scripts/sync-jd.ts and tested.
import type { Garment, Product } from "./catalog";

export type JdSku = { sku: string; garment: Garment; markup?: number };

export type RawItem = Record<string, unknown>;

export type NormalizedItem = {
  sku: string;
  title: string;
  priceCny: number;
  images: string[];
  url: string;
  sizes: string[];
};

// Brands and replica keywords (Latin and Chinese). Anything matching is skipped: Baratô sells unbranded items only.
const BLOCK = [
  "nike", "adidas", "puma", "gucci", "prada", "louis", "vuitton", "lv ", "chanel", "dior", "balenciaga", "supreme",
  "zara", "shein", "uniqlo", "levi", "lacoste", "ralph", "tommy", "calvin", "burberry", "fendi", "versace", "hermes",
  "new balance", "north face", "champion", "fila", "converse", "vans", "stussy", "off-white", "moncler", "polo",
  "耐克", "阿迪达斯", "古驰", "普拉达", "香奈儿", "迪奥", "巴黎世家", "优衣库", "李维斯", "拉夫劳伦", "博柏利",
  "同款", "高仿", "复刻", "原单", "大牌", "仿", "a货",
];

export function isBranded(text: string): boolean {
  const t = ` ${text.toLowerCase()} `;
  return BLOCK.some((w) => t.includes(w));
}

const pick = (o: RawItem, keys: string[]): unknown => {
  for (const k of keys) if (o[k] !== undefined && o[k] !== null && o[k] !== "") return o[k];
  return undefined;
};

function toNumber(v: unknown): number {
  if (typeof v === "number") return v;
  if (typeof v === "string") return Number(v.replace(/[^\d.]/g, "")) || 0;
  if (v && typeof v === "object") return toNumber(pick(v as RawItem, ["value", "price", "p", "amount"]));
  return 0;
}

function toImage(v: unknown): string | null {
  const s = typeof v === "string" ? v : v && typeof v === "object" ? (pick(v as RawItem, ["url", "src", "image"]) as string) : "";
  if (!s) return null;
  const url = s.startsWith("//") ? `https:${s}` : s.replace(/^http:/, "https:");
  return /^https:\/\/[a-z0-9.-]*360buyimg\.com\//i.test(url) ? url : null;
}

/** Accepts the slightly different shapes JD data providers return. */
export function normalizeItem(raw: RawItem): NormalizedItem | null {
  const sku = String(pick(raw, ["skuId", "sku", "sku_id", "itemId", "item_id", "id"]) ?? "");
  const title = String(pick(raw, ["title", "name", "productName", "skuName"]) ?? "").trim();
  const priceCny = toNumber(pick(raw, ["price", "jdPrice", "salePrice", "currentPrice", "p"]));
  const imgSrc = pick(raw, ["images", "imageUrls", "image_urls", "imageList", "pics", "mainImages", "image", "imageUrl"]);
  const images = (Array.isArray(imgSrc) ? imgSrc : [imgSrc]).map(toImage).filter((x): x is string => !!x).slice(0, 5);
  const sizeSrc = pick(raw, ["sizes", "sizeList", "size"]);
  const sizes = Array.isArray(sizeSrc) ? sizeSrc.map(String).filter(Boolean).slice(0, 8) : [];
  if (!/^\d{5,20}$/.test(sku) || !title || priceCny <= 0) return null;
  return { sku, title, priceCny, images, url: `https://item.jd.com/${sku}.html`, sizes };
}

/** CNY cost -> BRL retail in centavos, ending in ,90. Includes shipping and fees in the markup. */
export function retailPrice(priceCny: number, brlPerCny: number, markup = 2.2): number {
  const reais = Math.max(29, Math.ceil(priceCny * brlPerCny * markup));
  return reais * 100 - 10;
}

export function slugify(text: string, sku: string): string {
  const base = text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 50);
  return `${base || "peca"}-${sku.slice(-6)}`;
}

const DEFAULT_SIZES: Record<Garment, string[]> = {
  camiseta: ["P", "M", "G", "GG"],
  moletom: ["P", "M", "G", "GG"],
  calca: ["36", "38", "40", "42", "44"],
  bermuda: ["P", "M", "G", "GG"],
  vestido: ["P", "M", "G"],
  bone: ["Único"],
};

export type Copy = { name: string; description: string; nameEn: string; descriptionEn: string; color?: string };

export function toProduct(item: NormalizedItem, cfg: JdSku, copy: Copy, brlPerCny: number): Product {
  return {
    slug: slugify(copy.name, item.sku),
    name: copy.name,
    description: copy.description,
    nameEn: copy.nameEn,
    descriptionEn: copy.descriptionEn,
    price: retailPrice(item.priceCny, brlPerCny, cfg.markup),
    garment: cfg.garment,
    color: /^#[0-9a-f]{6}$/i.test(copy.color ?? "") ? copy.color! : "#D9D2C7",
    sizes: DEFAULT_SIZES[cfg.garment],
    images: item.images,
    tag: "Novo",
  };
}
