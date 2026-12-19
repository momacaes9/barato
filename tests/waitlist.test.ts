import { afterEach, describe, expect, it } from "vitest";
import { isAdult, token, verifyToken, WaitlistInput } from "@/lib/waitlist";

describe("waitlist", () => {
  const now = new Date(Date.UTC(2026, 11, 19));
  afterEach(() => { delete process.env.UNSUBSCRIBE_SECRET; });

  it("lets in only people who are 18 today", () => {
    expect(isAdult("2008-12-19", now)).toBe(true); // 18th birthday today
    expect(isAdult("2008-12-20", now)).toBe(false); // turns 18 tomorrow
    expect(isAdult("2015-01-01", now)).toBe(false);
    expect(isAdult("2030-01-01", now)).toBe(false); // future
    expect(isAdult("2000-02-31", now)).toBe(false); // impossible date
  });

  it("requires consent and rejects a filled honeypot", () => {
    const base = { email: "Ana@Example.com ", birthDate: "1999-05-01", consent: true };
    expect(WaitlistInput.parse(base).email).toBe("ana@example.com");
    expect(WaitlistInput.safeParse({ ...base, consent: false }).success).toBe(false);
    expect(WaitlistInput.safeParse({ ...base, website: "spam" }).success).toBe(false);
  });

  it("unsubscribe tokens are bound to the e-mail and the secret", () => {
    process.env.UNSUBSCRIBE_SECRET = "x".repeat(40);
    const t = token("ana@example.com");
    expect(verifyToken("ANA@example.com", t)).toBe(true);
    expect(verifyToken("bob@example.com", t)).toBe(false);
    expect(verifyToken("ana@example.com", t.slice(0, -1) + "A")).toBe(t.endsWith("A"));
    process.env.UNSUBSCRIBE_SECRET = "short";
    expect(() => token("ana@example.com")).toThrow();
  });
});
