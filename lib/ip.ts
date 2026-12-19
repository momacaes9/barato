// Client IP for rate limiting. On Vercel, x-real-ip / x-vercel-forwarded-for are set by the platform and can't be
// chosen by the client; the FIRST x-forwarded-for value can be, so it's only a last resort (its last hop is used).
export function clientIp(headers: Headers): string {
  const platform = headers.get("x-real-ip") ?? headers.get("x-vercel-forwarded-for")?.split(",")[0];
  if (platform?.trim()) return platform.trim();
  const xff = headers.get("x-forwarded-for")?.split(",").map((s) => s.trim()).filter(Boolean);
  return xff?.at(-1) ?? "local";
}
