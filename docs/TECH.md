# Short Position — Technical Specification

## 1. Stack (browser first, Steam later)

| Part | Choice | Why |
|---|---|---|
| Language | TypeScript, strict | One language for the simulation, server, client and bots |
| Monorepo | pnpm workspaces | Shared `sim` package |
| Simulation | `packages/sim`: pure, deterministic, seeded RNG, no I/O | The same code runs on the server, in bots and in the balance harness |
| Server | Cloudflare Worker + one Durable Object per game room, WebSocket Hibernation API | Matches the existing cafecito stack; a room is a natural Durable Object |
| Storage | Durable Object storage for live rooms; D1 for finished-match summaries (anonymous) | Balance analytics after launch |
| Client | Vite + TypeScript. PixiJS (current major, check at build time) for the animated map and ticker; plain DOM + CSS for panels, chat, call and vote | Panels are text-heavy and need accessibility; the map needs animation |
| Audio | Howler.js or WebAudio, short SFX only | Ticker blips, gavel, cash register |
| Tests | Vitest (sim, server), Playwright (end-to-end with bot clients) | |
| Steam (phase 2) | Electron or Tauri wrapper + steamworks.js; same server | See `docs/STEAM.md` |

## 2. Repository layout

```
short-position/
  CLAUDE.md                 rules for every build session
  BUILD_PROMPT.md           the one-shot build prompt
  config/balance.json       every tunable number (single source)
  docs/                     GDD, TECH, ART_BIBLE, STEAM, PLAYTEST, RESEARCH
  art/                      manifest.json, PROMPTS.md, generate.mjs, CODEX_PROMPT.md, out/
  packages/sim/             engine: state, actions, resolve(), price model, events, logs
  packages/bots/            honest bot, short-seller bot, autopilot bot
  packages/protocol/        message types (zod schemas) shared by client and server
  apps/worker/              Worker entry + GameRoom Durable Object
  apps/web/                 Vite client
  tools/balance/            headless harness: N games → report.json + report.md
```

## 3. Simulation engine (`packages/sim`)

- `createMatch(seed, config, seats) → MatchState`
- `submitIntent(state, seat, intent) → state` (validation only; queued until week end)
- `resolveWeek(state) → { state, events }` (applies queued intents, delays, production,
  shipments, contracts, cash, breakdowns, price ticks)
- `resolveQuarter(state) → { state, report }` (earnings, price model, consensus for next quarter)
- `applyVote(state, votes) → state`
- `viewFor(state, seat) → PlayerView` (public state + that seat's private, noisy info)
- `auditLog(state, dept) → AuditEntry[]` (action + the view snapshot the actor had)
- RNG: one seeded PRNG (e.g. sfc32) per match; separate streams for world noise and for
  each department's private noise so that views are reproducible.
- Determinism test: the same seed + the same intents → byte-identical state hash.
- All numbers come from `config/balance.json`. No literal tuning numbers in engine code.

## 4. Privacy rule (the most important server rule)
- The server sends each socket ONLY `viewFor(state, seat)`.
- The Short Seller identity and strike card go only to that seat.
- A test spins up a full match and asserts that no message sent to seat A contains any
  private field of seat B, and that no honest seat ever receives the role assignment.
- Audit results are public by design and contain only the audited seat's NOISY view,
  never the true hidden values.

## 5. Game room (`apps/worker`, Durable Object `GameRoom`)

### 5.1 Lifecycle
`lobby → tutorial? → operations(week 1..6) → earnings_call → vote → … (×4) → reveal → closed`

### 5.2 Timers
Use Durable Object alarms for week, call and vote deadlines. The week ends at the alarm
or when every active human is Ready. Bots act instantly.

### 5.3 Joining
- `POST /short/api/rooms` → `{ code }` (6 letters, no ambiguous characters).
- `GET /short/ws/:code?name=…&token=…` → WebSocket. A reconnect token (random, in localStorage)
  lets a player rejoin the same seat after a drop.
- No accounts. Display names are filtered for length and blocked words.
- If a human leaves for more than 90 seconds, a bot takes the seat (autopilot settings,
  same role). The human can take it back on reconnect.

### 5.4 Messages (zod schemas in `packages/protocol`)
Client → server: `join`, `ready`, `intent`, `claim`, `audit_request`, `chat`,
`statement`, `vote`, `analyst_note`, `emote`.
Server → client: `welcome` (seat, role card if Short Seller), `view` (full PlayerView on
join, then diffs), `tick` (timer), `week_result`, `quarter_report`, `audit_result`,
`vote_result`, `chat`, `reveal`, `error`.
Rate limit: 5 messages per second per socket; chat 1 per second, 200 chars.

### 5.5 Load
8 players × ~1 message per second for ~40 minutes per room. One Durable Object per room
handles this easily. Use the hibernation API so idle lobbies cost little. (Check current
limits and pricing in `docs/RESEARCH.md`.)

## 6. Client (`apps/web`)

### 6.1 Screens
1. Title (key art, Create game, Join with code, How to play).
2. Lobby (seats, bot fill toggle, options: quarters, week timer, two Short Sellers at 7+).
3. Role reveal (honest card or the Short Seller card with the strike price; 5 seconds; hold-to-peek).
4. Operations: map (centre), my department panel (right), company dashboard and ticker
   (top), chat and claims feed (left), timer and Ready (bottom).
5. Audit result overlay (ledger style).
6. Earnings call (podium scene, P&L, price breakdown, statements).
7. Board vote (boardroom scene, portraits, vote buttons, live count hidden until close).
8. Reveal sequence (GDD §9) and result card download.
9. Analyst mode (fired players): note composer, audit button, chat.

### 6.2 Layout and access
- Desktop and tablet landscape first (≥ 1024 px). Phones get a spectator view.
- Never use colour alone: price up/down uses arrows and signs as well as colour.
- All text is real DOM text (no text baked into images). Minimum body size 14 px.
- Keyboard: number keys pick actions, Enter = Ready, T = chat.
- Reduced-motion setting turns off ticker scroll and screen shake.

### 6.3 Art integration
Assets come from `art/out/` via `art/manifest.json` ids. The client must run with
placeholder art (coloured shapes + labels) when an asset is missing, so the build never
waits on art.

## 7. Bots (`packages/bots`)
- **Honest bot:** estimates action values from its noisy view; picks with softmax
  (temperature in config) so it makes human-like mistakes.
- **Short Seller bot:** picks actions that lower expected price while keeping each
  action's regret inside the honest bots' regret distribution (a percentile cap in config).
  Makes false claims at a configurable rate.
- **Voting bot:** votes to fire the executive with the highest observed regret if it
  exceeds a threshold; otherwise "no change".
- **Autopilot:** honest bot at reduced efficiency.

## 8. Balance harness (`tools/balance`)
`pnpm balance --games 5000 --players 5` writes `tools/balance/out/report.json` and
`report.md` with: honest-only win rate, win rate with a Short Seller, detection rate,
mean audits and firings per game, price paths (percentiles), share of games decided before
Q4. It compares each result with `balance_targets` and exits non-zero when a target is
missed. Every balance number quoted anywhere must come from this report.

## 9. Testing gates (the build is not done until all pass)
1. `pnpm typecheck` and `pnpm lint` clean.
2. `pnpm test`: sim unit tests, determinism, privacy, price model, vote rules, audit costs.
3. `pnpm balance --games 2000`: runs and writes a report (targets may miss in v1; the
   report must say which).
4. `pnpm e2e`: Playwright opens 4 browser contexts, creates a room, fills to 5 with a bot,
   plays a full 4-quarter match on a 3-second week timer, and reaches the reveal screen.
5. Lighthouse on the title screen: performance ≥ 80, accessibility ≥ 90.

## 10. Deployment
- Worker name `short-position`. Home: **`https://ratlinks.com/short/`** (decided by Evan).
- `wrangler.toml` routes: `{ pattern = "ratlinks.com/short", zone_name = "ratlinks.com" }`
  and `{ pattern = "ratlinks.com/short/*", zone_name = "ratlinks.com" }`. Keep
  `workers_dev = true` so the game can be tested on workers.dev before the route goes live.
- The Worker 301-redirects bare `/short` to `/short/`.
- Everything lives under the `/short` prefix: Vite `base: "/short/"`, assets at
  `/short/assets/*`, API at `/short/api/*`, WebSocket at `/short/ws/:code`, share links as
  `https://ratlinks.com/short/?room=CODE`. No absolute root paths anywhere in the client.
- The rest of ratlinks.com is served by something else. Do not touch it, its Workers or
  its routes. On 2026-10-24, `ratlinks.com/` returned 200 through Cloudflare and
  `/short` and `/short/` returned 404, so the path was free.
- Evan confirmed on 2026-10-24 that ratlinks.com is on the same Cloudflare account as
  the other deploys. If `wrangler deploy` still reports that the zone cannot be found,
  stop and tell Evan. Do not change the route to work around it.
- Deploy only on Evan's explicit "deploy it".
- No secrets are needed for v1. If any are added later: `wrangler secret put`, never in files.
