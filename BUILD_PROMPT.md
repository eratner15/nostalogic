# One-shot build prompt — Short Position v1 (browser)

**Preferred:** open Claude Code in this repository and type `/build`. That runs the same build
with the agent team in `.claude/agents/` (see `README.md`). Use the text below only for a
session without the agents: paste everything below the line.

---

Build **Short Position v1**, a browser party game, from the specs in this repository.
Work autonomously through the milestones below. Do not stop to ask unless a rule in
`CLAUDE.md` would be broken.

## Read first (in this order)
1. `CLAUDE.md` — the rules. They override everything else.
2. `docs/GDD.md` — what the game is.
3. `docs/TECH.md` — how it is built, the repository layout and the test gates.
4. `config/balance.json` — every tunable number.
5. `docs/ART_BIBLE.md` and `art/manifest.json` — look, palette, asset ids.
6. `docs/RESEARCH.md` — prior art and design lessons. Apply the lessons.

## Milestones (finish each, with its tests green, before the next)

1. **Scaffold.** pnpm workspace with the layout in TECH §2. TypeScript strict, ESLint,
   Prettier, Vitest. Root scripts: `typecheck`, `lint`, `test`, `balance`, `e2e`, `dev`, `build`.
2. **Simulation (`packages/sim`).** Everything in TECH §3 and GDD §3–§8. All numbers from
   `config/balance.json` (load and validate it with zod). Tests: determinism (same seed +
   intents → same state hash), each department's actions and delays, price model, audit
   cost escalation and freeze, vote majority rules, autopilot after firing, Clean
   Restatement, analyst notes, emergency loan, end-of-game outcome.
3. **Bots and balance (`packages/bots`, `tools/balance`).** As TECH §7–§8. Run
   `pnpm balance --games 2000 --players 5`. Then tune `config/balance.json` toward
   `balance_targets` for at most 5 rounds. Change one group of values per round and log
   each round (values changed, results) in `tools/balance/TUNING.md`. If a target is still
   missed after 5 rounds, stop tuning and say which and why. Never claim a target is met
   unless the final report shows it.
4. **Protocol and server (`packages/protocol`, `apps/worker`).** As TECH §4–§5: zod message
   schemas, GameRoom Durable Object with WebSocket hibernation, alarms for timers, room
   codes, reconnect tokens, bot fill and bot takeover, rate limits. Tests: the **privacy
   test** (TECH §4) over a full bot match, reconnect, timer expiry, vote flow.
5. **Client (`apps/web`).** All screens in TECH §6.1, built against placeholder art first
   (coloured shapes + labels). Use the palette tokens in ART_BIBLE §3 as CSS variables;
   check every text/background pair for WCAG AA contrast. Satirical, playful copy in the
   voice of GDD §12. The reveal sequence (GDD §9) must feel like the payoff: spotlight,
   portrait flip to The Bear, big numbers, "Best cover-ups", "Honest disasters",
   "Paranoia bill", and a downloadable result card PNG.
6. **Art.** Load assets from `art/out/` by manifest id. If a file is missing, keep the
   placeholder. Convert used PNGs to WebP at the display sizes during `build`.
   Do not generate images in this session.
7. **End-to-end.** Playwright test from TECH §9 gate 4: 4 browser contexts + 1 bot, full
   4-quarter match on a 3-second week timer, reaches the reveal. Also a tutorial-quarter test.
8. **Polish pass.** Keyboard shortcuts, reduced motion, phone spectator view, sound effects
   (short, generated or CC0 with the licence noted in `apps/web/public/sfx/LICENSES.md`).
9. **Report.** Write `docs/BUILD_REPORT.md`: what was built, the output of every gate in
   TECH §9, the final balance report numbers (copied from the report file, with its path),
   known gaps, and the exact commands to run locally and to deploy.

## Rules for this session
- Commit at the end of each milestone on branch `build/v1` with the gate output in the
  commit message body. Open one draft PR at the end.
- Do NOT deploy. Do NOT add any secret. Evan deploys with "deploy it".
- Build for the home `https://ratlinks.com/short/` (TECH §10): every client and server
  path sits under `/short/`. Put the two ratlinks.com routes in `wrangler.toml`, but do
  not run a deploy. Test locally with `wrangler dev` at `/short/`.
- Do not edit `docs/GDD.md` silently. If the design must change to work, add a
  "Design changes" section to `docs/BUILD_REPORT.md` with the reason.
- Fictional names only. No text in images. No invented player counts or reviews anywhere.
