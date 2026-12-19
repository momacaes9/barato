import Link from "next/link";
import { GarmentArt } from "@/components/GarmentArt";
import { products } from "@/lib/catalog";
import { money } from "@/lib/format";

export default function Home() {
  return (
    <>
      <section className="hero">
        <h1>Roupa boa, <em>preço baixo.</em></h1>
        <p>Básicos que você usa toda semana, sem marca e sem exagero no preço. Pague no Pix ou no cartão.</p>
        <div className="chips">
          <span className="chip">Camisetas</span>
          <span className="chip">Moletons</span>
          <span className="chip">Calças</span>
          <span className="chip">Vestidos</span>
          <span className="chip">Acessórios</span>
        </div>
      </section>

      <section id="loja" className="grid" aria-label="Produtos">
        {products.map((p) => (
          <Link key={p.slug} href={`/produto/${p.slug}`} className="card">
            <div className="photo">
              <GarmentArt garment={p.garment} color={p.color} />
              {p.tag && <span className="badge">{p.tag}</span>}
            </div>
            <h3>{p.name}</h3>
            <div className="price">
              <b>{money(p.price)}</b>
              {p.oldPrice && <s>{money(p.oldPrice)}</s>}
            </div>
          </Link>
        ))}
      </section>
    </>
  );
}
