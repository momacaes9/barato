import { products } from "@/lib/catalog";
import { t } from "@/lib/i18n";
import { langOf, type LangParams } from "@/lib/lang";
import { SavedList } from "./SavedList";
import { ProductCard } from "@/components/ProductCard";

export const metadata = { title: "Salvos | Baratô" };

export default async function Saved({ params }: { params: LangParams }) {
  const lang = await langOf(params);
  const d = t(lang);
  // Cards render on the server; the client list only decides which ones to show.
  const cards = Object.fromEntries(products.map((p) => [p.slug, <ProductCard key={p.slug} p={p} lang={lang} />]));
  return (
    <section className="legal" style={{ maxWidth: "none" }}>
      <h1>{d.savedTitle}</h1>
      <p className="small">{d.savedNote}</p>
      <SavedList cards={cards} empty={d.savedEmpty} />
    </section>
  );
}
