import { notFound } from "next/navigation";
import { GarmentArt } from "@/components/GarmentArt";
import { getProduct, products } from "@/lib/catalog";
import { money } from "@/lib/format";
import { BuyBox } from "./BuyBox";

export function generateStaticParams() {
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const p = getProduct((await params).slug);
  return { title: p ? `${p.name} | Baratô` : "Baratô" };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const p = getProduct((await params).slug);
  if (!p) notFound();

  return (
    <div className="detail">
      <div className="photo"><GarmentArt garment={p.garment} color={p.color} /></div>
      <div className="buy">
        <h1>{p.name}</h1>
        <div className="price">
          <b style={{ fontSize: 24 }}>{money(p.price)}</b>
          {p.oldPrice && <s>{money(p.oldPrice)}</s>}
        </div>
        <div className="small">no Pix ou parcelado no cartão</div>
        <p style={{ color: "var(--body)" }}>{p.description}</p>
        <BuyBox slug={p.slug} sizes={p.sizes} />
      </div>
    </div>
  );
}
