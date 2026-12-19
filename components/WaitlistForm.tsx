"use client";
import { useState } from "react";
import type { Lang } from "@/lib/i18n";

type L = { email: string; birth: string; consent: string; join: string; joining: string; joined: string; tooYoung: string; formError: string };

export function WaitlistForm({ lang, l }: { lang: Lang; l: L }) {
  const [state, setState] = useState<"idle" | "sending" | "done" | "age" | "error">("idle");

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setState("sending");
    const res = await fetch("/api/waitlist", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email: f.get("email"), birthDate: f.get("birthDate"), consent: f.get("consent") === "on", lang, website: f.get("website") || undefined }),
    }).catch(() => null);
    setState(res?.ok ? "done" : res?.status === 403 ? "age" : "error");
  }

  if (state === "done") return <p className="note ok" role="status">{l.joined}</p>;
  const max = new Date().toISOString().slice(0, 10);
  return (
    <form className="waitlist" onSubmit={submit}>
      <label>
        <span>{l.email}</span>
        <input name="email" type="email" required maxLength={254} autoComplete="email" />
      </label>
      <label>
        <span>{l.birth}</span>
        <input name="birthDate" type="date" required min="1900-01-01" max={max} autoComplete="bday" />
      </label>
      <input className="hp" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      <label className="check">
        <input name="consent" type="checkbox" required />
        <span>{l.consent}</span>
      </label>
      <button className="btn" disabled={state === "sending"}>{state === "sending" ? l.joining : l.join}</button>
      {state === "age" && <p className="err" role="alert">{l.tooYoung}</p>}
      {state === "error" && <p className="err" role="alert">{l.formError}</p>}
    </form>
  );
}
