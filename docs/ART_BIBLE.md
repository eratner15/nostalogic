# Short Position — Art Bible

## 1. The feeling in one line
**A heist caper in a boardroom.** Sly, bright, and fast. The player should grin when
they lie and gasp at the reveal. Never grey spreadsheets, never "serious finance".

## 2. Style
- Bold flat cartoon illustration with thick confident ink outlines.
- Mid-century corporate poster energy: big simple shapes, strong silhouettes, dramatic
  diagonal compositions, spotlight lighting.
- Subtle halftone dot and paper-grain texture. Slight print misregistration on accents.
- Exaggerated caricature characters with large expressive faces and hands. Expressions
  read at thumbnail size.
- Industrial scenes are toy-like and chunky, seen in a 3/4 isometric view, with smoke
  puffs and glowing furnaces.
- No photorealism, no 3D render look, no gradients that look like stock art.
- No text inside images. The game sets all text in DOM type. (Image models misspell text.)
- Every person is fictional. No likeness of any real person, company, logo or brand.

## 3. Palette

| Token | Hex | Use |
|---|---|---|
| Ink | `#1B1F3B` | Outlines, night backgrounds, main text on paper |
| Paper | `#F3E9D2` | Panels, ledgers, light backgrounds |
| Ticker Green | `#2FBF71` | Price up, success (always with an up arrow) |
| Margin Red | `#E5484D` | Price down, alarms, the Short Seller (always with a down arrow) |
| Brass | `#C9A227` | Money, highlights, the board's gavel |
| Furnace | `#F28C28` | Smelters, heat, warnings |
| Smoke Teal | `#3A7D7C` | Rail, water, calm UI accents |
| Steel | `#8A94A6` | Metal, disabled states |

The build must check text contrast (WCAG AA minimum) for every text/background pair it uses.

## 4. Type (set in the client, not in images)
- Display: a condensed, bold, slightly retro grotesque (e.g. "Bebas Neue" or "Oswald" from Google Fonts).
- Body: a clear humanist sans (e.g. "Inter" or "Work Sans").
- Numbers: tabular figures for every price and cash value; a ticker-tape monospace for the
  scrolling ticker (e.g. "JetBrains Mono" or "IBM Plex Mono").

## 5. Cast

All executives are fictional and varied in age, build and ethnicity. Each has one prop
that names the department at a glance.

| Dept | Nickname | Look and prop |
|---|---|---|
| Mining | The Foreman | Hard hat with a headlamp, soot smudges, rolled sleeves, pickaxe tie clip |
| Smelting | The Furnace Boss | Heat goggles pushed up on the forehead, leather apron over a suit vest, ember glow on the face |
| Logistics | The Dispatcher | Railway conductor cap, clipboard, pencil behind the ear, pocket watch |
| Sales | The Closer | Slick hair, huge grin, fountain pen, a long contract unrolling to the floor |
| Treasury | The Bean Counter | Green eyeshade visor, half-moon glasses, adding machine with paper tape |
| Procurement | The Haggler | Coal-dusted gloves, squinting bargain look, invoice in the teeth |
| Investor Relations | The Spin Doctor | Headset microphone, power suit, megawatt smile, sparkle on the teeth |
| R&D | The Tinkerer | Lab coat, wild hair, a beaker with a suspicious green glow |

Two expressions each: **confident** (default) and **sweating** (shown during an audit
of their department). A fired executive shows the shared **cardboard box** prop overlay.

Mascots:
- **The Bear** — the Short Seller reveal. A bear in a trench coat and fedora, sly grin,
  half in shadow, holding a falling red chart arrow like a cane.
- **The Bull** — the honest win. A proud bull in a pinstripe suit popping champagne.
- **The Board** — five shadowy silhouettes with glowing eyes behind a long table.

## 6. Motion and sound (client)
- Ticker drops shake the ticker bar for 200 ms (off with reduced motion).
- Audit: a magnifying glass sweeps over the department panel; the portrait swaps to sweating.
- Vote close: gavel bang; fired portrait slides off-screen holding the box.
- Reveal: lights dim, spotlight, portrait flips to The Bear.

## 7. Prompt rules for image generation
- Every prompt = the shared STYLE block (in `art/PROMPTS.md`) + the asset subject.
- Portraits: head and shoulders, centred, facing 3/4 left, transparent background,
  same framing for all eight so they line up in the UI.
- Buildings: isometric 3/4 view, same camera angle, transparent background, no ground
  tile (the client draws the ground).
- Reject any output with text, letters, numbers, watermarks, real logos, extra fingers,
  or a style that drifts toward 3D or photo.
