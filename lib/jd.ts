// Pure helpers for turning JD product data into Baratô products. Used by scripts/sync-jd.ts and tested.
import type { Garment, Product } from "./catalog";

export type JdSku = { sku: string; garment: Garment; marginPct?: number };

export type RawItem = Record<string, unknown>;

export type NormalizedItem = {
  sku: string;
  title: string;
  brand: string;
  priceCny: number;
  weightKg?: number;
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
  // Masked prices like "¥3?.90" or "¥1**": unknown digits become 9 so we never price below cost.
  if (typeof v === "string") return Number(v.replace(/[?*xX＊]/g, "9").replace(/[^\d.]/g, "")) || 0;
  if (v && typeof v === "object") return toNumber(pick(v as RawItem, ["value", "price", "p", "amount"]));
  return 0;
}

function toImage(v: unknown): string | null {
  const s = typeof v === "string" ? v : v && typeof v === "object" ? (pick(v as RawItem, ["url", "src", "image"]) as string) : "";
  if (!s) return null;
  const url = s.startsWith("//") ? `https:${s}` : s.startsWith("jfs/") ? `https://img14.360buyimg.com/n0/${s}` : s.replace(/^http:/, "https:");
  return /^https:\/\/[a-z0-9.-]*360buyimg\.com\//i.test(url) ? url : null;
}

/** Accepts the slightly different shapes JD data providers return. */
export function normalizeItem(raw: RawItem): NormalizedItem | null {
  const sku = String(pick(raw, ["skuId", "sku", "sku_id", "itemId", "item_id", "id"]) ?? "");
  const title = String(pick(raw, ["title", "name", "productName", "skuName"]) ?? "").trim();
  const priceCny = toNumber(pick(raw, ["price", "jdPrice", "salePrice", "currentPrice", "maskedPrice", "p"]));
  const imgSrc = pick(raw, ["images", "imageUrls", "image_urls", "imageList", "pics", "mainImages", "mainImageUrl", "image", "imageUrl"]);
  const images = (Array.isArray(imgSrc) ? imgSrc : [imgSrc]).map(toImage).filter((x): x is string => !!x).slice(0, 5);
  const sizeSrc = pick(raw, ["sizes", "sizeList", "size"]);
  const sizes = Array.isArray(sizeSrc) ? sizeSrc.map(String).filter(Boolean).slice(0, 8) : [];
  if (!/^\d{5,20}$/.test(sku) || !title || priceCny <= 0) return null;
  const brand = String(pick(raw, ["brandName", "brand"]) ?? "").trim();
  const weightKg = toNumber(pick(raw, ["weightKg", "weight"])) || undefined;
  return { sku, title, brand, priceCny, weightKg, images, url: `https://item.jd.com/${sku}.html`, sizes };
}

export type Pricing = {
  brlPerCny: number;
  shippingCnyPerKg: number; // Fansbuy international shipping estimate, per kg
  minWeightKg: number; // shipping lines charge a minimum weight
  serviceFeePct: number; // Fansbuy service fee on the item price
  importTaxPct: number; // Brazilian import taxes, if you pay them for the customer
  paymentFeePct: number; // Stripe fee (card ~4%, Pix ~1.2%); use the card rate to be safe
  marginPct: number; // your profit as a share of the final price
};

export const DEFAULT_PRICING: Omit<Pricing, "brlPerCny"> = {
  shippingCnyPerKg: 110,
  minWeightKg: 0.3,
  serviceFeePct: 0.05,
  importTaxPct: 0,
  paymentFeePct: 0.04,
  marginPct: 0.25,
};

export type PriceBreakdown = { itemCny: number; feeCny: number; shippingCny: number; costBrl: number; priceBrl: number; profitBrl: number };

/**
 * Retail price in centavos ending in ,90:
 *   cost  = (JD price + Fansbuy fee + shipping by weight) in reais, plus import tax if you pay it
 *   price = cost / (1 - margin - payment fee)   -> the margin is real profit after Stripe's cut
 */
export function priceFor(priceCny: number, weightKg: number | undefined, p: Pricing): PriceBreakdown {
  const feeCny = priceCny * p.serviceFeePct;
  const shippingCny = Math.max(weightKg || 0.35, p.minWeightKg) * p.shippingCnyPerKg;
  const costBrl = (priceCny + feeCny + shippingCny) * p.brlPerCny * (1 + p.importTaxPct);
  const raw = costBrl / (1 - p.marginPct - p.paymentFeePct);
  const priceBrl = Math.max(29, Math.ceil(raw)) - 0.1;
  const r2 = (n: number) => Math.round(n * 100) / 100;
  return { itemCny: r2(priceCny), feeCny: r2(feeCny), shippingCny: r2(shippingCny), costBrl: r2(costBrl), priceBrl: r2(priceBrl), profitBrl: r2(priceBrl * (1 - p.paymentFeePct) - costBrl) };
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

/** Marketplace and model text is untrusted: strip markup, links, contacts and control chars, cap length. */
export function cleanText(v: unknown, max: number): string {
  return String(v ?? "")
    .replace(/<[^>]*>/g, " ")
    .replace(/\b(?:https?:\/\/|www\.)\S+/gi, " ")
    .replace(/\S+@\S+\.\S+/g, " ")
    .replace(/\+?\d[\d\s().-]{7,}\d/g, " ")
    .replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, max);
}

export function cleanCopy(c: Copy): Copy {
  return {
    name: cleanText(c.name, 60),
    description: cleanText(c.description, 160),
    nameEn: cleanText(c.nameEn, 60),
    descriptionEn: cleanText(c.descriptionEn, 160),
    color: c.color,
  };
}

export function toProduct(item: NormalizedItem, cfg: JdSku, raw: Copy, pricing: Pricing): Product {
  const copy = cleanCopy(raw);
  return {
    slug: slugify(copy.name, item.sku),
    name: copy.name,
    description: copy.description,
    nameEn: copy.nameEn,
    descriptionEn: copy.descriptionEn,
    price: Math.round(priceFor(item.priceCny, item.weightKg, { ...pricing, marginPct: cfg.marginPct ?? pricing.marginPct }).priceBrl * 100),
    garment: cfg.garment,
    color: /^#[0-9a-f]{6}$/i.test(copy.color ?? "") ? copy.color! : "#D9D2C7",
    sizes: DEFAULT_SIZES[cfg.garment],
    images: item.images,
    tag: "Novo",
  };
}

// Clothing keywords (Chinese) -> garment type. Used to keep only apparel from JD's daily deals.
const GARMENT_WORDS: [Garment, RegExp][] = [
  ["moletom", /卫衣|毛衣|针织衫|外套|夹克|开衫/],
  ["vestido", /连衣裙|半身裙|裙/],
  ["bermuda", /短裤|五分裤|沙滩裤/],
  ["calca", /长裤|牛仔裤|休闲裤|阔腿裤|运动裤|裤/],
  ["bone", /棒球帽|鸭舌帽|渔夫帽|帽/],
  ["camiseta", /T恤|短袖|长袖|衬衫|背心|吊带|上衣|polo/i],
];

export function garmentOf(title: string): Garment | null {
  for (const [g, re] of GARMENT_WORDS) if (re.test(title)) return g;
  return null;
}

/** Collects SKU ids from JD homepage deal cards (rows with skuIds) and product rows. */
export function skuIdsFromRows(rows: RawItem[]): string[] {
  const ids = new Set<string>();
  for (const r of rows) {
    for (const v of [r.skuId, ...(Array.isArray(r.skuIds) ? r.skuIds : [])]) {
      const s = String(v ?? "");
      if (/^\d{5,20}$/.test(s)) ids.add(s);
    }
  }
  return [...ids];
}
