"use client";
import { useRouter } from "next/navigation";
import type { Lang } from "@/lib/i18n";

export function LangToggle({ lang }: { lang: Lang }) {
  const router = useRouter();
  const set = (l: Lang) => {
    document.cookie = `lang=${l}; path=/; max-age=31536000; samesite=lax`;
    router.refresh();
  };
  return (
    <div className="lang" role="group" aria-label="Idioma / Language">
      <button aria-pressed={lang === "pt"} onClick={() => set("pt")}>PT</button>
      <button aria-pressed={lang === "en"} onClick={() => set("en")}>EN</button>
    </div>
  );
}
