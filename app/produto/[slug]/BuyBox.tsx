"use client";
import { useState } from "react";
import { MAX_QTY } from "@/lib/catalog";

export function BuyBox({ slug, sizes }: { slug: string; sizes: string[] }) {
  const [size, setSize] = useState(sizes.length === 1 ? sizes[0] : "");
  const [qty, setQty] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function buy() {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ slug, size, qty }),
      });
      const data = await res.json();
      if (!res.ok || !data.url) throw new Error(data.error ?? "Erro ao abrir o pagamento");
      window.location.assign(data.url);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erro ao abrir o pagamento");
      setLoading(false);
    }
  }

  return (
    <>
      <div className="small">Tamanho</div>
      <div className="sizes">
        {sizes.map((s) => (
          <button key={s} className="size" aria-pressed={s === size} onClick={() => setSize(s)}>{s}</button>
        ))}
      </div>
      <div className="small">Quantidade</div>
      <div className="qty">
        <button aria-label="Menos" onClick={() => setQty((q) => Math.max(1, q - 1))}>−</button>
        <span>{qty}</span>
        <button aria-label="Mais" onClick={() => setQty((q) => Math.min(MAX_QTY, q + 1))}>+</button>
      </div>
      <button className="btn" disabled={!size || loading} onClick={buy}>
        {loading ? "Abrindo pagamento…" : size ? "Comprar agora" : "Escolha um tamanho"}
      </button>
      {error && <div className="err" role="alert">{error}</div>}
      <ul className="perks">
        <li>⚡ Pix aprovado na hora</li>
        <li>📦 Entrega em 15 a 30 dias úteis com rastreio</li>
        <li>↩︎ 7 dias para desistir após receber</li>
      </ul>
    </>
  );
}
