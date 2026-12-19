"use client";
import { useState, type ReactNode } from "react";
import type { Garment } from "@/lib/catalog";

// Chip order matches d.chips: all, then one garment group per chip.
const groups: (Garment[] | null)[] = [null, ["camiseta"], ["moletom"], ["calca"], ["bermuda"], ["vestido"], ["bone"]];

export function Shop({ label, chips, empty, items }: { label: string; chips: string[]; empty: string; items: { garment: Garment; node: ReactNode }[] }) {
  const [active, setActive] = useState(0);
  const counts = groups.map((g) => (g ? items.filter((i) => g.includes(i.garment)).length : items.length));
  const shown = items.filter((i) => !groups[active] || groups[active]!.includes(i.garment));
  return (
    <section id="loja" aria-label={label}>
      <div className="chips" role="toolbar" aria-label={label}>
        {chips.map((c, i) => counts[i] > 0 && (
          <button key={c} type="button" className="chip" aria-pressed={i === active} onClick={() => setActive(i)}>
            {c} <span className="chip-n">{counts[i]}</span>
          </button>
        ))}
      </div>
      {shown.length ? <div className="grid">{shown.map((i) => i.node)}</div> : <p className="small">{empty}</p>}
    </section>
  );
}
