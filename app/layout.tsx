import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/Logo";
import { FREE_SHIPPING_FROM } from "@/lib/catalog";
import { money } from "@/lib/format";
import "./globals.css";

export const metadata: Metadata = {
  title: "Baratô | Roupa boa, preço baixo",
  description: "Básicos bonitos a preço de verdade. Pague no Pix ou no cartão.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>
        <div className="promo">Frete grátis acima de {money(FREE_SHIPPING_FROM)} · Pix ou cartão parcelado</div>
        <header className="top">
          <div className="wrap">
            <Link href="/" aria-label="Baratô, início"><Logo /></Link>
            <nav>
              <Link href="/#loja">Loja</Link>
              <Link href="/termos#entrega">Entrega</Link>
              <Link href="/termos#trocas">Trocas</Link>
            </nav>
          </div>
        </header>
        <main className="wrap">{children}</main>
        <footer>
          <div className="wrap">
            <span>© {new Date().getFullYear()} Baratô</span>
            <nav>
              <Link href="/privacidade">Privacidade</Link>
              <Link href="/termos">Termos e trocas</Link>
            </nav>
          </div>
        </footer>
      </body>
    </html>
  );
}
