import { t } from "@/lib/i18n";
import { langOf, type LangParams } from "@/lib/lang";
import { Unsubscribe } from "./Unsubscribe";

export const metadata = { title: "Sair da lista", robots: { index: false } };

export default async function Leave({ params, searchParams }: { params: LangParams; searchParams: Promise<{ e?: string; t?: string }> }) {
  const d = t(await langOf(params));
  const { e = "", t: token = "" } = await searchParams;
  return (
    <section className="legal">
      <h1>{d.unsubTitle}</h1>
      {e && token ? (
        <Unsubscribe email={e.slice(0, 254)} token={token.slice(0, 100)} l={{ text: d.unsubText(e.slice(0, 254)), btn: d.unsubBtn, done: d.unsubDone, bad: d.unsubBad }} />
      ) : (
        <p>{d.unsubBad}</p>
      )}
    </section>
  );
}
