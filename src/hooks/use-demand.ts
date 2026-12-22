"use client";

import { useEffect, useMemo, useState } from "react";
import { median, stanceOf, summarize, type DemandData, type DemandSummary, type Stance } from "@/lib/demand";
import type { PropertyScore } from "@/services/property-data";
import { useLibrary } from "./use-library";

// One fetch per page load, shared by every component that asks.
let live: Promise<DemandData | null> | null = null;

export type Verdict = { property: PropertyScore; demand: DemandSummary | null; stance: Stance | null; readerRank: number | null };

export type Verdicts = {
  list: Verdict[];
  raw: DemandData;
  /** Change in the typical month across the whole library: the tide every property sits in. */
  tide: number | null;
  measured: number;
  /** False until the readership request settles, so a page never says "no data" too early. */
  ready: boolean;
};

/** Every property with its score, its audience, and whether the two agree. */
export function useVerdicts(): Verdicts {
  const library = useLibrary();
  const [raw, setRaw] = useState<DemandData>({});
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let alive = true;
    live ??= fetch("/api/demand").then((r) => (r.ok ? r.json() : null)).then((d) => d?.properties ?? null).catch(() => null);
    live.then((d) => { if (alive) { if (d) setRaw(d); setReady(true); } });
    return () => { alive = false; };
  }, []);
  return useMemo(() => {
    const demand = new Map(library.map((p) => [p.id, summarize(raw[p.id])]));
    const all = [...demand.values()].filter((d): d is DemandSummary => d !== null);
    const tide = all.length ? median(all.map((d) => d.change)) : null;
    const order = all.map((d) => d.typical).sort((a, b) => b - a);
    return {
      raw,
      ready,
      measured: all.length,
      tide,
      list: library.map((property) => {
        const d = demand.get(property.id) ?? null;
        return { property, demand: d, stance: d && stanceOf(property.revivalReadinessScore, d.change, tide ?? 0), readerRank: d && order.indexOf(d.typical) + 1 };
      }),
    };
  }, [library, raw, ready]);
}
