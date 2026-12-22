"use client";

import { Suspense, useEffect } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { riskBand, scoreBand } from "@/components/brand";
import { changeTone, DemandChart, PropertySearch, VerdictRow } from "@/components/verdict";
import { useAi } from "@/hooks/use-ai";
import { useVerdicts, type Verdict } from "@/hooks/use-demand";
import { MONTHS, moved, percent, STANCE } from "@/lib/demand";
import { cn } from "@/lib/utils";

/** The case against, worst first, from the scored inputs and the readership. */
function concerns(v: Verdict): string[] {
  const { property: p, demand: d } = v;
  const out: string[] = [];
  if (v.stance === "leaving") out.push(`Readership in a typical month is ${moved(d!.change)} on the year before.`);
  if (d?.season) out.push(`Interest returns every ${MONTHS[d.season - 1]} and fades. Plan for a season, or explain what sells it in the other months.`);
  if (p.rightsComplexity >= 60) out.push("We expect the rights to be hard to assemble. Clear the chain of title first.");
  else if (p.rightsComplexity >= 40) out.push("We expect some rights work, with more than one party to satisfy.");
  if (p.creatorAvailability < 45) out.push("The original creators look hard to bring back, so the revival has to stand without them.");
  if (p.modernRelevance < 60) out.push("The premise needs real work to land with an audience today.");
  if (p.nostalgiaAlignment < 75) out.push(`Its first fans are now about ${p.targetAudienceAge}, past the age our model favors.`);
  return out.length ? out.slice(0, 4) : ["We found no single blocking concern. Rights and price still need a proper check."];
}

function strengths({ property: p, demand: d, readerRank }: Verdict, measured: number): string[] {
  const out: string[] = [];
  if (d && d.change >= 0.05) out.push(`Readership in a typical month is ${moved(d.change)} on the year before.`);
  if (readerRank && readerRank <= measured / 4) out.push(`It ranks ${readerRank} of ${measured} for readers, so the name is still known.`);
  if (p.rightsComplexity < 40) out.push("We expect the rights to be simple compared with the rest of the library.");
  if (p.creatorAvailability >= 65) out.push("The original creators look reachable.");
  if (p.modernRelevance >= 75) out.push("The premise still fits a present-day audience.");
  if (p.nostalgiaAlignment >= 90) out.push(`Its first fans are about ${p.targetAudienceAge} now, the age our model favors.`);
  return out.length ? out.slice(0, 4) : ["Our inputs give no strong reason to move first on this one."];
}

/** Same category, a better score, and no more risk: what a buyer should look at before this one. */
function alternatives(list: Verdict[], v: Verdict): Verdict[] {
  return list.filter((o) =>
    o.property.id !== v.property.id && o.property.category === v.property.category && o.stance !== "leaving" &&
    o.property.revivalReadinessScore > v.property.revivalReadinessScore && o.property.riskScore <= v.property.riskScore,
  ).slice(0, 3);
}

function VerdictContent() {
  const id = useSearchParams().get("id");
  const { list, raw, tide, measured, ready } = useVerdicts();
  const ai = useAi();
  const v = list.find((o) => o.property.id === id);
  useEffect(() => { if (v) document.title = `${v.property.name}: worth reviving? | NostalDamus`; }, [v]);

  if (!v) {
    return (
      <main className="mx-auto min-h-[60vh] max-w-3xl px-4 py-16 md:px-6">
        <h1 className="display text-4xl">{id ? "We do not have that property." : "Which property?"}</h1>
        <p className="mb-8 mt-3 text-muted-foreground">Search the library, or request a brief on something new.</p>
        <PropertySearch library={list.map((o) => o.property)} />
      </main>
    );
  }

  const { property: p, demand: d, stance } = v;
  const band = scoreBand(p.revivalReadinessScore);
  const better = alternatives(list, v);

  return (
    <main className="mx-auto max-w-6xl px-4 py-10 md:px-6">
      <header className="grid gap-8 border-b border-border pb-10 lg:grid-cols-[1fr_auto] lg:items-end">
        <div>
          <p className="text-sm text-muted-foreground">{p.category}, {p.year}</p>
          <h1 className="display mt-2 text-4xl leading-[1.05] md:text-6xl">{p.name}</h1>
          <p className="mt-5 max-w-3xl text-xl leading-8 text-foreground">{stance ? STANCE[stance].title : p.recommendation}</p>
          <p className="mt-2 max-w-3xl leading-7 text-muted-foreground">{stance ? STANCE[stance].line : p.briefDescription}</p>
        </div>
        <div className="lg:text-right">
          <p className={cn("display text-5xl", band.text)}>{band.label}</p>
          <p className="mt-1 text-sm text-muted-foreground">Readiness <span className="font-mono text-foreground">{p.revivalReadinessScore}</span> of 100</p>
        </div>
      </header>

      <section className="grid gap-10 py-10 lg:grid-cols-[1.6fr_1fr]">
        {raw[p.id] && d ? <DemandChart row={raw[p.id]} name={p.name} /> : (
          <p className="self-center text-muted-foreground">{ready ? "We have no complete readership history for this property, so only the score applies." : "Loading the audience history…"}</p>
        )}
        {d && (
          <dl className="space-y-6">
            <div>
              <dt className="text-sm text-muted-foreground">Typical month, against the year before</dt>
              <dd className={cn("mt-1 font-mono text-4xl font-semibold tabular-nums", changeTone(d.change))}>{percent(d.change)}</dd>
              {tide !== null && <dd className="mt-1 text-sm text-muted-foreground">The whole library is {moved(tide)}.</dd>}
            </div>
            <div>
              <dt className="text-sm text-muted-foreground">Readers in a typical month</dt>
              <dd className="mt-1 text-lg text-foreground"><span className="font-mono tabular-nums">{d.typical.toLocaleString("en-US")}</span>, number {v.readerRank} of {measured}</dd>
            </div>
            <div>
              <dt className="text-sm text-muted-foreground">Is it seasonal?</dt>
              <dd className="mt-1 text-lg text-foreground">{d.season ? `Yes. It peaks most ${MONTHS[d.season - 1]}s.` : "No repeating season found."}</dd>
            </div>
          </dl>
        )}
      </section>

      <section className="grid gap-10 border-t border-border py-10 md:grid-cols-2">
        <div>
          <h2 className="display text-2xl">The case for</h2>
          <ul className="mt-4 space-y-3 leading-7 text-foreground">{strengths(v, measured).map((s) => <li key={s} className="border-l-2 border-accent pl-4">{s}</li>)}</ul>
        </div>
        <div>
          <h2 className="display text-2xl">The case against</h2>
          <ul className="mt-4 space-y-3 leading-7 text-foreground">{concerns(v).map((s) => <li key={s} className="border-l-2 border-destructive pl-4">{s}</li>)}</ul>
        </div>
      </section>

      <section className="grid gap-10 border-t border-border py-10 md:grid-cols-2">
        <div>
          <h2 className="display text-2xl">If you make it</h2>
          <p className="mt-4 leading-7 text-foreground">{p.revivalFormat}.</p>
          <dl className="mt-4 space-y-3 text-sm leading-6">
            <div><dt className="text-muted-foreground">Keep</dt><dd className="text-foreground">{p.preserve.join("; ")}</dd></div>
            <div><dt className="text-muted-foreground">Change</dt><dd className="text-foreground">{p.update.join("; ")}</dd></div>
            <div><dt className="text-muted-foreground">Who it is for</dt><dd className="text-foreground">{p.coreAudience}</dd></div>
          </dl>
          {ai && <Link href={`/studio/?ids=${p.id}`} className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-primary hover:text-foreground">Make an original successor instead <ArrowRight className="h-4 w-4" /></Link>}
        </div>
        <div>
          <h2 className="display text-2xl">{better.length ? "Look at these first" : "What else is there?"}</h2>
          <p className="mt-4 text-sm leading-6 text-muted-foreground">
            {better.length
              ? `Also ${p.category === "TV" ? "TV" : p.category.toLowerCase()}, with a better score and no more risk.`
              : `No other ${p.category === "TV" ? "TV" : p.category.toLowerCase()} property here beats it on score without adding risk.`}
          </p>
          <div className="mt-2">{better.map((o) => <VerdictRow key={o.property.id} v={o} />)}</div>
        </div>
      </section>

      <section className="flex flex-col gap-6 rounded-md border border-primary/40 bg-primary/[0.06] p-6 md:flex-row md:items-center md:justify-between md:p-8">
        <div>
          <h2 className="display text-2xl">Before you make an offer</h2>
          <p className="mt-2 max-w-2xl leading-7 text-muted-foreground">
            This page does not cover who holds the rights or what they cost. A $199 brief takes your decision on {p.name} and returns a reviewed memo in two business days.
          </p>
        </div>
        <Link href={`/order-report/?property=${encodeURIComponent(p.name)}`} className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded bg-primary px-6 font-medium text-primary-foreground hover:bg-primary/90">
          Request the brief <ArrowRight className="h-4 w-4" />
        </Link>
      </section>

      <details className="mt-10 border-t border-border pt-6 text-sm leading-6 text-muted-foreground">
        <summary className="cursor-pointer text-foreground">How we scored it</summary>
        <div className="mt-4 grid gap-8 md:grid-cols-2">
          <dl className="space-y-2">
            {([["Audience age fit (40%)", p.nostalgiaAlignment], ["Recent buzz (30%)", p.socialBuzz], ["Fit for today (30%)", p.modernRelevance]] as const).map(([k, n]) => (
              <div key={k} className="flex justify-between gap-4 border-b border-border pb-2"><dt>{k}</dt><dd className="font-mono text-foreground">{n}</dd></div>
            ))}
            <div className="flex justify-between gap-4"><dt>Risk, scored apart</dt><dd className={cn("font-mono", riskBand(p.riskScore).text)}>{p.riskScore}</dd></div>
          </dl>
          <div className="space-y-3">
            <p>Our team set the fit, rights and creator inputs by hand in August 2026. Buzz compares recent weeks, so a holiday can lift it. The year-on-year readership above is not part of the score: it is there to test it.</p>
            <p>Our note from August 2026: {p.currentSignal}</p>
          </div>
        </div>
      </details>
    </main>
  );
}

export default function VerdictPage() {
  return <Suspense fallback={<main className="min-h-[60vh] p-8 text-muted-foreground">Loading the verdict…</main>}><VerdictContent /></Suspense>;
}
