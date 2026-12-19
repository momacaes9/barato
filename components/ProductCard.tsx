import Link from "next/link";
import type { Product } from "@/lib/catalog";
import { money } from "@/lib/format";
import { productName, t, type Lang } from "@/lib/i18n";
import { ProductImage } from "./ProductImage";
import { SaveButton } from "./SaveButton";

export function ProductCard({ p, lang }: { p: Product; lang: Lang }) {
  const d = t(lang);
  const name = productName(p, lang);
  return (
    <Link href={`/produto/${p.slug}`} className="card">
      <div className="photo">
        <ProductImage product={p} alt={name} />
        {p.tag && <span className="badge">{d.tags[p.tag] ?? p.tag}</span>}
        <SaveButton slug={p.slug} labels={{ save: d.save, unsave: d.unsave }} />
      </div>
      <h3>{name}</h3>
      <div className="price">
        <b>{money(p.price)}</b>
        {p.oldPrice && <s>{money(p.oldPrice)}</s>}
      </div>
    </Link>
  );
}
