---
description: One improve loop on Short Position — critique, balance, QA, then fix the top items
argument-hint: "[focus, e.g. 'the reveal' or 'onboarding'] (optional)"
---
Run one improve loop on Short Position. Focus, if given: $ARGUMENTS

1. Create branch `improve/<yyyy-mm-dd>-<short-focus>` from the latest main.
2. In parallel (one message, three Agent calls):
   - `fun-critic` (with the focus, if any) → `docs/CRITIQUE.md`;
   - `balance-tuner`: run the harness only (no tuning) → report;
   - `qa-auditor` → `docs/QA_REPORT.md`.
   If `playtests/` has human session notes, give them to `fun-critic` as the main evidence.
3. Make a backlog in `docs/BACKLOG.md`: every QA blocker first, then critique items ranked
   by impact on fun divided by effort. Keep at most 5 items for this loop.
4. Send each item to its owner agent (sim-engineer, balance-tuner, server-engineer,
   client-engineer, art-director). Run agents in parallel only when they own different folders.
5. Re-run every gate in `docs/TECH.md` §9 and `qa-auditor`. A loop with a failing gate
   ends with that gate fixed or the change reverted, never with a red gate.
6. Append to `docs/CHANGELOG.md`: what changed, why (with evidence and file paths), and the
   before and after numbers from the balance report.
7. Open a draft PR. Do not deploy.
