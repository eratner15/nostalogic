# Short Position — non-negotiables

## What this is
A browser party game (4–8 players, ~40 minutes): a co-op factory tycoon where one
executive has secretly shorted the stock. Design: `docs/GDD.md`. Tech: `docs/TECH.md`.
Art: `docs/ART_BIBLE.md`. Steam comes after the browser version (`docs/STEAM.md`).

## Numbers
- Every tunable number lives in `config/balance.json`. No literal tuning numbers in code.
- Every balance claim (win rates, detection rate, game length) comes from the
  `tools/balance` report. Never type a balance figure into docs, UI or store copy by hand.
- `config/balance.json` values are untuned guesses until the harness has run.

## Privacy is the game
- The server sends each player only `viewFor(state, seat)`.
- No message to one seat may contain another seat's private info or the Short Seller's identity.
- The privacy test must pass before any merge.

## Truth rules
- All people, companies, analysts and news outlets in the game are fictional.
- No real logos, brands or likenesses in art or copy.
- No invented reviews, ratings, awards, player counts or press quotes on any page or store listing.
- Do not repeat the "farther than 83% of Steam games" claim from the original concept
  pitch. It is unverified.
- The working title "Short Position" had no hits on Steam, itch.io, the app stores or
  USPTO on 2026-10-24, but BoardGameGeek still needs a manual check, and none of this is a
  legal clearance (`docs/RESEARCH.md` §1). Keep the title in one config constant.

## Art
- No text inside images. All text is DOM text.
- The client must run with placeholder art when an asset is missing.

## Secrets and deploys
- No secrets in files, commits, logs or chat. Use `wrangler secret put`.
- `OPENAI_API_KEY` is read from the environment by `art/generate.mjs` only.
- Deploy only on Evan's explicit "deploy it". Never add routes to other Workers.
- The game lives at `https://ratlinks.com/short/`. Every URL in the client and server
  sits under `/short/`. The rest of ratlinks.com belongs to something else: never
  change its pages, Workers or routes.

## Workflow
- Work on a branch, open a draft PR, report the output of every gate in `docs/TECH.md` §9.
- Write to Evan in Simplified Technical English: short sentences, active voice,
  numbered steps, conclusion first.
