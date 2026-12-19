import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { z } from "zod";
import { baseUrl } from "./site";

export const WaitlistInput = z.object({
  email: z.string().trim().toLowerCase().email().max(254),
  birthDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  consent: z.literal(true),
  lang: z.enum(["pt", "en"]).default("pt"),
  website: z.string().max(0).optional(), // honeypot: bots fill it, people never see it
});

/** Exact age from a full birth date. Invalid or future dates are not adults. */
export function isAdult(birthDate: string, now = new Date()): boolean {
  const [y, m, d] = birthDate.split("-").map(Number);
  const born = new Date(Date.UTC(y, m - 1, d));
  if (Number.isNaN(born.getTime()) || born.getUTCMonth() !== m - 1 || born > now || y < 1900) return false;
  let age = now.getUTCFullYear() - y;
  if (now.getUTCMonth() < m - 1 || (now.getUTCMonth() === m - 1 && now.getUTCDate() < d)) age--;
  return age >= 18;
}

function secret(): string {
  const s = process.env.UNSUBSCRIBE_SECRET;
  if (!s || s.length < 32) throw new Error("UNSUBSCRIBE_SECRET must be set (32+ chars)");
  return s;
}

export function token(email: string): string {
  return createHmac("sha256", secret()).update(email.trim().toLowerCase()).digest("base64url");
}

export function verifyToken(email: string, t: string): boolean {
  const a = Buffer.from(token(email));
  const b = Buffer.from(String(t));
  return a.length === b.length && timingSafeEqual(a, b);
}

export function unsubscribeUrl(email: string, lang: "pt" | "en"): string {
  const q = new URLSearchParams({ e: email, t: token(email) });
  return `${baseUrl()}/${lang}/sair?${q}`;
}

/** Sends to the owner's automation (Zapier/n8n -> sheet + e-mail tool). Only an e-mail and birth YEAR leave the site. */
export async function forward(payload: Record<string, unknown>): Promise<void> {
  const url = process.env.WAITLIST_WEBHOOK_URL;
  if (!url) throw new Error("WAITLIST_WEBHOOK_URL is not set");
  const res = await fetch(url, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      ...(process.env.WAITLIST_WEBHOOK_TOKEN ? { authorization: `Bearer ${process.env.WAITLIST_WEBHOOK_TOKEN}` } : {}),
    },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error(`waitlist webhook failed: ${res.status}`);
}
