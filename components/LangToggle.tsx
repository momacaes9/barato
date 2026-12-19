"use client";
import type { Lang } from "@/lib/i18n";

// Pages are cached per language, so switching reloads to get the other cached version.
export function LangToggle({ lang }: { lang: Lang }) {
  const set = (l: Lang) => {
    if (l === lang) return;
    document.cookie = `lang=${l}; path=/; max-age=31536000; samesite=lax`;
    window.location.reload();
  };
  return (
    <div className="lang" role="group" aria-label="Idioma / Language">
      <button aria-pressed={lang === "pt"} onClick={() => set("pt")}>PT</button>
      <button aria-pressed={lang === "en"} onClick={() => set("en")}>EN</button>
    </div>
  );
}
