// Held in memory, so it counts per running server. Use a shared store if you run several.
const hits = new Map<string, number[]>();

/** True while the visitor is under the limit. */
export function allow(action: string, headers: Headers, limit: number, minutes: number): boolean {
  const now = Date.now();
  const since = now - minutes * 60_000;
  const visitor = headers.get("x-forwarded-for")?.split(",")[0].trim() || "local";
  const key = `${action}:${visitor}`;
  const recent = (hits.get(key) ?? []).filter((t) => t > since);
  if (recent.length >= limit) return false;
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > 5000) for (const [k, times] of hits) if (times.at(-1)! < now - 3_600_000) hits.delete(k);
  return true;
}
