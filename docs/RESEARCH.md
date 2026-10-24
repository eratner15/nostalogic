# Short Position — concept research (2026-10-24)

Concept: 4-8 player browser game (Steam later). Players co-operatively run one industrial company (mines, smelters, rail, contracts) over four quarters (~40 min). One secret traitor has shorted the stock and sabotages only by playing the factory game badly on purpose. Audits cost money and lower the share price. Each quarter ends with an earnings call and a board vote to fire one executive.

Method note: every fact below has a URL. "Not found" means I searched and found nothing. It does not mean the thing doesn't exist. Arithmetic in section 5 is mine and the working is shown. It is applied to Cloudflare's published rates and has not been measured.

---

## 1. NAME

### "Short Position"
| Where | Result | Source |
|---|---|---|
| Steam | **Not found.** A store search for `"short position"` returns 6 trading sims, none with that title (Exchange Alley, BROKE.EXE, That's My Life, Bull&Bear Crypto Trading Simulator, Hedgie Simulator, Neo Capitalist). The title-suggest endpoint returns nothing. | https://store.steampowered.com/search/?term=%22short+position%22 |
| itch.io | **Not found** as a title. Nearest titles: "Futures Market", "Lethal Position", "Root Position". | https://itch.io/search?q=short+position |
| BoardGameGeek | **Not found** by web search. Every hit was the finance term. BGG's own search and XML API refused automated access (Cloudflare challenge, then HTTP 401), so **a manual BGG check is still needed.** | https://boardgamegeek.com/geeksearch.php?action=search&objecttype=boardgame&q=short+position |
| Apple App Store | **Not found.** The iTunes Search API returns only calculators and unrelated apps. | https://itunes.apple.com/search?term=short%20position&entity=software |
| Google Play | **Not found** as a game. Results were finance utilities, e.g. "Short Selling Calculator" and "Short Tracker". | https://play.google.com/store/search?q=%22short%20position%22&c=apps |
| USPTO | **0 wordmarks containing the phrase "SHORT POSITION"**, live or dead, in any class, so none in 9, 28 or 41. The plural "SHORT POSITIONS" also returns 0. I ran a phrase query against the USPTO Trademark Search backend. A control query, "AMONG US", returned 102 hits, so the endpoint works. | https://tmsearch.uspto.gov/search/search-results (backend `https://tmsearch.uspto.gov/prod-stage-v1-0-0/tmsearch`) |

Risk notes:
- The phrase is a generic finance term, which may weaken distinctiveness. This is not legal advice.
- This is not a clearance search. It does not cover common-law use, state marks, EUIPO/UKIPO, or design-plus-word marks.

### Alternatives checked
| Name | Status | Evidence |
|---|---|---|
| **Page Four** | **Appears free.** No game on Steam (suggest returns only "3001 Pages"), itch.io, App Store or Google Play. Web search found no BGG entry. USPTO: one **dead/abandoned** "PAGE FOUR" mark in IC 016/018 (stationery and bags), serial 98854744. Nothing live. | https://store.steampowered.com/search/?term=page+four · https://itch.io/search?q=page+four · https://tsdr.uspto.gov/#caseNumber=98854744&caseType=SERIAL_NO&searchType=statusSearch |
| **Bad Quarter** | **Appears free.** Not found on Steam, itch.io or the app stores. Web search found no board game. USPTO phrase search: 0 marks. | https://itch.io/search?q=bad+quarter · https://tmsearch.uspto.gov/search/search-results |
| **Earnings Call** | **Appears free.** Not found on Steam, itch.io or the app stores. Web search found no board game. USPTO phrase search: 0 marks. | https://itch.io/search?q=earnings+call |
| Bear Raid | **TAKEN.** "Bear Raid" is a 2022 economic stock-trading board game for 3-6 players by Ryan Courtney (Allplay), listed on BGG. USPTO has a **live** "BEAR RAID!" mark (IC 036, currency trading; serial 99770454). | https://www.allplay.com/board-games/bear-raid/ · https://boardgamegeek.com/boardgameversion/759658 · https://boardmatch.app/en/game/333981 |
| Cooked Books | **RISKY.** No exact title found, and "COOKED BOOKS" has 0 USPTO marks. But "COOK THE BOOKS" is **live in IC 028 (board games)**, filed 2026-02-09 by Buzz Wiggins (serial 99642666), and also live in IC 041 (serials 98123191, 98881178). itch.io also has "Keep The Books Cooked". | https://tsdr.uspto.gov/#caseNumber=99642666&caseType=SERIAL_NO&searchType=statusSearch · https://grimhandstudio.itch.io/keep-the-books-cooked |
| Quarterly Earnings | Avoid. A Steam product of that name released Oct 8 2026; it appears to be a DLC (shooting targets). | https://store.steampowered.com/app/4599760/ |

---

## 2. PRIOR ART

**Headline:** no title was found that combines a co-op *factory, economy or management* core with a traitor whose **only** weapon is deliberately bad play.
- Steam search for games tagged both **Social Deduction and Automation returned zero results.** Source: https://store.steampowered.com/search/?tags=745697,255534 (tag IDs from https://store.steampowered.com/tagdata/populartags/english).
- Social Deduction + Management/Economy returned mostly auction, trading and shopkeeping games.
- The idea itself has been tried and abandoned once, by Among Us (first row below).

| Game | Platform / year | Shares | Differs | Design lesson / complaint |
|---|---|---|---|---|
| **Among Us (early prototype)** | Mobile 2018, PC Nov 2018 (https://en.wikipedia.org/wiki/Among_Us) | **Originally "Impostors could do tasks wrong to hinder players"** — this is Short Position's core mechanic | Shipped version replaced it with kills plus explicit sabotages | Forest Willard (Innersloth): "Originally, the ship was always in crisis while the crewmates attempted to hold it together and Impostors could do tasks wrong to hinder players. We found this was too stressful and didn't leave much time for detective work and informed meeting conversations." (2021-01-12) https://nintendo.com/whatsnew/among-us-dev-recounts-how-the-game-took-flight — **The most important prior-art finding.** The factory load must leave attention free for deduction. |
| **Among Us (shipped)** | as above | Tasks as cover; meetings and votes | Kill button; elimination | The "visual tasks" host setting lets crewmates *prove* innocence because Impostors can't run tasks. It is a tunable knob for how verifiable honest play is. https://among-us.fandom.com/wiki/Visual_tasks |
| **Barotrauma (Traitor mode)** | PC; full release Mar 13 2023 (https://store.steampowered.com/app/602960/) | Co-op crew running a complex machine (a submarine); hidden traitor; **a wrong accusation costs the crew a fine**, which matches your audit cost | Traitor gets explicit event objectives, not just bad play; combat and survival | 2023 overhaul (Sep 29 2023): the old system had "only seven different events" (27 now); it was incompatible with campaign; adds a danger-level slider and traitor probability 0-100%. Vote: if more than half accuse the same player, that player is accused. Correct accusation means the traitor fails; wrong accusation means a fine and the traitor may escalate. https://barotraumagame.com/announcements/sneak-peek-traitor-system-overhaul/ · A 2021 player thread complained that accusations are hard to verify (anecdotal): https://steamcommunity.com/app/602960/discussions/0/3199243212174563237/ |
| **Battlestar Galactica: The Board Game** | Board, 2008, Corey Konieczka / FFG (https://en.wikipedia.org/wiki/Battlestar_Galactica:_The_Board_Game) | **Sabotage disguised as normal contribution**: face-down skill cards into checks; a co-op resource crisis; hidden Cylons; second loyalty deal at the halfway point (sleeper) | Board game, ~3 h, overt reveal powers | Two random **Destiny deck** cards go into each check, so a failure "may mean one of the players is a hidden Cylon, or it may be the Destiny deck." https://www.fantasyflightgames.com/en/ffg_blog/19312/original_content · Mid-game second loyalty card makes anyone a potential sleeper: https://islaythedragon.com/game-reviews/so-say-we-all-a-review-of-battlestar-galactica-the-board-game/ |
| **Dead of Winter** | Board, Plaid Hat (https://en.wikipedia.org/wiki/Dead_of_Winter:_A_Crossroads_Game) | Co-op colony resource management; possible betrayer; sabotage by contributing wrong resources to a crisis | Every player has a secret personal goal; the betrayer may not exist | Critique: the crisis is "entirely player-driven" with no random cards, so the betrayer can't be subtle, unlike BSG. https://belloflostsouls.net/?p=185898 · Praise: secret goals make honest players look suspicious too, which "solves the problem of traitor games where any slightly inefficient or questionable choice identifies the traitor instantly." https://ubarose.com/articles-boardgame-reviews/4805-dead-of-winter-review |
| **Space Betrayers** | PC (Steam), Jan 25 2022, $24.99 (https://store.steampowered.com/app/666170/) | Crisis management with ships and resources; "Play negative effects anonymously"; elections and imprisonment | Card game, not a factory | The closest digital BSG-style design. |
| **Green Gas** | PC (Steam), Nov 5 2026, UE5 (https://store.steampowered.com/app/4389390/) | Co-op: collect money and repair a generator; a hidden "Cancer" **steals money** | Real-time 3D; traps and gas; elimination | Very recent; no review data gathered. |
| **Project Winter** | PC 2019 (https://store.steampowered.com/app/774861/); also PlayStation | 8 players; co-op objectives (gather, repair) plus hidden traitors | Survival and combat; killing | Early-access complaints were mostly "not enough players" https://www.pcgamer.com/uk/project-winter-a-survival-game-all-about-lies-and-betrayal-leaves-early-access-soon · Developer later adopted ToxMod voice moderation because "player reporting proves to be insufficient" https://www.modulate.ai/blog/project-winter-protects-players-with-toxmod · 2.0 "Cabin Fever" streamlined the game for new players (store page above). |
| **Dread Hunger** | PC, Jan 26 2022 | 8 explorers, 2 traitors; co-op ship management | Killing; survival | Official servers closed Jan 1 2024: the developer couldn't support "surprisingly high ongoing server costs" driven by "frequent and severe DDOS attacks"; delisted Dec 1 2023. https://en.wikipedia.org/wiki/Dread_Hunger · Critic: fun "depends mostly on who you play with"; repetitive. https://opencritic.com/game/12727/dread-hunger/reviews |
| **LOCKDOWN Protocol** | PC, Nov 18 2025, $9.99, up to 16 players (https://store.steampowered.com/app/2780980/) | Majority completes objectives while dissidents stop them "without being caught" | First-person action; voice-heavy | AI review summary (rough indicator only) cites cheating and no anti-cheat. https://vaporlens.app/app/2780980/lockdown_protocol/stats |
| **Betrayal Beach** | PC, May 6 2024, free, 4-8 players (https://store.steampowered.com/app/2643810/) | 1-2 saboteurs; resource cards contributed to objectives; timed phases; exile vote | Survival theme | Same player count and phase/vote structure as Short Position. |
| **Pulse Check** | PC, 2026 (https://store.steampowered.com/app/5028750/) | Fake Nurses do the job *wrong* (sneak beer, microwave blood) | Comedy hospital tasks | Shows "doing the job badly" can be the sabotage verb. |
| **Space Station 13 / 14** | PC, BYOND, 2003 (https://en.wikipedia.org/wiki/Space_Station_13) | Traitors embedded in a working crew running a station's systems (atmos, power, engines) | Huge sandbox; assigned theft/assassination objectives; long rounds | SS14 guide: griefing atmos or power unrelated to objectives is "highly discouraged" — a norm, not a mechanic. https://wiki.spacestation14.com/wiki/Guide_to_Traitor |
| **Unfortunate Spacemen** | PC; EA 2016, full Jun 12 2020; free; up to 16 players (https://store.steampowered.com/app/408900/) | Objectives to call rescue; Traitor role | Shapeshifting monster; combat | No design-lesson source gathered. |
| **Feed the Kraken** | Board, 2022, Funtails, 5-11 players (https://en.wikipedia.org/wiki/Feed_the_Kraken) | Navigation cards passed secretly between captain, lieutenant and navigator; debate over who is to blame; captain re-elects | Three factions; no economy | Critics: complexity, and rules broken accidentally early on. https://en.wikipedia.org/wiki/Feed_the_Kraken |
| **The Resistance** | Board, Don Eskridge; 5-10 players; ~30 min (https://en.wikipedia.org/wiki/The_Resistance_(game)) | Secret mission sabotage cards (deniability within a team); votes | No economy | Built to remove player elimination. A critique notes a spy can still be effectively ignored, which is de-facto exclusion. https://mechanicsofmagic.com/2024/04/09/the-resistance-critical-analysis/ |
| **Blood on the Clocktower** | Board 2022 (Kickstarter), Steven Medway; web app (https://en.wikipedia.org/wiki/Blood_on_the_Clocktower) | Votes; information asymmetry | Storyteller-run | Dead players keep one vote and stay in. Medway: "I just didn't want the dominant emotion to be paranoia, anxiety and suspicion." https://www.smartcompany.com.au/?p=341421 |
| **Shadows over Camelot** | Board, 2005, Laget/Cathala (https://en.wikipedia.org/wiki/Shadows_over_Camelot) | Co-op with *possible* traitor | Quest theme | Origin of "the traitor may not exist" in co-op. |
| **Sheriff of Nottingham** | Board (https://en.wikipedia.org/wiki/Sheriff_of_Nottingham_(board_game)) | **Costly inspection**: the inspector pays the merchant if the bag was honest | Competitive bluffing, no traitor | Closest analogue for "audits cost money". https://www.cmon.com/getting-past-that-pesky-sheriff/ |
| **Stock Den** | PC, Nov 2026 (https://store.steampowered.com/app/5459660/) | Stock-market theme; secret missions; "spread fake news" | Competitive trading | Theme neighbour (also on the name shortlist). |

---

## 3. DESIGN LESSONS (with sources)

1. **The factory must not consume all attention.** Among Us tried "Impostors could do tasks wrong"; it was "too stressful and didn't leave much time for detective work and informed meeting conversations." https://nintendo.com/whatsnew/among-us-dev-recounts-how-the-game-took-flight
   - Implication: discrete, legible decisions (allocations, contracts, rail routes) per quarter, not twitch micro.
2. **Add exogenous noise so bad outcomes are deniable.** BSG adds 2 random Destiny cards to every check, so a failure might be chance or the Cylon (https://www.fantasyflightgames.com/en/ffg_blog/19312/original_content). Dead of Winter's crisis has none, so its betrayer "can't play subtly" (https://belloflostsouls.net/?p=185898).
   - Implication: ore-grade variance, rail breakdowns and commodity-price shocks give the short-seller cover.
3. **Give honest players reasons to look suspicious.** Dead of Winter's secret personal goals stop "any slightly inefficient or questionable choice" from instantly outing the traitor. https://ubarose.com/articles-boardgame-reviews/4805-dead-of-winter-review
   - Implication: private executive KPIs or bonuses that pull honest players off the optimal line.
4. **Make accusation costly but bounded.** Barotrauma fines the crew for a wrong accusation (https://barotraumagame.com/announcements/sneak-peek-traitor-system-overhaul/). Sheriff of Nottingham makes the inspector pay an honest merchant (https://www.cmon.com/getting-past-that-pesky-sheriff/).
   - Your audit cost fits this. Tune it so audits are a real decision, neither free nor never worth it.
5. **Control verifiability deliberately.** Among Us's "visual tasks" setting lets players prove innocence; hosts can switch it off. https://among-us.fandom.com/wiki/Visual_tasks
   - Implication: how much of the production log is auditable, and by whom, is your main difficulty dial.
6. **Don't eliminate players.** The Resistance was designed to avoid elimination (https://en.wikipedia.org/wiki/The_Resistance_(game)). BotC keeps the dead voting (https://en.wikipedia.org/wiki/Blood_on_the_Clocktower). Newer games "reduce or remove player elimination" (https://www.skeletoncodemachine.com/p/hidden-traitor).
   - Implication: a **fired executive must keep playing**, e.g. as a consultant or shareholder with one vote. Otherwise Q1 firings bench a player for about 30 of 40 minutes.
7. **Watch for de-facto exclusion even without elimination.** In The Resistance a distrusted player can be ignored for the whole game. https://mechanicsofmagic.com/2024/04/09/the-resistance-critical-analysis/
   - Implication: every executive should own a system that can't be stripped away.
8. **Accusation can swallow the main game.** "A session can easily shift focus from the main quest to simply trying to figure out who is the traitor." https://www.skeletoncodemachine.com/p/hidden-traitor
   - Implication: the earnings-call cadence (4 votes per game) bounds this.
9. **Traitor ratio.** In elimination Mafia, the mafia needs only about √n members for even odds (Migdał, https://arxiv.org/abs/1009.1031v3).
   - At 4-8 players, √n is 2-2.8. That suggests one traitor may be weak at 8, *but* this model assumes elimination plus night kills and does not transfer directly. Treat it as a prompt to playtest 1 vs 2 traitors (or a "maybe zero traitors" option à la Shadows over Camelot), not as a number.
10. **Hopeless players will sabotage, and toxic voice is a cost.**
    - Once a player can't win, "what is to stop them from wrecking the whole system?" (https://www.skeletoncodemachine.com/p/hidden-traitor).
    - Project Winter needed ToxMod because reports were insufficient (https://www.modulate.ai/blog/project-winter-protects-players-with-toxmod).
    - Dread Hunger's servers were shut down by DDoS-driven costs (https://en.wikipedia.org/wiki/Dread_Hunger).
    - Implication: text and quick-chat first, private lobbies, and edge-hosted rooms (section 5).

Not found: a GDC Vault talk specifically on hidden-traitor design. A GDC "Unveiling Blood on the Clocktower: Risky Social Game Design" session is listed but marked **canceled** (https://schedule.gdconf.com/session/canceled-tabletop-summit-unveiling-blood-on-the-clocktower-risky-social-game-design/901950). A Don Eskridge podcast exists, but the page has show notes only (https://boardgamedesignlab.com/designing-social-deduction-games-with-don-eskridge/).

---

## 4. STEAM PATH

### Fees and timeline
- **Steam Direct fee: $100 per app**, non-refundable. It is recouped after $1,000 Adjusted Gross Revenue. https://partner.steamgames.com/doc/gettingstarted/appfee
- **Coming Soon page: at least 2 weeks** live before release. https://partner.steamgames.com/doc/store/coming_soon
- **Store page review:** submit at least **7 business days** before you want the page live (https://partner.steamgames.com/doc/store/coming_soon). Review "typically takes 3-5 business days" (https://partner.steamgames.com/doc/store/releasing).
- **Build review:** happens after store review; both are required before release (same page). The build review duration was not stated on that page.
- **30-day wait after paying the fee: not found** on the appfee, releasing or gettingstarted pages. Do not plan on it either way without checking the Steamworks onboarding flow.

### Wrapper options (versions from the npm registry, checked 2026-10-24)
- **Electron 45.0.0** (released 2026-10-21) https://registry.npmjs.org/electron
  - Bundles Chromium, so behaviour is consistent with the browser build.
- **Tauri CLI 2.12.4** (2026-10-21) https://registry.npmjs.org/@tauri-apps/cli
  - Uses the OS webview. **Steam overlay over WebView2 is a known problem.** Construct's developer: "It appears to be impossible to correctly show the Steam Overlay over WebView2" (https://www.construct.net/en/blogs/ashleys-blog-2/trying-show-steam-overlay-1861).
  - An open Tauri/WebView2 overlay thread is unresolved (https://github.com/MicrosoftEdge/WebView2Feedback/discussions/4019).
  - Linux/WebKitGTK overlay behaviour on Steam Deck: not found.
  - Rust Steamworks bindings: crate `steamworks` 0.13.1 (2026-05-05) https://crates.io/crates/steamworks
- **NW.js 0.119.2** (2026-10-23) https://registry.npmjs.org/nw

### Steamworks bindings for JS
- **steamworks.js 0.4.0**: the last release was **2024-08-06**, so it is stale.
  - Has `achievement`, `cloud`, `input`, `matchmaking` (createLobby/joinLobby/getLobbies), `networking` (sendP2PPacket), `overlay` (incl. activateInviteDialog) and `workshop`.
  - Electron needs `electronEnableSteamOverlay()`, plus `nodeIntegration: true` / `contextIsolation: false` for renderer use.
  - Sources: https://registry.npmjs.org/steamworks.js · https://unpkg.com/steamworks.js@0.4.0/client.d.ts
- **greenworks**: last npm publish 0.1.0 in 2016. steamworks.js's README says it is "not being maintained anymore". https://registry.npmjs.org/greenworks
- **steamworks-ffi-node 0.11.3** (2026-09-24): Koffi FFI with no C++ build; Steamworks SDK v1.64; claims achievements, stats, leaderboards, friends, workshop and networking; Electron overlay marked **EXPERIMENTAL**. https://registry.npmjs.org/steamworks-ffi-node
- **Practical note:** you can keep Cloudflare rooms as the netcode and use Steam only for lobbies and invites (overlay invite dialog) plus achievements. That avoids a second transport. This is design inference, not a cited fact.

### Steam Deck (https://partner.steamgames.com/doc/steamdeck/compat)
- Verified needs full controller support with correct glyphs.
- Text entry must use the Steamworks text-entry API or a built-in controller keyboard. This matters for chat and accusations.
- Default config must reach 30 fps at 800p.
- Must support 1280x800 or 1280x720. The smallest font must be **≥9 px at 1280x800 (12 px recommended)**.
- Launchers are discouraged.
- Proton issues or unsupported middleware lead to Unsupported.
- Review tests the native Linux build first and falls back to Windows under Proton (https://www.gamingonlinux.com/2022/02/valve-clarifies-how-they-test-native-linux-or-proton-for-steam-deck/page=1/).
- Electron-specific Deck guidance: not found.

### Free browser version alongside a paid Steam version
- **No Steamworks rule prohibiting it was found.**
- The documented parity rules are about **Steam keys**: "don't give Steam customers a worse deal than Steam Key purchasers"; free key giveaways need the same deal on Steam. https://partner.steamgames.com/doc/features/keys
- Whether parity extends to non-key versions is disputed in secondhand reports (https://lemmy.kde.social/comment/1107371). It is unverified.
- Precedent: **Cookie Clicker** sells on Steam at $4.99 (released Sep 1 2021, https://store.steampowered.com/app/1454400/). The browser version stayed free per a 2022 thread (https://steamcommunity.com/app/1454400/discussions/0/3395163747099503600). The live web URL was behind a Cloudflare challenge on 2026-10-24, so its current status was not directly verified.

### Steam Next Fest (https://partner.steamgames.com/doc/marketing/upcoming_events/nextfest)
- Rules: published public store page; public demo by fest start; not released before the fest ends; **one Next Fest per title ever**.
- Held three times a year (Feb, Jun, Oct).
- Demo build-review deadline: 5 weeks before the fest (to be live for Press Preview) or 3 weeks before.
- **Feb 2027 edition** (https://partner.steamgames.com/doc/marketing/upcoming_events/nextfest/feb_2027):
  - Registration closes Jan 10 2027 11:59pm PST.
  - Demo and store page in for review by Jan 18.
  - All required items by Feb 1.
  - Press Preview Feb 11.
  - Fest runs Feb 22 to Mar 1 2027.

---

## 5. TECH

### Cloudflare Durable Objects + WebSocket Hibernation
Sources:
- Pricing: https://developers.cloudflare.com/durable-objects/platform/pricing/
- Limits: https://developers.cloudflare.com/durable-objects/platform/limits/
- WebSockets: https://developers.cloudflare.com/durable-objects/best-practices/websockets/

Published facts:
- **Requests:** Paid plan includes 1M/month, then $0.15/M. **Incoming WS messages are billed at 20:1** (20 messages = 1 request). **Outgoing WS messages are free.** Opening a connection costs 1 request.
- **Duration:** 400,000 GB-s/month included, then $12.50/M GB-s. Billed at the **128 MB allocation** regardless of use. Hibernating idle objects accrue no duration charge.
- **Free plan:** SQLite-backed DOs only. Daily caps of 100,000 requests, 13,000 GB-s, 5M rows read, 100k rows written and 5 GB stored. Over a cap, operations error out.
- **SQLite storage (Paid):** 25B rows read and 50M rows written included per month, then $0.001/M reads and $1.00/M writes; 5 GB-month included, then $0.20/GB-month.
- **Limits:**
  - 32 MiB max received WS message.
  - About 1,000 req/s soft limit per object.
  - 30 s CPU per request by default (configurable to 5 min); resets on each message.
  - 10 GB SQLite per object on Paid.
  - Unlimited number of objects.
- **Hibernation:**
  - Use `ctx.acceptWebSocket()` with `webSocketMessage` / `webSocketClose` handlers.
  - `serializeAttachment` holds at most 16,384 bytes.
  - The constructor reruns on wake.
  - Incoming requests, alarms and **`setTimeout`/`setInterval` prevent hibernation**.
  - Auto-pong doesn't wake the object.
- **Per-object WebSocket connection cap:** not found on these pages.

**Worked estimate for one 8-player, 40-minute game** (my arithmetic on the rates above):
- Messages: 8 players × 1 msg/s × 2,400 s = 19,200 incoming. ÷20 = 960 billable requests, + 8 connects = **968 requests**.
- Duration: at about 8 msgs/s aggregate (or with a server tick timer) the room never goes idle, so assume it is awake the whole game. 2,400 s × 0.125 GB = **300 GB-s**.
- **Free plan:** 13,000 ÷ 300 ≈ **43 full games/day** (duration is the binding cap; requests would allow about 103).
- **Paid ($5/mo minimum):**
  - Included duration covers about **1,333 games/month**; included requests cover about 1,033.
  - Marginal cost per game: 300 × $12.50/1e6 = $0.00375, plus 968 × $0.15/1e6 = $0.00015, so **≈ $0.004/game**.
  - Excludes the front Worker's own request costs and any SQLite writes for production logs.
- Load: 8 msg/s is far below the 1,000 req/s per-object soft limit.
- Hibernation only saves money in lobbies and between quarters, and only if no timers are pending. Use client-driven or alarm-driven phase changes with care: alarms also wake the object.

### Rendering libraries (npm registry, checked 2026-10-24)
- **PixiJS current major: v8.** Latest 8.22.0, published 2026-10-01; 8.0.0 shipped 2024-03-05. https://registry.npmjs.org/pixi.js
- **Phaser current major: v4.** Latest 4.2.1, published 2026-07-09; 4.0.0 shipped 2026-04-10. https://registry.npmjs.org/phaser
