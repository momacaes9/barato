// Small in-memory limiter: blocks bursts per IP on each server instance.
// For heavy traffic, swap for Upstash or Vercel KV.
const hits = new Map<string, number[]>();

export function allow(key: string, limit = 10, windowMs = 60_000, now = Date.now()): boolean {
  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  if (recent.length >= limit) {
    hits.set(key, recent);
    return false;
  }
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > 5000) hits.clear();
  return true;
}
