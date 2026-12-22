"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Search } from "lucide-react";
import { scoreBand } from "@/components/brand";
import type { Verdict } from "@/hooks/use-demand";
import { historyStart, monthAt, monthName, percent, type DemandRow } from "@/lib/demand";
import { cn } from "@/lib/utils";
import type { PropertyScore } from "@/services/property-data";

export const verdictHref = (id: string) => `/verdict/?id=${id}`;

/** Growth reads green, decline reads red, and small moves stay neutral. */
export const changeTone = (x: number) => (x >= 0.05 ? "text-accent" : x <= -0.1 ? "text-destructive" : "text-muted-foreground");

/** Type a name, open its verdict. A name we do not cover becomes a brief request. */
export function PropertySearch({ library, autoFocus = false }: { library: PropertyScore[]; autoFocus?: boolean }) {
  const router = useRouter();
  const [value, setValue] = useState("");
  const q = value.trim().toLowerCase();
  const matches = useMemo(() => {
    if (!q) return [];
    const at = (p: PropertyScore) => { const n = p.name.toLowerCase(); return n.startsWith(q) ? 0 : n.includes(q) ? 1 : 2; };
    return library.filter((p) => at(p) < 2).sort((a, b) => at(a) - at(b) || a.name.localeCompare(b.name)).slice(0, 6);
  }, [library, q]);
  const brief = `/order-report/?property=${encodeURIComponent(value.trim())}`;
  return (
    <div className="relative">
      <form
        onSubmit={(e) => { e.preventDefault(); if (q) router.push(matches[0] ? verdictHref(matches[0].id) : brief); }}
        className="flex h-16 items-center gap-2 rounded-md border border-input bg-background/70 pl-4 pr-1.5 transition focus-within:border-primary/70"
      >
        <Search className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
        <input
          value={value} onChange={(e) => setValue(e.target.value)} autoFocus={autoFocus} maxLength={120} autoComplete="off"
          placeholder="Small Soldiers, Daria, Furby…" aria-label="Find a property"
          className="min-w-0 flex-1 bg-transparent text-base text-foreground outline-none placeholder:text-muted-foreground/70 focus-visible:ring-0 focus-visible:ring-offset-0 md:text-lg"
        />
        <button type="submit" className="inline-flex h-12 shrink-0 items-center gap-2 rounded bg-primary px-4 text-sm font-medium text-primary-foreground transition hover:bg-primary/90">
          See verdict <ArrowRight className="h-4 w-4" />
        </button>
      </form>
      {q && (
        <ul className="absolute inset-x-0 top-full z-20 mt-2 overflow-hidden rounded-md border border-border bg-card shadow-2xl">
          {matches.map((p) => (
            <li key={p.id} className="border-b border-border last:border-0">
              <Link href={verdictHref(p.id)} className="flex items-baseline justify-between gap-4 px-4 py-3 hover:bg-muted">
                <span className="truncate font-medium text-foreground">{p.name}</span>
                <span className="shrink-0 text-xs text-muted-foreground">{p.category}, {p.year}</span>
              </Link>
            </li>
          ))}
          {!matches.length && (
            <li><Link href={brief} className="block px-4 py-3 text-sm text-muted-foreground hover:bg-muted">
              We have not scored &ldquo;{value.trim()}&rdquo; yet. <span className="text-primary">Request a brief on it</span>
            </Link></li>
          )}
        </ul>
      )}
    </div>
  );
}

/** One line per property: the name, its score, and how its audience moved. */
export function VerdictRow({ v }: { v: Verdict }) {
  const band = scoreBand(v.property.revivalReadinessScore);
  return (
    <Link href={verdictHref(v.property.id)} className="group flex items-baseline justify-between gap-4 border-b border-border py-3 last:border-0">
      <span className="min-w-0">
        <span className="block truncate font-medium text-foreground group-hover:text-primary">{v.property.name}</span>
        <span className="block text-xs text-muted-foreground">{v.property.category}, {v.property.year}</span>
      </span>
      <span className="shrink-0 text-right font-mono text-sm tabular-nums">
        {v.demand && <span className={cn("block font-semibold", changeTone(v.demand.change))}>{percent(v.demand.change)}</span>}
        <span className="block text-xs text-muted-foreground">score <span className={band.text}>{v.property.revivalReadinessScore}</span></span>
      </span>
    </Link>
  );
}

const compact = new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 });

/** Monthly readers, from 2015 where the count allows. Point at the chart, or use the arrow keys, to read a month. */
export function DemandChart({ row, name }: { row: DemandRow; name: string }) {
  // Months before a rename or a gap belong to another count, so they are left out.
  const start = historyStart(row.views);
  const views = row.views.slice(start) as number[];
  const month = (i: number) => monthAt(start + i);
  const [at, setAt] = useState<number | null>(null);
  const W = 720, H = 270, TOP = 14, BOTTOM = 32;
  const max = Math.max(...views, 1);
  const x = (i: number) => (i / (views.length - 1)) * W;
  const y = (v: number) => TOP + (1 - v / max) * (H - TOP - BOTTOM);
  const path = views.map((v, i) => (`${i ? "L" : "M"}${x(i).toFixed(1)} ${y(v).toFixed(1)}`)).join("");
  const peak = views.indexOf(max);
  const shown = at ?? peak;
  const years = views.map((_, i) => i).filter((i) => month(i).endsWith("-01") && Number(month(i).slice(0, 4)) % 2 === 0);
  const yearAgo = views.length - 12;
  return (
    <figure>
      <figcaption className="mb-3 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 text-sm">
        <span className="text-muted-foreground">Wikipedia readers per month</span>
        <span className="text-foreground" aria-live="polite">
          {at === null && "Highest: "}{monthName(month(shown))}, <span className="font-mono tabular-nums">{views[shown].toLocaleString("en-US")}</span>
        </span>
      </figcaption>
      <svg
        viewBox={`0 0 ${W} ${H}`} className="w-full touch-pan-y rounded" role="img" tabIndex={0}
        aria-label={`${name}: monthly Wikipedia readers from ${monthName(month(0))} to ${monthName(row.asOf)}. The highest month is ${monthName(month(peak))} with ${max.toLocaleString("en-US")}.`}
        onPointerMove={(e) => { const b = e.currentTarget.getBoundingClientRect(); setAt(Math.max(0, Math.min(views.length - 1, Math.round(((e.clientX - b.left) / b.width) * (views.length - 1))))); }}
        onPointerLeave={() => setAt(null)} onBlur={() => setAt(null)}
        onKeyDown={(e) => { const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0; if (step) { e.preventDefault(); setAt(Math.max(0, Math.min(views.length - 1, shown + step))); } }}
      >
        <rect x={x(yearAgo)} y={TOP} width={W - x(yearAgo)} height={H - TOP - BOTTOM} className="fill-primary/10" />
        {[0, 0.5, 1].map((t) => (
          <g key={t}>
            <line x1="0" x2={W} y1={y(max * t)} y2={y(max * t)} className="stroke-border" strokeWidth="1" />
            {t > 0 && <text x="2" y={y(max * t)} dy="1.1em" className="fill-muted-foreground text-[24px] md:text-[12px]">{compact.format(max * t)}</text>}
          </g>
        ))}
        {years.map((i) => <text key={i} x={x(i)} y={H - 6} className={cn("fill-muted-foreground text-[24px] md:text-[12px]", Number(month(i).slice(0, 4)) % 4 && "hidden md:block")} textAnchor="middle">{month(i).slice(0, 4)}</text>)}
        <path d={path} fill="none" className="stroke-primary" strokeWidth="1.75" strokeLinejoin="round" />
        <circle cx={x(shown)} cy={y(views[shown])} r="4" className="fill-primary stroke-background" strokeWidth="2" />
      </svg>
      <p className="mt-2 text-xs text-muted-foreground">The shaded band is the last 12 months. Source: Wikimedia pageviews for the English article &ldquo;{row.title}&rdquo;.{start > 0 && ` It starts in ${monthName(month(0))}: earlier months are missing, or were probably counted under another article name.`}</p>
    </figure>
  );
}
