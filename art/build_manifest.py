"""Writes art/manifest.json and art/PROMPTS.md. Edit the lists here, then re-run:
python3 -I art/build_manifest.py"""
import json
from pathlib import Path

HERE = Path(__file__).resolve().parent

STYLE = (
    "Bold flat cartoon illustration with thick confident dark navy ink outlines, "
    "mid-century corporate poster energy, big simple shapes, strong silhouette, dramatic "
    "spotlight lighting, subtle halftone dot and paper-grain texture, slight print "
    "misregistration on accent colours. Limited palette: ink navy #1B1F3B, paper cream "
    "#F3E9D2, ticker green #2FBF71, margin red #E5484D, brass gold #C9A227, furnace orange "
    "#F28C28, smoke teal #3A7D7C, steel grey #8A94A6. Sly, playful, heist-caper mood. "
    "Fictional characters only. Absolutely no text, letters, numbers, logos or watermarks. "
    "Not photorealistic, not a 3D render."
)

PORTRAIT = ("Head-and-shoulders character portrait, centred, body turned 3/4 to the left, "
            "eyes to the viewer, exaggerated caricature with a large expressive face, "
            "transparent background, consistent framing for a set of eight portraits. ")
BUILDING = ("Single chunky toy-like industrial building in isometric 3/4 view from the "
            "front-left, same camera angle as the rest of the set, no ground tile, no "
            "shadow plate, transparent background. ")

CAST = [
    ("mining", "The Foreman: a stocky middle-aged mining executive in a hard hat with a headlamp, soot smudges on the cheeks, suit jacket with rolled sleeves, a tiny pickaxe tie clip"),
    ("smelting", "The Furnace Boss: a broad-shouldered smelting executive with heat goggles pushed up on the forehead, leather apron over a suit vest, warm orange ember glow lighting the face"),
    ("logistics", "The Dispatcher: a wiry logistics executive in a railway conductor cap, clipboard in hand, pencil behind the ear, brass pocket watch on a chain"),
    ("sales", "The Closer: a slick sales executive with glossy swept hair, a huge salesman grin, holding a fountain pen, a very long contract scroll unrolling out of frame"),
    ("treasury", "The Bean Counter: an older treasury executive with a green eyeshade visor and half-moon glasses, an adding machine with a curling paper tape"),
    ("procurement", "The Haggler: a shrewd procurement executive with coal-dusted work gloves over a suit, squinting bargain-hunter look, a folded invoice held in the teeth"),
    ("ir", "The Spin Doctor: a polished investor relations executive with a headset microphone, sharp power suit, megawatt smile with a sparkle on the teeth"),
    ("rnd", "The Tinkerer: an eccentric research executive in a lab coat with wild hair, holding a beaker with a suspicious glowing green liquid"),
]

assets = []

def add(id_, group, size, background, prompt, quality="high", use=""):
    assets.append({"id": id_, "group": group, "file": f"out/{group}/{id_}.png",
                   "size": size, "background": background, "quality": quality,
                   "use": use, "prompt": prompt})

# Style probe first: one of each kind. Review these before the full run.
PROBE = ["key_art_title", "exec_sales_confident", "bldg_smelter"]

add("key_art_title", "key", "1536x1024", "opaque",
    "Title key art: night-time industrial skyline of mines, smelters with glowing furnaces and a rail line, "
    "a giant stock ticker arrow crashing down across the sky; in the foreground a long boardroom table with "
    "eight cartoon executives in silhouette, one of them in the shadows casting the faint shadow of a bear in a "
    "fedora on the wall. Leave clear empty space in the upper centre for the game logo.",
    use="Title screen background, store capsule base")
add("key_art_capsule", "key", "1536x1024", "opaque",
    "Wide promotional illustration: eight cartoon executives crowded around a factory control desk, each "
    "secretly eyeing the others with suspicion, one hiding a red downward chart arrow behind their back. "
    "Leave empty space on the left third for a logo.",
    use="Store capsule / social share image")
add("logo_mark_bear", "key", "1024x1024", "transparent",
    "Emblem icon: the head of a sly bear wearing a fedora, one eyebrow raised, inside a circular badge "
    "made of a stock ticker arrow curving downward. Simple, bold, readable at 32 pixels.",
    use="Favicon, app icon, loading spinner")

for dept, desc in CAST:
    add(f"exec_{dept}_confident", "portraits", "1024x1024", "transparent",
        PORTRAIT + desc + ". Expression: confident, pleased with themselves.",
        use=f"{dept} portrait, default")
    add(f"exec_{dept}_sweating", "portraits", "1024x1024", "transparent",
        PORTRAIT + desc + ". Expression: nervous, big sweat drops flying, forced smile, eyes darting sideways.",
        use=f"{dept} portrait during an audit")

add("prop_fired_box", "portraits", "1024x1024", "transparent",
    "A cardboard office box held in two cartoon hands, containing a desk plant, a framed photo with the "
    "back facing out, a stapler and a mug. Seen from the front, to overlay at the bottom of a portrait.",
    use="Overlay on a fired executive")
add("mascot_bear_reveal", "mascots", "1024x1536", "transparent",
    "Full-body sly bear in a long trench coat and fedora, half in dramatic shadow, grinning, leaning on a "
    "falling red chart arrow as if it were a cane, a few torn ticker tape strips at the feet.",
    use="Short Seller reveal")
add("mascot_bull_win", "mascots", "1024x1536", "transparent",
    "Full-body proud bull in a pinstripe suit popping a champagne bottle, confetti and green up-arrows bursting around.",
    use="Honest team win")
add("mascot_board", "mascots", "1536x1024", "transparent",
    "Five shadowy silhouettes of board directors with glowing eyes seated behind a long dark table, one "
    "holding a brass gavel raised. Ominous but funny.",
    use="Board vote header")

BUILDINGS = [
    ("mine", "a mine head with a timber headframe, a winding wheel, ore carts and a lamp"),
    ("smelter", "a squat brick smelter with two smokestacks, puffing smoke and a glowing orange furnace mouth"),
    ("works", "a machine works factory with a saw-tooth roof and big gears visible through the windows"),
    ("warehouse", "a corrugated steel warehouse with a roll-up door and stacked crates"),
    ("rail_depot", "a small rail depot with a water tower and a stubby locomotive"),
    ("port", "a harbour crane loading crates onto a chunky cargo ship"),
    ("hq_tower", "a tall art-deco corporate headquarters tower with a rooftop ticker board left blank"),
    ("coal_yard", "a coal yard with black heaps, a conveyor and a scale house"),
    ("lab", "a research lab building with a glass dome and a fizzing antenna"),
]
for b, desc in BUILDINGS:
    add(f"bldg_{b}", "buildings", "1024x1024", "transparent", BUILDING + desc + ".",
        use=f"Map node: {b}")
add("bldg_construction", "buildings", "1024x1024", "transparent",
    BUILDING + "a construction site with scaffolding, a crane and hazard barriers.", use="Slot under construction")
add("bldg_broken", "buildings", "1024x1024", "transparent",
    BUILDING + "a smelter that has broken down: cracked stack, black smoke, sparks, a wrench stuck in it.",
    use="Smelter breakdown state")

ICONS = [
    ("ore", "a lumpy chunk of rust-red iron ore"),
    ("steel", "a stack of three shiny steel ingots"),
    ("machines", "a chunky cartoon machine part with gears"),
    ("cash", "a fat stack of cash with a brass money clip"),
    ("coal", "a small pile of black coal lumps"),
    ("audit", "a magnifying glass over an open ledger"),
    ("claim", "a megaphone"),
    ("contract", "a rolled contract with a wax seal"),
    ("penalty", "a contract with a hidden snapping bear trap"),
    ("vote", "a brass gavel"),
    ("analyst_note", "a memo pad with a pencil"),
]
for i, desc in ICONS:
    add(f"icon_{i}", "icons", "1024x1024", "transparent",
        f"Simple bold game icon of {desc}, centred, thick outline, readable at 32 pixels, transparent background.",
        quality="medium", use=f"UI icon: {i}")

SCENES = [
    ("audit", "A giant magnifying glass sweeping over a long paper ledger on a desk while a nervous cartoon executive peeks over the top, sweating."),
    ("earnings_call", "A cartoon executive at a podium with a bank of microphones, camera flashes, a big screen behind showing a chart arrow."),
    ("board_vote", "A long boardroom table seen from the end, chairs on both sides, a brass gavel mid-strike, papers flying."),
    ("fired", "A cartoon executive walking out of a revolving door holding a cardboard box, a single sad desk plant leaning out."),
    ("analyst_note", "A cartoon analyst in a tiny cubicle typing furiously, a SELL-style red down arrow and a green up arrow floating as thought bubbles."),
    ("event_coal_spike", "A heap of coal on a rocket shooting upward, startled cartoon buyers below."),
    ("event_rail_strike", "Rail workers with blank picket signs standing on the tracks in front of a stopped chunky locomotive."),
    ("event_steel_boom", "Steel girders raining down like confetti on a cheering crowd of cartoon builders."),
    ("event_rival_recall", "A rival factory with blank signage, a giant recall stamp hovering over it, workers shrugging."),
    ("event_rumour", "Cartoon brokers whispering into each other's ears in a long chain, the last one fainting."),
    ("event_quiet", "A sleepy trading floor at night, one janitor mopping, ticker boards dark."),
]
for s, desc in SCENES:
    add(f"scene_{s}", "scenes", "1536x1024", "opaque", desc, use=f"Overlay card: {s}")

BACKGROUNDS = [
    ("boardroom", "Empty dramatic boardroom at night, long dark table, city lights through tall windows, a spotlight pool in the centre. Calm enough to put UI on top."),
    ("trading_floor", "Busy cartoon trading floor seen from above, rows of desks and blank ticker boards, ticker tape everywhere. Muted so UI can sit on top."),
    ("map_ground", "Top-down isometric patchwork of industrial land: dirt, gravel, a river, grass patches, empty building pads, no buildings. Seamless-looking and muted."),
    ("ledger_paper", "A close-up texture of old cream ledger paper with faint teal ruled lines and a red margin line, flat, evenly lit, no writing."),
]
for bg, desc in BACKGROUNDS:
    add(f"bg_{bg}", "backgrounds", "1536x1024", "opaque", desc, quality="medium", use=f"Background: {bg}")

manifest = {
    "_about": "Image assets for Short Position. Generated by art/generate.mjs. Edit art/build_manifest.py, not this file.",
    "model_default": "gpt-image-1",
    "style": STYLE,
    "probe": PROBE,
    "assets": assets,
}
(HERE / "manifest.json").write_text(json.dumps(manifest, indent=2) + "\n")

lines = ["# Image prompts", "", "Generated from `art/build_manifest.py`. Every prompt is the STYLE block plus the subject.",
         "", "## STYLE block", "", "> " + STYLE, "", f"## Assets ({len(assets)})", ""]
group = None
for a in assets:
    if a["group"] != group:
        group = a["group"]
        lines += ["", f"### {group}", ""]
    lines.append(f"- **{a['id']}** ({a['size']}, {a['background']}, {a['quality']}) — {a['use']}  \n  {a['prompt']}")
(HERE / "PROMPTS.md").write_text("\n".join(lines) + "\n")
print(f"{len(assets)} assets; probe = {PROBE}")
