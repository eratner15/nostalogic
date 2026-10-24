# Prompt for a local Claude Code session that runs Codex

Use this on your own computer (WSL2), where you are signed in to OpenAI.
Start Claude Code in the unzipped `short-position` folder and paste everything below the line.

---

Make the image assets for this repository by calling the Codex CLI. Codex does the
image work; you run it, show me results and keep me in control.

1. Check the tools:
   - `node --version` (needs 18 or later).
   - `codex --version`. If missing, ask me before you run `npm i -g @openai/codex`.
   - `codex login status`. If not signed in, tell me to run `codex login` myself in
     another terminal (it opens a browser). Do not run the login for me, and never ask me
     to paste a key or password into this chat.
2. Run the style probe:
   `codex exec --full-auto "$(cat art/CODEX_PROMPT.md) MODE=PROBE"`
   Then open the 3 probe images (`art/out/key/key_art_title.png`,
   `art/out/portraits/exec_sales_confident.png`, `art/out/buildings/bldg_smelter.png`),
   show them to me, and wait for my "go" or my notes.
3. If I give notes, apply them to `art/build_manifest.py`, run
   `python3 -I art/build_manifest.py`, and repeat step 2 with `--force` regeneration.
4. On my "go", run:
   `codex exec --full-auto "$(cat art/CODEX_PROMPT.md) MODE=FULL"`
5. When Codex finishes, read `art/REVIEW.md`, open `art/out/contact-sheet.png`, and give
   me a short report: images made, images regenerated, images that still need my eye,
   and the total API calls Codex reported.
6. Do not push. Do not change anything outside `art/`.

If `codex exec` says it cannot make images with a ChatGPT sign-in and no
`OPENAI_API_KEY` is set, stop and tell me. Do not make placeholder art.
