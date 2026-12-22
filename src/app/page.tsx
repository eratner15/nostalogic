"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { DemandChart, PropertySearch, VerdictRow, verdictHref } from "@/components/verdict";
import { useVerdicts, type Verdict } from "@/hooks/use-demand";
import { MONTHS, monthName, moved, STANCE, type Stance } from "@/lib/demand";

const lists: { stance: Stance; title: string; text: string; sort: 1 | -1 }[] = [
  { stance: "agree", title: "Score and audience agree", text: "Good scores that hold or gain readers. Start here.", sort: -1 },
  { stance: "overlooked", title: "Growing, and overlooked", text: "Low scores that the audience is arguing with.", sort: -1 },
  { stance: "leaving", title: "Good score, shrinking audience", text: "Ask why before you option one of these.", sort: 1 },
];

export default function Home() {
  const { list, raw, tide, measured, ready } = useVerdicts();
  const pick = (stance: Stance, sort: number) =>
    list.filter((v) => v.stance === stance).sort((a, b) => (a.demand!.change - b.demand!.change) * sort);
  // The lead story is the strongest case today: the best score that its audience backs.
  const lead: Verdict | undefined = list.find((v) => v.stance === "agree") ?? list.find((v) => v.demand);
  const seasonal = list.filter((v) => v.demand?.season).sort((a, b) => b.property.revivalReadinessScore - a.property.revivalReadinessScore)[0];

  return (
    <main>
      <section className="scanlines relative z-10 border-b border-border">
        <div className="mx-auto max-w-4xl px-4 py-16 md:px-6 lg:py-24">
          <h1 className="display text-5xl leading-[1] md:text-7xl">Is it worth bringing back?</h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-muted-foreground">
            Name a property from 1993 to 1998. See whether people still look for it, what a revival would run into, and what to consider instead.
          </p>
          <div className="mt-8"><PropertySearch library={list.map((v) => v.property)} /></div>
        </div>
      </section>

      {lead?.demand && raw[lead.property.id] && (
        <section className="mx-auto grid max-w-7xl gap-10 px-4 py-16 md:px-6 lg:grid-cols-[0.8fr_1.2fr] lg:items-center">
          <div>
            <h2 className="display text-3xl leading-tight md:text-4xl">{lead.property.name}</h2>
            <p className="mt-4 text-lg leading-8 text-foreground">{STANCE[lead.stance!].title}</p>
            <p className="mt-2 leading-7 text-muted-foreground">
              A typical month now brings {lead.demand.typical.toLocaleString("en-US")} readers, {moved(lead.demand.change)} on the year before.
              {tide !== null && ` The library as a whole is ${moved(tide)}.`}
            </p>
            <Link href={verdictHref(lead.property.id)} className="mt-6 inline-flex items-center gap-2 font-medium text-primary hover:text-foreground">
              Read the verdict <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <DemandChart row={raw[lead.property.id]} name={lead.property.name} />
        </section>
      )}

      {measured > 0 && (
        <section className="border-t border-border">
          <div className="mx-auto max-w-7xl px-4 py-16 md:px-6">
            <h2 className="display text-3xl md:text-4xl">Where the score and the audience part ways</h2>
            <p className="mt-3 max-w-3xl leading-7 text-muted-foreground">
              The percentage is the change in a typical month of readers, year on year. Comparing full years keeps holidays from looking like demand.
              {seasonal && ` ${seasonal.property.name}, for example, peaks every ${MONTHS[seasonal.demand!.season! - 1]}.`}
            </p>
            <div className="mt-10 grid gap-10 md:grid-cols-3">
              {lists.map((l) => {
                const rows = pick(l.stance, l.sort);
                return (
                  <div key={l.stance}>
                    <h3 className="text-lg font-semibold text-foreground">{l.title}</h3>
                    <p className="mt-1 text-sm text-muted-foreground">{l.text}</p>
                    <div className="mt-4 border-t border-border">
                      {rows.slice(0, 5).map((v) => <VerdictRow key={v.property.id} v={v} />)}
                      {!rows.length && <p className="py-4 text-sm text-muted-foreground">None this month.</p>}
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="mt-8 flex flex-wrap items-center justify-between gap-4 text-sm text-muted-foreground">
              <span>{measured} properties measured to {monthName(list.find((v) => v.demand)!.demand!.asOf)}.</span>
              <Link href="/property-library/" className="inline-flex items-center gap-2 font-medium text-primary hover:text-foreground">All properties <ArrowRight className="h-4 w-4" /></Link>
            </div>
          </div>
        </section>
      )}

      {ready && measured === 0 && (
        <section className="mx-auto max-w-4xl px-4 py-14 md:px-6">
          <h2 className="display text-3xl">Highest scores today</h2>
          <div className="mt-6 border-t border-border">{list.slice(0, 6).map((v) => <VerdictRow key={v.property.id} v={v} />)}</div>
        </section>
      )}
    </main>
  );
}
