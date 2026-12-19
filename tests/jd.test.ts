import { describe, expect, it } from "vitest";
import { isBranded, normalizeItem, retailPrice, slugify, toProduct } from "@/lib/jd";

describe("JD sync helpers", () => {
  it("normalizes different provider shapes and keeps only JD CDN photos", () => {
    const a = normalizeItem({ skuId: 100012345678, title: "纯棉T恤 女", price: "39.90", images: ["//img10.360buyimg.com/a.jpg", "https://evil.com/x.jpg"] });
    expect(a).toMatchObject({ sku: "100012345678", priceCny: 39.9, url: "https://item.jd.com/100012345678.html" });
    expect(a!.images).toEqual(["https://img10.360buyimg.com/a.jpg"]);

    const b = normalizeItem({ id: "100099999999", name: "短裤", jdPrice: { value: 25 }, imageUrl: "http://img14.360buyimg.com/b.jpg" });
    expect(b!.priceCny).toBe(25);
    expect(b!.images[0]).toMatch(/^https:/);
  });

  it("rejects incomplete items", () => {
    expect(normalizeItem({ title: "x", price: 10 })).toBeNull();
    expect(normalizeItem({ skuId: "100012345678", title: "x", price: 0 })).toBeNull();
  });

  it("blocks brands and replica keywords in Latin and Chinese", () => {
    expect(isBranded("Camiseta Nike dri-fit")).toBe(true);
    expect(isBranded("耐克同款短袖")).toBe(true);
    expect(isBranded("高仿 卫衣")).toBe(true);
    expect(isBranded("纯棉宽松短袖T恤")).toBe(false);
  });

  it("prices in reais ending in ,90 with a floor", () => {
    expect(retailPrice(30, 0.75, 2.2)).toBe(4990); // 30*0.75*2.2 = 49.5 -> R$ 50 -> 49,90
    expect(retailPrice(1, 0.75)).toBe(2890); // floor R$ 29
  });

  it("builds a product with a stable slug", () => {
    expect(slugify("Camiseta Básica Off-White!", "100012345678")).toBe("camiseta-basica-off-white-345678");
    const item = normalizeItem({ skuId: "100012345678", title: "t", price: 30, images: ["//img1.360buyimg.com/a.jpg"] })!;
    const p = toProduct(item, { sku: item.sku, garment: "camiseta" }, { name: "Camiseta lisa", description: "d", nameEn: "Plain tee", descriptionEn: "d" }, 0.75);
    expect(p).toMatchObject({ slug: "camiseta-lisa-345678", price: 4990, sizes: ["P", "M", "G", "GG"], images: ["https://img1.360buyimg.com/a.jpg"] });
  });
});

describe("JD scraper actor shape", () => {
  it("reads masked prices conservatively, brand and image paths", async () => {
    const { normalizeItem, garmentOf, skuIdsFromRows } = await import("@/lib/jd");
    const it = normalizeItem({ skuId: "100012043978", title: "纯棉短袖T恤", brandName: "某某", maskedPrice: "¥3?.90", imageUrls: ["jfs/t1/1/a.jpg", "https://img11.360buyimg.com/n1/b.jpg"] })!;
    expect(it.priceCny).toBe(39.9);
    expect(it.brand).toBe("某某");
    expect(it.images).toEqual(["https://img14.360buyimg.com/n0/jfs/t1/1/a.jpg", "https://img11.360buyimg.com/n1/b.jpg"]);
    expect(garmentOf("女士纯棉短袖T恤")).toBe("camiseta");
    expect(garmentOf("高腰阔腿裤")).toBe("calca");
    expect(garmentOf("蓝牙耳机")).toBeNull();
    expect(skuIdsFromRows([{ skuIds: ["100012043978", "x"] }, { skuId: "100099999999" }])).toEqual(["100012043978", "100099999999"]);
  });
});

describe("untrusted copy", () => {
  it("strips markup, links, contacts and caps length", async () => {
    const { cleanText } = await import("@/lib/jd");
    expect(cleanText('<img src=x onerror=alert(1)>Camiseta <b>lisa</b> visite https://evil.co ou zap +55 11 98888-7777 a@b.com', 60)).toBe("Camiseta lisa visite ou zap");
    expect(cleanText("x".repeat(500), 60)).toHaveLength(60);
    expect(cleanText("a\u202eb\u0007c", 10)).toBe("abc");
  });
});
