import type { Metadata } from "next";
import Link from "next/link";
import { LangToggle } from "@/components/LangToggle";
import { Icon } from "@/components/Icon";
import { Logo } from "@/components/Logo";
import { SavedCount } from "@/components/SaveButton";
import { FREE_SHIPPING_FROM } from "@/lib/catalog";
import { money } from "@/lib/format";
import { t } from "@/lib/i18n";
import { langOf, type LangParams } from "@/lib/lang";
import { baseUrl } from "@/lib/site";
import "@fontsource-variable/bricolage-grotesque";
import "./globals.css";

export const dynamicParams = false;
export const generateStaticParams = () => [{ lang: "pt" }, { lang: "en" }];

export const metadata: Metadata = {
  metadataBase: new URL(baseUrl()),
  title: { default: "Baratô | Roupa barata e bonita, com Pix", template: "%s | Baratô" },
  description: "Roupas baratas e bonitas: cropped, shorts cargo, moletom, vestido e básicos. Novidades todo dia, Pix ou cartão parcelado e frete grátis acima de R$ 149.",
  keywords: ["roupa barata", "roupas baratas online", "loja de roupa barata", "cropped", "shorts cargo", "moletom barato", "vestido barato", "roupa com pix", "moda verão 2026"],
  alternates: { canonical: "/" },
  openGraph: { type: "website", locale: "pt_BR", siteName: "Baratô", images: ["/brand/logo.png"] },
  robots: { index: true, follow: true },
  verification: process.env.GOOGLE_SITE_VERIFICATION ? { google: process.env.GOOGLE_SITE_VERIFICATION } : undefined,
};

export default async function RootLayout({ children, params }: { children: React.ReactNode; params: LangParams }) {
  const lang = await langOf(params);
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
              <Link href="/salvos" className="saved-link"><Icon name="heart" size={16} /> {d.saved} <SavedCount /></Link>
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
