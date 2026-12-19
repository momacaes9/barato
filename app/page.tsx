import { ProductCard } from "@/components/ProductCard";
import { products } from "@/lib/catalog";
import { t } from "@/lib/i18n";
import { getLang } from "@/lib/lang";

export default async function Home() {
  const lang = await getLang();
  const d = t(lang);
  return (
    <>
      <section className="hero">
        <h1>{d.heroA} <em>{d.heroB}</em></h1>
        <p>{d.heroSub}</p>
        <div className="chips">
          {d.chips.map((c) => <span key={c} className="chip">{c}</span>)}
        </div>
      </section>

      <section id="loja" className="grid" aria-label={d.products}>
        {products.map((p) => <ProductCard key={p.slug} p={p} lang={lang} />)}
      </section>
    </>
  );
}
