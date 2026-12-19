import type { Metadata } from "next";
import Link from "next/link";
import { LangToggle } from "@/components/LangToggle";
import { Logo } from "@/components/Logo";
import { SavedCount } from "@/components/SaveButton";
import { FREE_SHIPPING_FROM } from "@/lib/catalog";
import { money } from "@/lib/format";
import { t } from "@/lib/i18n";
import { getLang } from "@/lib/lang";
import "./globals.css";

export const metadata: Metadata = {
  title: "Baratô | Roupa boa, preço baixo",
  description: "Básicos bonitos a preço de verdade. Pague no Pix ou no cartão.",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const lang = await getLang();
  const d = t(lang);
  return (
    <html lang={lang === "en" ? "en" : "pt-BR"}>
      <body>
        <div className="promo">{d.promo(money(FREE_SHIPPING_FROM))}</div>
        <header className="top">
          <div className="wrap">
            <Link href="/" aria-label="Baratô"><Logo /></Link>
            <nav>
              <Link href="/#loja">{d.shop}</Link>
              <Link href="/termos#entrega">{d.delivery}</Link>
              <Link href="/termos#trocas">{d.returns}</Link>
            </nav>
            <div className="actions">
              <Link href="/salvos" className="saved-link">♡ {d.saved} <SavedCount /></Link>
              <LangToggle lang={lang} />
            </div>
          </div>
        </header>
        <main className="wrap">{children}</main>
        <footer>
          <div className="wrap">
            <span>© {new Date().getFullYear()} Baratô</span>
            <nav>
              <Link href="/privacidade">{d.privacy}</Link>
              <Link href="/termos">{d.terms}</Link>
            </nav>
          </div>
        </footer>
      </body>
    </html>
  );
}
