import { NextResponse } from "next/server";
import { z } from "zod";
import { clientIp } from "@/lib/ip";
import { allow } from "@/lib/ratelimit";
import { forward, verifyToken } from "@/lib/waitlist";

const Input = z.object({ email: z.string().trim().toLowerCase().email().max(254), token: z.string().min(10).max(100) });

// POST only (a button press), so link scanners in mail apps can't unsubscribe people by opening the link.
export async function POST(req: Request) {
  if (!allow(`unsub:${clientIp(req.headers)}`, 10)) return NextResponse.json({ error: "rate" }, { status: 429 });
  const parsed = Input.safeParse(await req.json().catch(() => null));
  if (!parsed.success || !verifyToken(parsed.data.email, parsed.data.token)) {
    return NextResponse.json({ error: "invalid" }, { status: 400 });
  }
  try {
    await forward({ type: "waitlist.unsubscribe", email: parsed.data.email, at: new Date().toISOString() });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "server" }, { status: 500 });
  }
}
