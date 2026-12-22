/** Readership rules: medians, seasons, gaps, and a refresh that stops at a rate limit. */
import assert from "node:assert/strict";
import { test } from "node:test";
import { historyStart, monthAt, seasonOf, stanceOf, summarize } from "../src/lib/demand";
import { fetchMonthly, lastFullMonth, refreshDemand } from "./demand";
import { movedPage } from "./index";
import { getRevivalReadinessScore, modelYear } from "../src/lib/scoring";

const flat = (n: number, v: number): (number | null)[] => Array.from({ length: n }, () => v);
const row = (views: (number | null)[]) => ({ title: "T", asOf: "2026-11", views });

test("change compares typical months, so one viral month is not growth", () => {
  const views = [...flat(12, 100), ...flat(12, 100)];
  views[20] = 100_000;
  assert.equal(summarize(row(views))?.change, 0);
  assert.equal(summarize(row([...flat(12, 100), ...flat(12, 150)]))?.change, 0.5);
});

test("a gap in the last 24 months gives no reading, never a fall", () => {
  const views = [...flat(12, 100), ...flat(12, 100)];
  views[23] = null;
  assert.equal(summarize(row(views)), null);
  assert.equal(summarize(undefined), null);
});

test("a renamed article starts its history after the jump, and a recent rename gives no reading", () => {
  const old = [...flat(40, 50), ...flat(40, 5000)];
  assert.equal(historyStart(old), 40);
  assert.equal(summarize(row(old))?.change, 0);
  assert.equal(summarize(row([...flat(60, 5000), ...flat(10, 40)])), null);   // moved away ten months ago
  assert.equal(historyStart([...flat(5, null as unknown as number), ...flat(30, 10)]), 5);
  const viral = flat(60, 100);
  viral[30] = 90_000;
  assert.equal(historyStart(viral), 0);
});

test("a season needs the same month to lead at least three of four years", () => {
  const december = flat(48, 100).map((v, i) => (monthAt(i).endsWith("-12") ? 900 : v));
  assert.equal(seasonOf(december), 12);
  const once = flat(48, 100);
  once[5] = 900;
  assert.equal(seasonOf(once), null);
});

test("stance names agreement and disagreement between score and audience", () => {
  assert.equal(stanceOf(80, 0.2), "agree");
  assert.equal(stanceOf(80, -0.3), "leaving");
  assert.equal(stanceOf(50, 0.2), "overlooked");
  assert.equal(stanceOf(70, 0), "flat");
  assert.equal(stanceOf(50, 0), "quiet");
  // Everything fell 20%: a fall of 20% is the tide, and holding level is not called growth.
  assert.equal(stanceOf(80, -0.2, -0.2), "flat");
  assert.equal(stanceOf(80, -0.05, -0.2), "flat");
  assert.equal(stanceOf(80, -0.4, -0.2), "leaving");
});

test("scores do not jump on January 1", () => {
  const p = { year: 1998, socialBuzz: 70, modernRelevance: 75 };
  const before = getRevivalReadinessScore(p, modelYear(new Date("2026-12-31T23:59:00Z")));
  const after = getRevivalReadinessScore(p, modelYear(new Date("2027-01-01T00:01:00Z")));
  assert.equal(before, after);
  assert.ok(Math.abs(modelYear(new Date("2026-07-02T12:00:00Z")) - 2026) < 0.01);
});

test("the last full month waits three days for Wikimedia to publish", () => {
  assert.equal(lastFullMonth(new Date("2026-12-22T00:00:00Z")), "2026-11");
  assert.equal(lastFullMonth(new Date("2027-01-02T00:00:00Z")), "2026-11");
  assert.equal(lastFullMonth(new Date("2027-01-05T00:00:00Z")), "2026-12");
});

const items = (list: [string, number][]) => new Response(JSON.stringify({ items: list.map(([timestamp, views]) => ({ timestamp, views })) }));

test("fetchMonthly leaves missing months null and refuses a row without its newest month", async () => {
  const ok = await fetchMonthly((async () => items([["2015070100", 5], ["2015090100", 7]])) as typeof fetch, "A B", "2015-09");
  assert.deepEqual(ok.views, [5, null, 7]);
  const late = await fetchMonthly((async () => items([["2015070100", 5]])) as typeof fetch, "A B", "2015-09");
  assert.equal(late.views, null);
});

test("refreshDemand saves good rows, skips a failure, and stops at a 429", async () => {
  const saved: unknown[] = [];
  const due = ["a", "b", "c", "d"].map((id) => ({ id, title: id }));
  const DB = { prepare: (sql: string) => ({ bind: (...args: unknown[]) => ({ all: async () => ({ results: due }), run: async () => { if (sql.startsWith("INSERT")) saved.push(args[0]); } }) }) } as unknown as D1Database;
  const fetcher = (async (url: unknown) => {
    const title = String(url).split("/user/")[1][0];
    return title === "a" ? items([["2026110100", 9]]) : new Response("", { status: title === "b" ? 404 : 429 });
  }) as typeof fetch;
  const log = await refreshDemand({ DB }, new Date("2026-12-22T00:00:00Z"), fetcher);
  assert.deepEqual(saved, ["a"]);
  assert.deepEqual(log, { asOf: "2026-11", due: 4, saved: 1, failed: 1, limited: true });
});

test("retired pages redirect and keep their property", () => {
  const to = (u: string) => movedPage(new URL(`https://x.test${u}`));
  assert.equal(to("/analysis-tools/?propertyId=daria-1997"), "https://x.test/verdict/?id=daria-1997");
  assert.equal(to("/remix-lab/"), "https://x.test/studio/");
  assert.equal(to("/market-intelligence/"), "https://x.test/property-library/");
  assert.equal(to("/analysis-tools/?propertyId=%22%3E"), "https://x.test/property-library/");
  assert.equal(to("/verdict/"), null);
});
