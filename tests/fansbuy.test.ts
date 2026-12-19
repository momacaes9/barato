import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { normalizeSize, parseFansbuy } from "@/lib/fansbuy";
import { colorPt } from "@/lib/colors";
import { buildSessionParams, CheckoutError } from "@/lib/checkout";
import { products } from "@/lib/catalog";

describe("Fansbuy page parser", () => {
  const html = readFileSync("tests/fixtures/fansbuy-920848454339.html", "utf8");
  const it1 = parseFansbuy(html, "https://fansbuy.com/item-1688-920848454339.html")!;

  it("reads title, price, gallery photos, sizes and colors", () => {
    expect(it1.title).toMatch(/^Xinjiang Cotton 320g/);
    expect(it1.priceCny).toBe(21.07);
    expect(it1.images.length).toBeGreaterThanOrEqual(2);
    expect(it1.images.every((u) => u.startsWith("https://cbu01.alicdn.com/"))).toBe(true);
    expect(it1.sizes).toEqual(["S", "M", "L", "XL", "2XL", "3XL"]);
    expect(it1.colors).toContain("black");
  });

  it("rejects foreign image hosts and bad urls", () => {
    expect(parseFansbuy('<div class="thumblist"><img src="https://evil.com/a.jpg"></div>', "https://fansbuy.com/item-1688-1.html")).toBeNull();
    expect(parseFansbuy(html, "https://fansbuy.com/other")).toBeNull();
  });

  it("normalizes sizes and translates colors", () => {
    expect(normalizeSize("Xl [recommended 70-80kg]")).toBe("XL");
    expect(normalizeSize("XXXXS recommends 5kg")).toBeNull();
    expect(colorPt("Army green")).toBe("Verde-oliva");
    expect(colorPt("Heather gray")).toBe("Cinza mescla");
  });
});

describe("checkout with colors", () => {
  const p = products.find((x) => x.colors?.length)!;
  it("requires one of the product's colors and puts it on the order", () => {
    expect(() => buildSessionParams({ slug: p.slug, size: p.sizes[0], qty: 1 }, "https://x")).toThrow(CheckoutError);
    expect(() => buildSessionParams({ slug: p.slug, size: p.sizes[0], qty: 1, color: "Roxo neon" }, "https://x")).toThrow(CheckoutError);
    const s = buildSessionParams({ slug: p.slug, size: p.sizes[0], qty: 1, color: p.colors![0] }, "https://x");
    expect(s.metadata).toMatchObject({ color: p.colors![0] });
    expect(s.line_items![0].price_data!.product_data!.name).toContain(p.colors![0]);
  });
});
