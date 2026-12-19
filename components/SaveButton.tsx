"use client";
import { useEffect, useState } from "react";
import { Icon } from "./Icon";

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
      <Icon name="heart" />
    </button>
  );
}

export function SavedCount() {
  const { saved } = useSaved();
  return saved.length ? <span className="count">{saved.length}</span> : null;
}
