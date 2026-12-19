import type { MetadataRoute } from "next";
import { products } from "@/lib/catalog";
import { baseUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = baseUrl();
  return [
    { url: `${base}/`, changeFrequency: "daily", priority: 1 },
    ...products.map((p) => ({ url: `${base}/produto/${p.slug}`, changeFrequency: "daily" as const, priority: 0.8 })),
    { url: `${base}/termos`, changeFrequency: "yearly" as const, priority: 0.2 },
    { url: `${base}/privacidade`, changeFrequency: "yearly" as const, priority: 0.2 },
  ];
}
