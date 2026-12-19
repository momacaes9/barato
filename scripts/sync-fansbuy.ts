/**
 * Fansbuy -> catalog. Reads each product page listed in data/fansbuy-items.json and writes real photos, sizes,
 * colors and BRL prices to data/fansbuy-products.json, plus the Fansbuy link for each order to data/suppliers-fansbuy.json.
 *
 *   npx tsx scripts/sync-fansbuy.ts                 # renders pages with Playwright (GitHub Actions)
 *   npx tsx scripts/sync-fansbuy.ts --from-dir DIR  # uses saved pages DIR/<id>.html
 *
 * Pricing env (lib/jd.ts priceFor): BRL_PER_CNY (default 0.80), MARGIN_PCT, FANSBUY_SHIPPING_CNY_PER_KG, ...
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import type { Garment, Product } from "../lib/catalog";
import { colorPt, titleCase } from "../lib/colors";
import { parseFansbuy } from "../lib/fansbuy";
import { cleanText, DEFAULT_PRICING, isBranded, priceFor, slugify, type Pricing } from "../lib/jd";

type Item = { url: string; garment: Garment; weightKg?: number; name: string; nameEn: string; description: string; descriptionEn: string; tag?: string; marginPct?: number };

async function render(urls: string[]): Promise<Map<string, string>> {
  const { chromium } = await import("playwright");
  const browser = await chromium.launch();
  const out = new Map<string, string>();
  for (const url of urls) {
    const page = await browser.newPage();
    try {
      await page.goto(url, { waitUntil: "networkidle", timeout: 60_000 });
      await page.waitForSelector(".thumblist img", { timeout: 20_000 }).catch(() => {});
      out.set(url, await page.content());
    } catch (e) {
      console.log(`skip ${url}: ${(e as Error).message}`);
    } finally {
      await page.close();
    }
  }
  await browser.close();
  return out;
}

async function main() {
  const items = JSON.parse(readFileSync("data/fansbuy-items.json", "utf8")) as Item[];
  const dirArg = process.argv.indexOf("--from-dir");
  const pages = new Map<string, string>();
  if (dirArg > 0) {
    const dir = process.argv[dirArg + 1];
    for (const it of items) {
      const id = it.url.match(/-(\d+)\.html/)?.[1];
      if (id && existsSync(`${dir}/${id}.html`)) pages.set(it.url, readFileSync(`${dir}/${id}.html`, "utf8"));
    }
  } else {
    for (const [k, v] of await render(items.map((i) => i.url))) pages.set(k, v);
  }

  const env = (k: string, d: number) => (process.env[k] ? Number(process.env[k]) : d);
  const pricing: Pricing = {
    brlPerCny: env("BRL_PER_CNY", 0.8),
    shippingCnyPerKg: env("FANSBUY_SHIPPING_CNY_PER_KG", DEFAULT_PRICING.shippingCnyPerKg),
    minWeightKg: env("FANSBUY_MIN_WEIGHT_KG", DEFAULT_PRICING.minWeightKg),
    serviceFeePct: env("FANSBUY_SERVICE_FEE_PCT", DEFAULT_PRICING.serviceFeePct),
    importTaxPct: env("IMPORT_TAX_PCT", DEFAULT_PRICING.importTaxPct),
    paymentFeePct: env("PAYMENT_FEE_PCT", DEFAULT_PRICING.paymentFeePct),
    marginPct: env("MARGIN_PCT", DEFAULT_PRICING.marginPct),
  };

  const previous: Product[] = existsSync("data/fansbuy-products.json") ? JSON.parse(readFileSync("data/fansbuy-products.json", "utf8")) : [];
  const products: Product[] = [];
  const suppliers: Record<string, { url: string; costCny: number; breakdown: unknown }> = {};
  for (const it of items) {
    const html = pages.get(it.url);
    const parsed = html ? parseFansbuy(html, it.url) : null;
    const slug = slugify(it.name, parsed?.id ?? it.url.replace(/\D/g, ""));
    if (!parsed) {
      const old = previous.find((p) => p.slug === slug); // page down today: keep yesterday's data
      if (old) products.push(old);
      console.log(`${it.url}: not read${old ? ", kept previous" : ""}`);
      continue;
    }
    if (isBranded(parsed.title)) { console.log(`skip ${it.url}: brand or replica words`); continue; }
    const b = priceFor(parsed.priceCny, it.weightKg, { ...pricing, marginPct: it.marginPct ?? pricing.marginPct });
    // One entry per Portuguese color, so the customer never sees the same color twice.
    const pairs = new Map<string, string>();
    for (const c of parsed.colors) {
      const en = titleCase(cleanText(c, 30));
      if (en && !pairs.has(colorPt(en))) pairs.set(colorPt(en), en);
    }
    const colorsPt = [...pairs.keys()];
    const colorsEn = [...pairs.values()];
    products.push({
      slug,
      name: cleanText(it.name, 60),
      nameEn: cleanText(it.nameEn, 60),
      description: cleanText(it.description, 160),
      descriptionEn: cleanText(it.descriptionEn, 160),
      price: Math.round(b.priceBrl * 100),
      garment: it.garment,
      color: "#D9D2C7",
      sizes: parsed.sizes.length ? parsed.sizes : ["Único"],
      colors: colorsPt.length ? colorsPt : undefined,
      colorsEn: colorsEn.length ? colorsEn : undefined,
      images: parsed.images,
      tag: it.tag,
    });
    suppliers[slug] = { url: parsed.url, costCny: parsed.priceCny, breakdown: b };
  }
  writeFileSync("data/fansbuy-products.json", JSON.stringify(products, null, 2) + "\n");
  writeFileSync("data/suppliers-fansbuy.json", JSON.stringify(suppliers, null, 2) + "\n");
  console.log(`fansbuy: ${products.length}/${items.length} products at R$ ${pricing.brlPerCny}/CNY`);
}

main().catch((e) => { console.error(e.message); process.exit(1); });
