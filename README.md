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
| `art/CODEX_PROMPT.md` | Paste into Codex to make and review the art |

## Order of work

1. Evan: pick the final name (see `docs/RESEARCH.md`).
2. Evan: run `art/CODEX_PROMPT.md` in Codex. Approve the 3-image style probe, then the full run.
3. Optional but cheap: one paper playtest evening (`docs/PLAYTEST.md`).
4. Claude Code: run `BUILD_PROMPT.md` in a new session on this repository.
5. Evan: playtest, then say "deploy it".
6. Steam: follow `docs/STEAM.md`.
