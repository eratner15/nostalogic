/**
 * Monthly Wikipedia readership, July 2015 to the last full month. Refreshed by
 * the hourly cron: a run fetches only the rows that are a month behind, one at
 * a time, and stops at the first rate limit. The next hour carries on.
 */
import { DEMAND_START, monthAt, type DemandData } from "../src/lib/demand";

const UA = "NostalDamus/1.0 (https://nostalogic.cafecito-ai.com; team@cafecito-ai.com)";

type DemandEnv = { DB: D1Database };

/** The last complete month, YYYY-MM. Wikimedia publishes a month a day or two after it ends. */
export function lastFullMonth(now: Date): string {
  const settled = new Date(now.getTime() - 3 * 86_400_000);
  return new Date(Date.UTC(settled.getUTCFullYear(), settled.getUTCMonth() - 1, 1)).toISOString().slice(0, 7);
}

/** Views from DEMAND_START to asOf. A month the API leaves out is null, never zero. */
export async function fetchMonthly(fetcher: typeof fetch, title: string, asOf: string): Promise<{ status: number; views: (number | null)[] | null }> {
  const url = `https://wikimedia.org/api/rest_v1/metrics/pageviews/per-article/en.wikipedia.org/all-access/user/${encodeURIComponent(title.replaceAll(" ", "_"))}/monthly/${DEMAND_START.replace("-", "")}01/${asOf.replace("-", "")}28`;
  const res = await fetcher(url, { headers: { "user-agent": UA, accept: "application/json" } });
  if (!res.ok) return { status: res.status, views: null };
  const { items = [] } = (await res.json()) as { items?: { timestamp: string; views: number }[] };
  const by = new Map(items.map((i) => [`${i.timestamp.slice(0, 4)}-${i.timestamp.slice(4, 6)}`, i.views]));
  const views: (number | null)[] = [];
  for (let i = 0, m = DEMAND_START; m <= asOf; m = monthAt(++i)) views.push(by.get(m) ?? null);
  // Without the newest month the row would look current but end in a gap: try again later.
  return { status: res.status, views: views.at(-1) === null ? null : views };
}

export async function refreshDemand(env: DemandEnv, now: Date, fetcher: typeof fetch = fetch, limit = 130) {
  const asOf = lastFullMonth(now);
  const { results } = await env.DB.prepare(
    `SELECT b.property_id AS id, b.query AS title FROM signal_bookmarks b
     LEFT JOIN demand_monthly d ON d.property_id = b.property_id AND d.title = b.query
     WHERE b.source = 'wikipedia' AND (d.as_of IS NULL OR d.as_of < ?) ORDER BY b.property_id LIMIT ?`,
  ).bind(asOf, limit).all<{ id: string; title: string }>();
  let saved = 0, failed = 0, limited = false;
  for (const { id, title } of results) {
    const r = await fetchMonthly(fetcher, title, asOf).catch(() => ({ status: 0, views: null }));
    if (r.status === 429) { limited = true; break; }
    if (!r.views) { failed++; continue; }
    await env.DB.prepare(
      `INSERT INTO demand_monthly (property_id, title, as_of, views) VALUES (?, ?, ?, ?)
       ON CONFLICT(property_id) DO UPDATE SET title = excluded.title, as_of = excluded.as_of, views = excluded.views, fetched_at = datetime('now')`,
    ).bind(id, title, asOf, JSON.stringify(r.views)).run();
    saved++;
  }
  return { asOf, due: results.length, saved, failed, limited };
}

export async function loadDemand(env: DemandEnv): Promise<DemandData> {
  const { results } = await env.DB.prepare("SELECT property_id, title, as_of, views FROM demand_monthly").all<{ property_id: string; title: string; as_of: string; views: string }>();
  return Object.fromEntries(results.map((r) => [r.property_id, { title: r.title, asOf: r.as_of, views: JSON.parse(r.views) }]));
}
