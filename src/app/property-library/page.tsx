"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowDown, ArrowUp, Search } from "lucide-react";
import { scoreBand, riskBand } from "@/components/brand";
import { changeTone, verdictHref } from "@/components/verdict";
import { useVerdicts, type Verdict } from "@/hooks/use-demand";
import { percent, type Stance } from "@/lib/demand";
import { cn } from "@/lib/utils";
import { categories, type PropertyCategory } from "@/services/property-data";

const columns = {
  name: { label: "Property", from: (v: Verdict) => v.property.name },
  score: { label: "Score", from: (v: Verdict) => v.property.revivalReadinessScore },
  change: { label: "Audience, year on year", from: (v: Verdict) => v.demand?.change ?? -Infinity },
  readers: { label: "Readers a month", from: (v: Verdict) => v.demand?.typical ?? -Infinity },
  risk: { label: "Risk", from: (v: Verdict) => v.property.riskScore },
};
type Column = keyof typeof columns;

const stances: { value: Stance | "all"; label: string }[] = [
  { value: "all", label: "Any audience" },
  { value: "agree", label: "Score and audience agree" },
  { value: "overlooked", label: "Growing, and overlooked" },
  { value: "leaving", label: "Good score, shrinking audience" },
];

export default function PropertyLibrary() {
  const { list, ready } = useVerdicts();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<PropertyCategory | "All">("All");
  const [stance, setStance] = useState<Stance | "all">("all");
  const [sort, setSort] = useState<{ by: Column; up: boolean }>({ by: "score", up: false });

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    const from = columns[sort.by].from;
    return list
      .filter((v) => (category === "All" || v.property.category === category) && (stance === "all" || v.stance === stance) &&
        (!q || `${v.property.name} ${v.property.genre} ${v.property.tags.join(" ")}`.toLowerCase().includes(q)))
      .sort((a, b) => {
        const x = from(a), y = from(b);
        const order = typeof x === "string" ? x.localeCompare(String(y)) : x === y ? 0 : x < Number(y) ? -1 : 1;
        return (sort.up ? order : -order) || a.property.name.localeCompare(b.property.name);
      });
  }, [list, query, category, stance, sort]);

  const Head = ({ by, className }: { by: Column; className?: string }) => (
    <th scope="col" aria-sort={sort.by === by ? (sort.up ? "ascending" : "descending") : "none"} className={cn("px-4 py-3 font-medium", className)}>
      <button className="inline-flex items-center gap-1 hover:text-foreground" onClick={() => setSort((s) => (s.by === by ? { by, up: !s.up } : { by, up: by === "name" || by === "risk" }))}>
        {columns[by].label}
        {sort.by === by && (sort.up ? <ArrowUp className="h-3 w-3" /> : <ArrowDown className="h-3 w-3" />)}
      </button>
    </th>
  );

  return (
    <main className="mx-auto max-w-6xl px-4 py-10 md:px-6">
      <h1 className="display text-4xl md:text-5xl">All properties</h1>
      <p className="mt-3 max-w-2xl leading-7 text-muted-foreground">120 names from 1993 to 1998. Sort by audience to see what the score misses.</p>

      <div className="mt-8 grid gap-3 md:grid-cols-[1fr_190px_270px]">
        <label className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Name, genre or tag" className="field pl-9" aria-label="Search the properties" />
        </label>
        <select value={category} onChange={(e) => setCategory(e.target.value as PropertyCategory | "All")} className="field" aria-label="Category">
          {categories.map((c) => <option key={c} value={c}>{c === "All" ? "All categories" : c}</option>)}
        </select>
        <select value={stance} onChange={(e) => setStance(e.target.value as Stance | "all")} className="field" aria-label="Audience">
          {stances.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
        </select>
      </div>

      {!ready ? <p className="py-16 text-muted-foreground">Loading the verdicts…</p> : (
        <div className="mt-6 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border text-muted-foreground">
              <tr><Head by="name" className="pl-0" /><Head by="score" /><Head by="change" /><Head by="readers" className="hidden md:table-cell" /><Head by="risk" className="hidden sm:table-cell" /></tr>
            </thead>
            <tbody className="divide-y divide-border">
              {rows.map(({ property: p, demand: d }) => {
                const band = scoreBand(p.revivalReadinessScore);
                return (
                  <tr key={p.id} className="group">
                    <td className="py-3 pr-4">
                      <Link href={verdictHref(p.id)} className="font-medium text-foreground group-hover:text-primary">{p.name}</Link>
                      <span className="block text-xs text-muted-foreground">{p.category}, {p.year}</span>
                    </td>
                    <td className="px-4 py-3 font-mono tabular-nums"><span className={cn("font-semibold", band.text)}>{p.revivalReadinessScore}</span> <span className="text-xs text-muted-foreground">{band.label}</span></td>
                    <td className={cn("px-4 py-3 font-mono tabular-nums", d ? changeTone(d.change) : "text-muted-foreground")}>{d ? percent(d.change) : "No data"}</td>
                    <td className="hidden px-4 py-3 font-mono tabular-nums text-muted-foreground md:table-cell">{d ? d.typical.toLocaleString("en-US") : ""}</td>
                    <td className={cn("hidden px-4 py-3 font-mono tabular-nums sm:table-cell", riskBand(p.riskScore).text)}>{p.riskScore}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {!rows.length && <p className="py-12 text-muted-foreground">Nothing matches. <Link href={`/order-report/?property=${encodeURIComponent(query)}`} className="text-primary hover:underline">Request a brief on something new</Link>.</p>}
        </div>
      )}
    </main>
  );
}
