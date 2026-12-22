/**
 * Audience demand: what monthly Wikipedia readership says about a property.
 * Pure functions, shared by the browser and the tests. "Typical month" is a
 * median, so one viral month or one holiday cannot fake a trend.
 */
export const DEMAND_START = "2015-07";

export type DemandRow = { title: string; asOf: string; views: (number | null)[] };
export type DemandData = Record<string, DemandRow>;

export type DemandSummary = {
  asOf: string;
  /** Median monthly readers over the last 12 months. */
  typical: number;
  /** Change in the typical month against the 12 months before. 0.1 = +10%. */
  change: number;
  peak: { month: string; views: number };
  /** Calendar month (1-12) that leads the year again and again, or null. */
  season: number | null;
};

export type Stance = "agree" | "leaving" | "overlooked" | "flat" | "quiet";

export const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

/** "2015-07" plus n months. */
export function monthAt(index: number, start = DEMAND_START): string {
  const [y, m] = start.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1 + index, 1)).toISOString().slice(0, 7);
}

export const monthName = (month: string) => `${MONTHS[Number(month.slice(5)) - 1]} ${month.slice(0, 4)}`;

export function median(values: number[]): number {
  const s = [...values].sort((a, b) => a - b);
  const mid = s.length >> 1;
  return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
}

/** Null unless the last 24 months are complete: a gap is never read as a fall. */
export function summarize(row: DemandRow | undefined): DemandSummary | null {
  if (!row || row.views.length < 24) return null;
  const last24 = row.views.slice(-24);
  if (last24.some((v) => v === null)) return null;
  const prior = median(last24.slice(0, 12) as number[]);
  const typical = median(last24.slice(12) as number[]);
  if (prior <= 0) return null;
  let best = 0;
  row.views.forEach((v, i) => { if ((v ?? -1) > (row.views[best] ?? -1)) best = i; });
  return {
    asOf: row.asOf,
    typical: Math.round(typical),
    change: typical / prior - 1,
    peak: { month: monthAt(best), views: row.views[best] ?? 0 },
    season: seasonOf(row.views),
  };
}

/**
 * A season: the same calendar month leads at least 3 of the last 4 twelve-month
 * blocks, with at least 1.6 times that block's typical month each time.
 */
export function seasonOf(views: (number | null)[]): number | null {
  const wins = new Map<number, number>();
  for (let block = 0; block < 4; block++) {
    const end = views.length - block * 12;
    if (end < 12) break;
    const year = views.slice(end - 12, end);
    if (year.some((v) => v === null)) continue;
    const top = Math.max(...(year as number[]));
    if (top < 1.6 * median(year as number[])) continue;
    const month = Number(monthAt(end - 12 + year.indexOf(top)).slice(5));
    wins.set(month, (wins.get(month) ?? 0) + 1);
  }
  for (const [month, n] of wins) if (n >= 3) return month;
  return null;
}

/**
 * Does the audience back the score? 65 is the Watch line of the score bands.
 * The change is judged against the tide, the library's own median change: when
 * all of Wikipedia loses readers, that says nothing about one property.
 */
export function stanceOf(score: number, change: number, tide = 0): Stance {
  const against = (1 + change) / (1 + tide) - 1;
  if (score >= 65) return against >= 0.05 && change > 0 ? "agree" : against <= -0.1 && change < 0 ? "leaving" : "flat";
  return against >= 0.1 && change > 0 ? "overlooked" : "quiet";
}

export const STANCE: Record<Stance, { title: string; line: string }> = {
  agree: { title: "The score and the audience agree.", line: "It scores well, and it is keeping or gaining readers better than most of the library." },
  leaving: { title: "The score likes it. The audience is leaving.", line: "Find out why readers are falling away before you spend." },
  overlooked: { title: "The score may be missing this one.", line: "It scores low, but its audience is growing against the trend." },
  flat: { title: "A good score, and an ordinary audience.", line: "Its readership is moving with the rest of the library, up or down." },
  quiet: { title: "Nothing here argues for a revival yet.", line: "The score is low, and the audience is not growing enough to challenge it." },
};

/** "up 12%", "down 8%", for use in a sentence. */
export const moved = (x: number) => (Math.round(x * 100) === 0 ? "level" : `${x > 0 ? "up" : "down"} ${Math.abs(Math.round(x * 100))}%`);

export const percent = (x: number) => `${x > 0 ? "+" : ""}${Math.round(x * 100)}%`;
