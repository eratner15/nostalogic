# Short Position (working title)

A co-op factory tycoon for 4–8 players where one executive has secretly shorted the stock.
Browser first, Steam after.

## What is in this kit

| File | What it is |
|---|---|
| `CLAUDE.md` | Rules for every build session |
| `BUILD_PROMPT.md` | The one-shot build prompt for Claude Code |
| `docs/GDD.md` | Game design: roles, departments, audits, earnings call, vote, reveal |
| `docs/TECH.md` | Architecture, protocol, privacy rule, bots, balance harness, test gates |
| `docs/ART_BIBLE.md` | Look and feel, palette, cast, prompt rules |
| `docs/RESEARCH.md` | Name check, prior art, design lessons, Steam path, tech limits (sourced) |
| `docs/STEAM.md` | Steam plan after the browser launch |
| `docs/PLAYTEST.md` | Paper test and playtest questions |
| `config/balance.json` | Every tunable number (untuned until the harness runs) |
| `art/manifest.json`, `art/PROMPTS.md` | 60 image assets with prompts (built by `art/build_manifest.py`) |
| `art/generate.mjs` | Image generator (OpenAI Images API; key from the environment) |
| `art/CODEX_PROMPT.md` | The Codex task: make and review the art (`MODE=PROBE` or `MODE=FULL`) |
| `art/LOCAL_SESSION_PROMPT.md` | Paste into a local Claude Code session; it calls Codex for you |

## The agent team (`.claude/agents/`)

| Agent | Owns | Edits code? |
|---|---|---|
| `sim-engineer` | `packages/sim`: rules, engine, determinism | yes |
| `balance-tuner` | `packages/bots`, `tools/balance`, `config/balance.json` | yes |
| `server-engineer` | `packages/protocol`, `apps/worker`, the privacy test | yes |
| `client-engineer` | `apps/web`: screens, copy, accessibility, the reveal | yes |
| `art-director` | Art review and integration; asks Codex for redos | art only |
| `fun-critic` | Plays bot matches, writes `docs/CRITIQUE.md` | no |
| `qa-auditor` | Privacy, truth rules, gates, security; writes `docs/QA_REPORT.md` | no |

Commands (type them in Claude Code inside this repo):
- `/art probe`, then `/art full`: make the art with Codex.
- `/build`: the one-shot v1 build. The lead runs the agents in phases and in parallel where safe.
- `/improve [focus]`: one loop of critique + balance + QA, then fixes to the top 5 items.

`.claude/settings.json` pre-approves the routine commands and always asks before
`wrangler deploy`, `wrangler secret` and `git push`.

## Order of work

1. Evan: pick the final name (see `docs/RESEARCH.md`).
2. Evan: in a local Claude Code session, paste `art/LOCAL_SESSION_PROMPT.md` (it calls Codex). Approve the 3-image style probe, then the full run.
3. Optional but cheap: one paper playtest evening (`docs/PLAYTEST.md`).
4. Claude Code: type `/build` in this repository.
5. After playtests: `/improve`, as often as needed.
6. Evan: say "deploy it" (the game goes to https://ratlinks.com/short/).
7. Steam: follow `docs/STEAM.md`.
