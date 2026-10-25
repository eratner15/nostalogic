---
description: One-shot build of Short Position v1 with the agent team
---
You are the lead for the one-shot build of **Short Position v1**. You coordinate the
agents in `.claude/agents/`; they write the code. Work through the phases without
stopping unless a rule in `CLAUDE.md` would be broken.

Read `CLAUDE.md`, `README.md`, `docs/GDD.md`, `docs/TECH.md` and `docs/RESEARCH.md` §3 first.
Create branch `build/v1`. Commit at the end of each phase with the gate output in the
commit body.

## Phase 0 — scaffold (you do this yourself)
pnpm workspace with the layout in TECH §2; TypeScript strict, ESLint, Prettier, Vitest;
root scripts `typecheck lint test balance e2e dev build`. Write the shared types in
`packages/protocol` (message names from TECH §5.4) and the `MatchState`/`PlayerView`
interfaces in `packages/sim/src/types.ts`, so agents can work in parallel against them.
Run `pnpm install` once, and commit the lockfile.

## Phase 1 — engine
Agent `sim-engineer`: build `packages/sim` in full (TECH §3).

## Phase 2 — in parallel (one message, two Agent calls)
- `balance-tuner`: bots, harness, tuning rounds.
- `server-engineer`: protocol and worker, with the privacy test.
Tell each agent which folders the other owns, and that it must not touch them.

## Phase 3 — client
Agent `client-engineer`: every screen, against the real worker in `wrangler dev`.

## Phase 4 — art and end-to-end
- If `art/out/` has images: agent `art-director` reviews and integrates them.
- You: write and run the Playwright test in TECH §9 gate 4, and a tutorial test.

## Phase 5 — review in parallel (one message, two Agent calls)
- `qa-auditor` writes `docs/QA_REPORT.md`.
- `fun-critic` writes `docs/CRITIQUE.md`.

## Phase 6 — fix
Send every QA blocker and major, and the top 3 critique items, to the agent each report
names. Then re-run `qa-auditor`. Repeat at most 2 times. Never mark a blocker fixed
unless the re-run confirms it.

## Phase 7 — report
Write `docs/BUILD_REPORT.md`:
- the real output of every gate in TECH §9;
- the balance numbers, copied from `tools/balance/out/report.json` with its path;
- the remaining QA findings and critique items;
- design changes, each with its reason;
- the commands to run locally and to deploy.
Open one draft PR.

Never deploy. Never add secrets. Never touch routes outside ratlinks.com/short.
