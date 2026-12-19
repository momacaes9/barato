import { ClubButton } from "@/components/ClubButton";
import { ProductCard } from "@/components/ProductCard";
import { WaitlistForm } from "@/components/WaitlistForm";
import { money } from "@/lib/format";
import { products } from "@/lib/catalog";
import { t } from "@/lib/i18n";
import { langOf, type LangParams } from "@/lib/lang";

export default async function Home({ params }: { params: LangParams }) {
  const lang = await langOf(params);
  const d = t(lang);
  return (
    <>
      <section className="hero">
        <h1>{d.heroA} <em>{d.heroB}</em></h1>
        <p>{d.heroSub}</p>
        <div className="chips">
          {d.chips.map((c) => <span key={c} className="chip">{c}</span>)}
        </div>
      </section>

      <section id="loja" className="grid" aria-label={d.products}>
        {products.map((p) => <ProductCard key={p.slug} p={p} lang={lang} />)}
      </section>

      {/* Sections appear only when their service is configured, so nothing on the page is a dead end. */}
      {process.env.STRIPE_CLUB_PRICE_ID && (
        <section id="clube" className="band">
          <div>
            <h2>{d.clubTitle}</h2>
            <p>{d.clubSub(money(Number(process.env.CLUB_PRICE_CENTS ?? 4990)) + (lang === "en" ? "/month" : "/mês"))}</p>
          </div>
          <div className="band-actions">
            <ClubButton label={d.clubCta} error={d.payError} />
            {process.env.NEXT_PUBLIC_STRIPE_PORTAL_URL && <a className="quiet-link" href={process.env.NEXT_PUBLIC_STRIPE_PORTAL_URL}>{d.clubManage}</a>}
          </div>
        </section>
      )}

      {process.env.WAITLIST_WEBHOOK_URL && process.env.UNSUBSCRIBE_SECRET && (
        <section id="lista" className="band">
          <div>
            <h2>{d.waitTitle}</h2>
            <p>{d.waitSub}</p>
          </div>
          <WaitlistForm lang={lang} l={{ email: d.email, birth: d.birth, consent: d.consent, join: d.join, joining: d.joining, joined: d.joined, tooYoung: d.tooYoung, formError: d.formError }} />
        </section>
      )}
    </>
  );
}
