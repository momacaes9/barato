import { NextResponse } from "next/server";
import { clientIp } from "@/lib/ip";
import { allow } from "@/lib/ratelimit";
import { forward, isAdult, unsubscribeUrl, WaitlistInput } from "@/lib/waitlist";

export async function POST(req: Request) {
  if (!allow(`waitlist:${clientIp(req.headers)}`, 5)) return NextResponse.json({ error: "rate" }, { status: 429 });

  const parsed = WaitlistInput.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    // A filled honeypot looks like success to the bot, and nothing is sent.
    const body = parsed.error.issues.some((i) => i.path[0] === "website");
    return body ? NextResponse.json({ ok: true }) : NextResponse.json({ error: "invalid" }, { status: 400 });
  }
  const { email, birthDate, lang } = parsed.data;
  // Under 18: refused, and nothing about the person is stored or sent.
  if (!isAdult(birthDate)) return NextResponse.json({ error: "age" }, { status: 403 });

  try {
    await forward({
      type: "waitlist.join",
      email,
      birthYear: Number(birthDate.slice(0, 4)),
      lang,
      consentAt: new Date().toISOString(),
      unsubscribeUrl: unsubscribeUrl(email, lang),
    });
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error("waitlist failed", e instanceof Error ? e.message : e);
    return NextResponse.json({ error: "server" }, { status: 500 });
  }
}
