# Steam plan (phase 2, after the browser launch)

Every fact here comes from `docs/RESEARCH.md` §4, which has the sources. Check each one
again before acting; Steam's rules change.

## Recommended shape
1. **Keep the browser game free** at ratlinks.com/short. No Steamworks rule against this was
   found; the parity rules cover Steam keys. Cookie Clicker is a precedent (paid on Steam,
   free on the web).
2. **The Steam version uses the same Cloudflare rooms** as the browser game. Steam adds
   lobbies and invites (overlay invite dialog), achievements and, later, cloud saves.
   One transport for both versions. (This is a design choice, not a Steam requirement.)
3. **Wrapper: Electron.** It bundles Chromium, so the game behaves as in the browser.
   Tauri is not recommended: showing the Steam overlay over WebView2 is a known problem.
4. **Steamworks binding:** steamworks.js has the right features but no release since
   2024-08-06. steamworks-ffi-node is active but its Electron overlay is experimental.
   Spike both for one day before choosing.

## What the Steam build needs on top of the browser build
- Controller support with the correct glyphs, and text entry through Steam's on-screen
  keyboard API (chat, statements, claims). Needed for Steam Deck Verified.
- 1280×800 layout; smallest font ≥ 9 px at that size (12 px recommended); 30 fps at 800p.
- No launcher.
- Achievements (ideas: "Clean Hands" — win honest with zero audits; "Page Four" — win as
  Short Seller with a penalty-clause contract; "Wrong Guy" — fire an honest exec and
  still win).
- Steam store assets: capsules in Steam's required sizes, made from `key_art_capsule`
  and `key_art_title` with the logo set in type (never generated text).

## Costs and dates
- Steam Direct fee: $100 per app, recouped after $1,000 adjusted gross revenue.
- Coming Soon page: live at least 2 weeks before release. Submit the page at least
  7 business days before you want it live; review typically takes 3–5 business days.
- Next Fest: one per title, ever. It needs a public demo and an unreleased game.
  - February 2027: registration closes Jan 10 2027; demo and page in review by Jan 18;
    fest Feb 22 – Mar 1. Tight: it needs the browser game built and playtested by
    early January.
  - The June edition is the realistic target if February slips. Its dates were not checked.

## Order of work
1. Browser v1 live and playtested (≥ 10 groups, `docs/PLAYTEST.md`).
2. Evan pays the Steam Direct fee and sets up the Steamworks partner account (browser only;
   Claude cannot do this).
3. One-day spike: Electron + steamworks.js vs steamworks-ffi-node; overlay, invite, one achievement.
4. Coming Soon page with capsules, trailer and screenshots from real play. No invented
   quotes, reviews or player counts on the page.
5. Demo build (tutorial + one full match against bots) for Next Fest.
6. Deck pass: controller, on-screen keyboard, 1280×800, font sizes.
7. Release.
