"use client";
import { useState } from "react";

export function Unsubscribe({ email, token, l }: { email: string; token: string; l: { text: string; btn: string; done: string; bad: string } }) {
  const [state, setState] = useState<"idle" | "busy" | "done" | "bad">("idle");
  async function go() {
    setState("busy");
    const res = await fetch("/api/unsubscribe", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ email, token }) }).catch(() => null);
    setState(res?.ok ? "done" : "bad");
  }
  if (state === "done") return <p role="status">{l.done}</p>;
  if (state === "bad") return <p role="alert">{l.bad}</p>;
  return (
    <>
      <p>{l.text}</p>
      <button className="btn" style={{ maxWidth: 280 }} onClick={go} disabled={state === "busy"}>{l.btn}</button>
    </>
  );
}
