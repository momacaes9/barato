import { notFound } from "next/navigation";
import { ProductImage } from "@/components/ProductImage";
import { SaveButton } from "@/components/SaveButton";
import { getProduct } from "@/lib/catalog";
import { money } from "@/lib/format";
import { productDescription, productName, t } from "@/lib/i18n";
import { getLang } from "@/lib/lang";
import { baseUrl } from "@/lib/site";
import { BuyBox } from "./BuyBox";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const p = getProduct((await params).slug);
  if (!p) return { title: "Baratô" };
  const lang = await getLang();
  return {
    title: productName(p, lang),
    description: `${productDescription(p, lang)} ${money(p.price)} no Pix ou cartão.`.trim(),
    alternates: { canonical: `/produto/${p.slug}` },
    openGraph: { images: p.images?.length ? [p.images[0]] : ["/brand/logo.png"] },
  };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const p = getProduct((await params).slug);
  if (!p) notFound();
  const lang = await getLang();
  const d = t(lang);
  const name = productName(p, lang);
  const extra = (p.images ?? []).slice(1, 5);

  // Product structured data: lets Google show price and stock in search results.
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name,
    description: productDescription(p, lang),
    image: p.images?.length ? p.images : [`${baseUrl()}/brand/logo.png`],
    sku: p.slug,
    offers: {
      "@type": "Offer",
      price: (p.price / 100).toFixed(2),
      priceCurrency: "BRL",
      availability: "https://schema.org/InStock",
      url: `${baseUrl()}/produto/${p.slug}`,
    },
  };

  return (
    <div className="detail">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <div>
        <div className="photo">
          <ProductImage product={p} alt={name} eager />
          <SaveButton slug={p.slug} labels={{ save: d.save, unsave: d.unsave }} />
        </div>
        {extra.length > 0 && (
          <div className="thumbs">
            {extra.map((src, i) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={src} src={src} alt={`${name} ${i + 2}`} loading="lazy" referrerPolicy="no-referrer" />
            ))}
          </div>
        )}
      </div>
      <div className="buy">
        <h1>{name}</h1>
        <div className="price">
          <b style={{ fontSize: 24 }}>{money(p.price)}</b>
          {p.oldPrice && <s>{money(p.oldPrice)}</s>}
        </div>
        <div className="small">{d.pixOrCard}</div>
        <p style={{ color: "var(--body)" }}>{productDescription(p, lang)}</p>
        <BuyBox
          slug={p.slug}
          sizes={p.sizes}
          labels={{ size: d.size, qty: d.qty, less: d.less, more: d.more, buy: d.buy, pickSize: d.pickSize, opening: d.opening, payError: d.payError, perks: d.perks }}
        />
      </div>
    </div>
  );
}
