"use client";
import { useState } from "react";

export function ClubButton({ label, error }: { label: string; error: string }) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  async function go() {
    setBusy(true);
    setErr("");
    const res = await fetch("/api/club", { method: "POST" }).catch(() => null);
    const data = await res?.json().catch(() => null);
    if (res?.ok && data?.url) return window.location.assign(data.url);
    setErr(data?.error ?? error);
    setBusy(false);
  }
  return (
    <>
      <button className="btn" onClick={go} disabled={busy}>{label}</button>
      {err && <p className="err" role="alert">{err}</p>}
    </>
  );
}
