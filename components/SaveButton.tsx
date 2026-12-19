"use client";
import { useEffect, useState } from "react";

const KEY = "barato:saved";

export function readSaved(): string[] {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(v) ? v.filter((x) => typeof x === "string").slice(0, 200) : [];
  } catch {
    return [];
  }
}

function writeSaved(list: string[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(list));
    window.dispatchEvent(new Event("barato:saved"));
  } catch {
    /* storage blocked: saving just won't persist */
  }
}

export function useSaved() {
  const [saved, setSaved] = useState<string[]>([]);
  useEffect(() => {
    const sync = () => setSaved(readSaved());
    sync();
    window.addEventListener("barato:saved", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("barato:saved", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);
  const toggle = (slug: string) => {
    const cur = readSaved();
    writeSaved(cur.includes(slug) ? cur.filter((s) => s !== slug) : [slug, ...cur]);
  };
  return { saved, toggle };
}

export function SaveButton({ slug, labels }: { slug: string; labels: { save: string; unsave: string } }) {
  const { saved, toggle } = useSaved();
  const on = saved.includes(slug);
  return (
    <button
      className="heart"
      aria-pressed={on}
      aria-label={on ? labels.unsave : labels.save}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggle(slug);
      }}
    >
      <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
        <path d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 3 4.5 6.7 4.5c2.1 0 3.6 1.1 5.3 3.1 1.7-2 3.2-3.1 5.3-3.1 3.7 0 5.8 3.9 4.3 7.3C19.5 16.4 12 21 12 21z" />
      </svg>
    </button>
  );
}

export function SavedCount() {
  const { saved } = useSaved();
  return saved.length ? <span className="count">{saved.length}</span> : null;
}
