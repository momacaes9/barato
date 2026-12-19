"use client";
import { useState } from "react";
import { Icon } from "@/components/Icon";
import { MAX_QTY } from "@/lib/catalog";

type Labels = { size: string; colorLabel: string; pickColor: string; qty: string; less: string; more: string; buy: string; pickSize: string; opening: string; payError: string; perks: string[] };

export function BuyBox({ slug, sizes, colors = [], colorNames = colors, labels: l }: { slug: string; sizes: string[]; colors?: string[]; colorNames?: string[]; labels: Labels }) {
  const [size, setSize] = useState(sizes.length === 1 ? sizes[0] : "");
  const [qty, setQty] = useState(1);
  const [color, setColor] = useState(colors.length === 1 ? colors[0] : "");
  const ready = !!size && (!colors.length || !!color);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function buy() {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ slug, size, qty, ...(color ? { color } : {}) }),
      });
      const data = await res.json();
      if (!res.ok || !data.url) throw new Error(data.error ?? l.payError);
      window.location.assign(data.url);
    } catch (e) {
      setError(e instanceof Error ? e.message : l.payError);
      setLoading(false);
    }
  }

  return (
    <>
      {colors.length > 0 && (
        <>
          <div className="small">{l.colorLabel}{color ? `: ${colorNames[colors.indexOf(color)]}` : ""}</div>
          <div className="sizes">
            {colors.map((c, i) => (
              <button key={c} className="size chip-btn" aria-pressed={c === color} onClick={() => setColor(c)}>{colorNames[i]}</button>
            ))}
          </div>
        </>
      )}
      <div className="small">{l.size}</div>
      <div className="sizes">
        {sizes.map((s) => (
          <button key={s} className="size" aria-pressed={s === size} onClick={() => setSize(s)}>{s}</button>
        ))}
      </div>
      <div className="small">{l.qty}</div>
      <div className="qty">
        <button aria-label={l.less} onClick={() => setQty((q) => Math.max(1, q - 1))}>−</button>
        <span>{qty}</span>
        <button aria-label={l.more} onClick={() => setQty((q) => Math.min(MAX_QTY, q + 1))}>+</button>
      </div>
      <button className="btn" disabled={!ready || loading} onClick={buy}>
        {loading ? l.opening : !color && colors.length ? l.pickColor : size ? l.buy : l.pickSize}
      </button>
      {error && <div className="err" role="alert">{error}</div>}
      <ul className="perks">
        {l.perks.map((x, i) => <li key={x}><Icon name={(["zap", "package", "undo"] as const)[i] ?? "package"} />{x}</li>)}
      </ul>
    </>
  );
}
