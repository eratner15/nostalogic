# Short Position — Game Design Document

Working title. Check the name before any public use (see `docs/RESEARCH.md`).

## 1. Pitch

A co-op factory tycoon for 4–8 players where one executive has secretly shorted the stock.
Everyone runs one industrial company together. The traitor has no kill button and no
sabotage minigame. The traitor plays the factory game badly on purpose, and every bad move
must look like an honest mistake. Suspicion is expensive: audits cost cash and spook the
market. Four quarters, about 40 minutes.

**Design pillar 1 — The work is where you lie.** Every traitor action is a normal action.
**Design pillar 2 — Honest people make mistakes too.** Private, noisy information and
delayed effects make honest errors common. Without them, the game fails.
**Design pillar 3 — Paranoia is a cost.** Audits, firings and public accusations all move
the share price down. The traitor can win by making the team do the damage.
**Design pillar 4 — Nobody sits out.** A fired executive keeps playing as an analyst.
**Design pillar 5 — Cunning and fun, never dry.** Satire of corporate speak, big
expressive characters, fast decisions, a dramatic reveal at the end.

## 2. Players, roles and win conditions

- 4–8 players. Bots fill empty seats (same bot code as the balance harness).
- Each player is the executive of one **department**. Departments 1–4 are always in play.
  Departments 5–8 join in seat order as player count rises.
- At setup, one player is secretly the **Short Seller** (the traitor). At 7–8 players,
  a lobby option allows two Short Sellers who do NOT know each other (default: one).
  A second lobby option, "maybe no Short Seller", can deal zero Short Sellers
  (chance in config). Then everyone is honest and wins if the price reaches the target.
- The Short Seller sees the **strike price** on a private card. Everyone sees the
  **target price** (the same number; see §7).

| Outcome after the Q4 earnings call | Honest executives | Short Seller |
|---|---|---|
| Share price ≥ target | win | lose |
| Share price < target | lose | win |

Firing the Short Seller does NOT end the game. The short position stays open. The team
gets a one-time "Clean Restatement" price bonus (config), and the Short Seller continues
as an analyst (§6). This keeps the end-of-game reveal meaningful in every game.

## 3. The company

### 3.1 Resources (only three goods, plus cash)
- **Ore** (from mines) → **Steel** (from smelters) → **Machines** (from the works).
- **Cash.** Every cost and revenue is cash. Cash below zero triggers an emergency loan at a
  punitive rate and a price hit.
- **Coal** is an input cost for smelting, bought by Procurement (dept 6) or at spot price.

### 3.2 The map
A small node graph, not a grid. Players do not place buildings freely; they build on slots.
- 3 mine sites (each has a hidden ore grade that drifts each quarter).
- 3 smelter slots.
- 1 machine works (2 upgrade levels).
- 2 warehouses slots (one at the mines, one at the port).
- Rail links between nodes, each with capacity per week.
- 1 port (where contracts deliver).
- HQ tower (cosmetic; shows the stock ticker and the mood of the board).

### 3.3 Time
- 4 quarters. Each quarter = 6 **weeks** of operations, then the earnings call and vote.
- A week lasts 60 seconds of real time (config). All executives act at the same time.
  The server resolves the week when the timer ends or when everyone presses Ready.
- Target length: about 10 minutes per quarter, 40 minutes total.

## 4. Departments

Each department has private information, a short action list and a weekly budget.
Private information is NOISY even for its owner (an error band), so honest players can
be wrong. Every action is logged with a snapshot of exactly what the actor could see.

| # | Department | Private information (only this exec sees it) | Actions (each costs cash) | Natural honest mistake | Example traitor play |
|---|---|---|---|---|---|
| 1 | Mining | Survey reports: ore grade per mine ± error | Open/close shaft, set extraction rate, commission survey | Over-mining a mine whose grade is falling | Push the low-grade mine, "the survey looked fine" |
| 2 | Smelting | Smelter efficiency, breakdown risk per smelter | Build smelter, set ore mix, schedule maintenance | Skipping maintenance before a rush | Delay maintenance until a contract week |
| 3 | Logistics | Rail capacity and delay forecast per link | Route shipments, buy rail cars, build warehouse | Routing through a link that then jams | Overbuild a warehouse; route ore to the wrong smelter |
| 4 | Sales | Full contract text, including penalty clauses | Sign or decline contracts, set spot price | Signing a contract the plant cannot fill | Sign the deal with the penalty on page 4 |
| 5 | Treasury | 6-week cash-flow forecast | Take or repay loans, buy back shares, hedge coal | Over-borrowing in a good quarter | Take a loan with a balloon payment in Q4 |
| 6 | Procurement | Coal price forecast | Buy coal spot or forward | Locking a forward price before a drop | Buy forward at the top |
| 7 | Investor Relations | Analyst consensus for this quarter | Set guidance, schedule a roadshow | Guiding too high after one good month | Over-guide so a decent quarter reads as a miss |
| 8 | R&D | Success chance of each project | Fund projects (yield, automation, quality) | Funding a long project that pays after Q4 | Fund only projects that cannot pay back in time |

Rules for all departments:
- **At most 2 actions per week** (config). The factory must leave attention free for
  reading the others (§14, lesson 1).
- An action's full effect lands 1–3 weeks later (config per action). Delay is what makes
  cause and effect hard to read in real time.
- Every department has one "safe" action each week (do nothing / hold). Doing nothing is
  allowed but has an opportunity cost the earnings call makes visible.
- Departments depend on each other: Mining feeds Smelting, Smelting feeds Logistics and
  the works, Sales commits the company to delivery dates. Blame flows along these links.

## 5. Suspicion tools

### 5.1 Audit
- Any executive or analyst can request an audit of one department, at any time during
  operations. Max one audit per department per quarter.
- Cost: cash (config) and an immediate share-price hit (config, "investors notice").
  The audited department is frozen for the rest of that week.
- Result (visible to everyone): the department's decision log for the current and
  previous quarter. Each entry shows the action, the week, and the private information
  the executive saw at that moment (their noisy view, not the truth).
- The audit does NOT say "guilty". Players judge. Honest players will have bad entries.
- The game shows "audit fatigue": each extra audit in a quarter costs more and hits the
  price harder (config). This stops the team from auditing everyone every week.

### 5.2 Public claims
- During operations, any executive can post a short claim from a template, e.g.
  "Mining: grade at Mine 2 is fine", "Sales: no penalty clauses this week".
- Claims are logged next to the private information the claimer saw. An audit shows
  whether the claim matched what they saw. Lying in a claim is allowed and is the main
  way to frame others or cover yourself.

## 6. Earnings call and board vote

### 6.1 Earnings call (2 minutes, config)
1. The screen shows the quarter: revenue, costs, profit, earnings per share versus
   guidance and consensus, and the share price move with its causes broken down
   (operations, guidance miss or beat, audits, firings, analyst notes, events).
2. Each department's P&L line is shown.
3. Each executive gets one statement (typed, 140 characters, optional) shown as a
   speech bubble on their portrait. Text chat stays open throughout.

### 6.2 Board vote (60 seconds, config)
- Every player votes, analysts included (fired players keep their vote; see §14): fire one
  named active executive, or "no change".
- A strict majority of all players fires that executive. Ties and no majority mean no change.
- Firing cost: the price drops (config, "management turmoil"), and the department goes to
  **autopilot** for the rest of the game (a weak bot at reduced efficiency, config).
- If the fired executive was the Short Seller, the team gets the Clean Restatement bonus
  next quarter. The identity is NOT revealed until the end of the game; the bonus shows
  only as "restatement effect" in the next call, which a sharp team can read.
  (Design note: test both "reveal on firing" and "hidden until end" in playtests.
  Default hidden; it keeps the vote tense.)

### 6.3 Analysts (fired executives)
- A fired executive becomes an analyst and stays in chat.
- Analysts keep their board vote.
- Once per quarter, an analyst publishes a note: Buy, Hold or Sell, with a one-line reason.
  A note moves the price a little (config). A Short Seller analyst will publish Sell
  notes; an honest analyst will publish Buy notes. Notes are another clue.
- Analysts can request audits (they pay from a small analyst budget, not company cash).

## 7. The share price

Price after each quarter (all coefficients in `config/balance.json`):

```
price_next = price
  × (1 + k_earnings × earnings_surprise)      // EPS vs consensus
  × (1 + k_guidance × guidance_gap)           // next-quarter guidance vs consensus
  × (1 − audit_hits − firing_hits)            // paranoia costs, accumulated in quarter
  × (1 + analyst_notes)                       // small
  × (1 + event_shock)                         // random market event card, small
```

Within a quarter, audit and firing hits apply at once (the ticker drops on screen),
so players feel the cost when they act.

The target price is set from the starting price by `target_multiplier` in the config.
The balance harness tunes it (see §11) so that with no Short Seller, honest bots reach the
target in about 85% of games, and with one Short Seller bot the honest team wins in
about 50% of games. These are TARGETS for tuning, not measured results.

## 8. Events
One market event card per quarter, drawn at week 3. Public. Examples: coal price spike,
rail strike on one link, steel demand boom, a rival's recall, a rumour (price wobble).
Events add noise so that not every bad week is somebody's fault.

## 9. The end-of-game reveal (this is the payoff — spend design time on it)
1. Drumroll screen. The Short Seller's portrait flips to the bear-in-a-trench-coat art.
2. "The Short": the Short Seller's profit on the short, in big numbers.
3. "Best cover-ups": the 3 Short Seller actions that cost the most, each next to the
   private information they saw (from the log).
4. "Honest disasters": the 3 most costly honest actions. This is where the laughs are.
5. "Paranoia bill": total price lost to audits and firings.
6. Share a result card image (PNG) with the company name, price chart and the reveal.

## 10. Onboarding
- A 4-minute **solo tutorial quarter** with bots, no Short Seller, that teaches one
  department and the earnings call.
- Every action button shows its cost, its delay and a one-line tooltip.
- First game default: 3 quarters, longer week timer (90 s).
- A "Why did the price move?" breakdown is always one click away.

## 11. Balance and the cover rate
The balance harness (`tools/balance`) plays thousands of games with bots and reports:
- **Honest-only win rate** (target about 85%).
- **Win rate with one Short Seller bot** (target about 50%).
- **Detection rate:** after 4 quarters, the share of games where a simple detector
  (rank executives by the mean "regret" of their logged decisions, where regret = value
  of the best action given the information they saw minus the value of the chosen action)
  ranks the Short Seller first. Target: 35–55% at 5 players (chance is 20%).
  Below that, audits are useless. Above that, the traitor cannot hide.
- **Game length** in weeks and the share of games decided by Q3.
No balance claim appears in any marketing or store copy unless the harness produced it.

## 12. Tone and copy
- Satire of corporate speak. Short, wry, never mean about real people or real companies.
- All companies, people, analysts and news outlets in the game are fictional.
- Examples: "Q2 was transformational. For the wrong reasons." · "The board has concerns."
  · "Synergy detected. Source unknown." · "Audit requested. Investors are sweating."
- Do not state real-world financial facts in game copy. This is a party game, not advice.

## 13. Scope

### In v1 (browser)
Lobby with room codes, 4–8 seats with bot fill, 8 departments, 4 quarters, audits,
claims, earnings call, board vote, analysts, events, the reveal, the result card,
text chat, tutorial quarter, balance harness.

### Not in v1
Voice chat (players use Discord), accounts, ranked play, cosmetics, more maps,
mobile-first layout (phones get a read-only spectator view; tablets and desktops play),
Steam build (planned next; see `docs/STEAM.md`).

## 14. Lessons from prior art (sources in `docs/RESEARCH.md` §2–§3)

1. **Among Us tried this exact mechanic and dropped it.** Its early impostors "could do tasks
   wrong", and the team found it "too stressful" with too little time for detective work.
   Our answer: few, legible decisions (max 2 actions a week), simultaneous weeks with a
   Ready button, and separate call and vote phases with no factory work in them.
   **This is the first thing every playtest checks.**
2. **Noise gives the traitor cover** (Battlestar Galactica's random cards). Ours: ore-grade
   drift, breakdowns, coal shocks, event cards, noisy private reports.
3. **Give honest players reasons to look suspicious** (Dead of Winter's secret goals).
   Ours: each honest executive gets a secret **executive bonus** card (e.g. "Sales: sign 5
   contracts", "Mining: keep all three shafts open"). It adds only to a personal bragging
   score shown at the reveal, but it pulls play off the optimal line. Config:
   `executive_bonus.enabled`. Playtest variable.
4. **Accusation costs, but bounded** (Barotrauma fines, Sheriff of Nottingham). Ours: audit
   cash and price hits with escalation; tune so audits are a real choice.
5. **Verifiability is the main difficulty dial** (Among Us "visual tasks"). Ours:
   `audit.log_window_quarters` and private-report noise. Expose them as a lobby
   "Difficulty: trusting / normal / paranoid" preset.
6. **No elimination.** Fired executives become analysts and keep their vote.
7. **No exclusion.** Every executive owns a department until fired; analysts own notes and
   audits.
8. **Bound the accusation loop.** Votes happen only at the four board meetings.
9. **Traitor count.** One by default; option of two at 7–8 players; optional
   "maybe no Short Seller" lobby setting (`match.zero_short_seller_chance`). Playtest all three.
10. **Toxicity and griefing.** Text chat and quick-chat only in v1, private room codes, a
    mute button per player, and a blocked-word filter on names and chat.
