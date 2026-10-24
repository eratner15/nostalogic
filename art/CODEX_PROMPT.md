# Codex prompt — generate the Short Position art

Paste everything below the line into Codex, run from the repository root.
Before you start: export your OpenAI API key in the shell as `OPENAI_API_KEY`.
Never paste the key into the prompt, a file or a commit.

---

You are generating the image assets for a browser party game called **Short Position**:
a co-op factory tycoon where one executive has secretly shorted the stock. The game must
feel cunning, sly and fun — a heist caper in a boardroom — never dry or corporate.

Read these files first, in this order:
1. `docs/ART_BIBLE.md` — style, palette, cast, prompt rules.
2. `art/manifest.json` — every asset: id, file, size, background, quality, prompt.
3. `art/generate.mjs` — the generator. It reads `OPENAI_API_KEY` from the environment.

Do the work in this order:

1. **Style probe.** Run `node art/generate.mjs --probe`. Open the 3 images.
   Check each against the rules in step 3. If the style is wrong, edit the `STYLE` text or
   the subject in `art/build_manifest.py`, run `python3 -I art/build_manifest.py`, and
   regenerate the probe with `--force`. Stop after the probe and show me the 3 images
   with one line each on what you changed. Wait for my "go" before step 2.
2. **Full run.** Run `node art/generate.mjs`. It skips files that already exist.
3. **Review every image.** Reject and regenerate (`--only <id> --force`, at most 3 tries
   per asset) any image that has:
   - any text, letters, numbers, watermark or logo;
   - a likeness of a real person, brand or company;
   - a photo or 3D-render look, or a style that does not match the probe;
   - a solid background where the manifest says `transparent`;
   - broken anatomy (extra fingers, merged faces);
   - for portraits: a framing that differs from the other seven (head and shoulders,
     body 3/4 to the left), or the wrong department prop;
   - for buildings: a camera angle that differs from the set, or a ground tile.
   If an asset fails 3 times, tighten its prompt in `art/build_manifest.py` and try once more.
4. **Write `art/REVIEW.md`:** a table with id, status (ok / regenerated N times / failed),
   and a one-line note. List any asset that still needs a human eye.
5. **Contact sheet.** Make `art/out/contact-sheet.png`: all images as labelled thumbnails
   in a grid (use any local tool; sharp or ImageMagick is fine).
6. Commit `art/out/**`, `art/REVIEW.md` and any prompt edits on a branch named
   `art/first-pass`. Do not push unless I ask.

Rules:
- Use only `art/generate.mjs` for generation so every image is logged in `art/out/log.jsonl`.
- Do not change game code or docs other than `art/`.
- Do not add text to any image after generation. All text is set by the game client.
- Report the number of API calls you made in total.
