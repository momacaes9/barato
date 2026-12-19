import type { Product } from "@/lib/catalog";
import { GarmentArt } from "./GarmentArt";

/** Real photo when the product has one (synced from JD), drawn illustration otherwise. */
export function ProductImage({ product, alt, eager = false }: { product: Product; alt: string; eager?: boolean }) {
  const src = product.images?.[0];
  if (!src) return <GarmentArt garment={product.garment} color={product.color} />;
  // eslint-disable-next-line @next/next/no-img-element
  return <img className="art photo-img" src={src} alt={alt} loading={eager ? "eager" : "lazy"} referrerPolicy="no-referrer" />;
}
