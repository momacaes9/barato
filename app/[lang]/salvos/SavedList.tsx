"use client";
import type { ReactNode } from "react";
import { useSaved } from "@/components/SaveButton";

export function SavedList({ cards, empty }: { cards: Record<string, ReactNode>; empty: string }) {
  const { saved } = useSaved();
  const list = saved.filter((s) => cards[s]);
  if (!list.length) return <p>{empty}</p>;
  return <div className="grid">{list.map((s) => cards[s])}</div>;
}
