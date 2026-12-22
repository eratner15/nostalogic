/**
 * Remix Studio pipeline: source properties -> an original property's
 * development pack. A fixed workflow, not an open-ended agent: five Claude
 * calls in order, each building on the last, each saved as it lands so a
 * failure part-way keeps everything made before it.
 */
import Anthropic from "@anthropic-ai/sdk";
import type { PropertyScore } from "../../src/lib/scoring";
import { sizzleRuntime, type Art, type Concept, type Sizzle, type StudioEvent, type StudioStep, type Verdict } from "../../src/lib/studio";
import { XMLParser } from "fast-xml-parser";
import { decodeXml, sanitizeSvg } from "./svg";

export type StudioOptions = {
  apiKey: string;
  model: string;
  fetch?: typeof fetch;
  /** Called after every model call with the running totals, so billed usage survives an interrupted run. */
  onUsage?: (usage: StudioUsage) => Promise<void>;
};

export type StudioInput = {
  sources: PropertyScore[];
  format: string;
};

/** Renders the poster and keyframes from the sizzle; injected so the pipeline stays testable. */
export type RenderArt = (sizzle: Sizzle) => Promise<Omit<Art, "posterSvg">>;

/** Cache writes and reads are billed at different rates, so they are kept apart. */
export type StudioUsage = { input: number; output: number; cacheWrite: number; cacheRead: number };

class StepError extends Error {}

const SYSTEM = `You are the development team inside NostalDamus, a studio tool that scores dormant 1993-1998 entertainment IP. You turn one or two source properties into ONE original property and its development pack.

Rights rules, which override everything else:
- The result is a NEW property. Borrow mechanics, structures, tones, and audience promises from the sources. Never borrow expression.
- Never use a source's title, character names, catchphrases, logos, theme songs, lyrics, or plot events in the new property's title, characters, dialogue, poster, or trailer. Invent new names.
- Never imitate a real living person, and never name a real actor for a role.

House style:
- Concrete and specific. Short sentences. No em dashes.
- No claims of box office, ratings, accuracy, or guaranteed success.`;

const conceptSchema = {
  type: "object",
  additionalProperties: false,
  required: ["title", "logline", "format", "tone", "audience", "premise", "world", "story_engine", "characters", "borrowed_mechanics", "new_elements", "visual_style", "risks"],
  properties: {
    title: { type: "string" },
    logline: { type: "string", description: "Two sentences at most." },
    format: { type: "string" },
    tone: { type: "string" },
    audience: { type: "string" },
    premise: { type: "string", description: "One paragraph." },
    world: { type: "string" },
    story_engine: { type: "string", description: "What generates episodes, levels, or sequels." },
    characters: {
      type: "array",
      items: { type: "object", additionalProperties: false, required: ["name", "role", "description"], properties: { name: { type: "string" }, role: { type: "string" }, description: { type: "string" } } },
    },
    borrowed_mechanics: {
      type: "array",
      description: "One entry per source: the mechanic it contributes, never its expression.",
      items: { type: "object", additionalProperties: false, required: ["source", "mechanic"], properties: { source: { type: "string" }, mechanic: { type: "string" } } },
    },
    new_elements: { type: "array", items: { type: "string" } },
    visual_style: { type: "string", description: "Palette, typography mood, and key image, for the poster designer." },
    risks: { type: "array", items: { type: "string" } },
  },
};

const sizzleSchema = {
  type: "object",
  additionalProperties: false,
  required: ["title", "tagline", "style_bible", "poster_prompt", "shots"],
  properties: {
    title: { type: "string" },
    tagline: { type: "string", description: "The one-line hook printed on the poster." },
    style_bible: { type: "string", description: "One paragraph prepended to every keyframe prompt: film stock or render style, palette, lighting, lens, era detail, and a fixed visual description of each recurring character so they look the same in every frame. No real people, no brands." },
    poster_prompt: { type: "string", description: "A full image prompt for the theatrical one-sheet, portrait 2:3. Include the exact title and tagline as text to render, a small credit block at the bottom, the key art composition, and the style." },
    shots: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["seconds", "image_prompt", "camera", "on_screen_text", "speaker", "line", "music"],
        properties: {
          seconds: { type: "integer", description: "4 to 8." },
          image_prompt: { type: "string", description: "The keyframe for this shot as a cinematic film still: subject, action, setting, framing, light. No text, captions, logos, or watermarks in the image." },
          camera: { type: "string", enum: ["push_in", "pull_out", "pan_left", "pan_right", "tilt_up", "tilt_down", "static"] },
          on_screen_text: { type: "string", description: "Title card text drawn over the frame, or empty." },
          speaker: { type: "string", description: "NARRATOR or a character name, or empty." },
          line: { type: "string", description: "Voice-over or dialogue, or empty." },
          music: { type: "string", description: "Music or sound cue, or empty." },
        },
      },
    },
  },
};

const VERDICT_DIMENSIONS = ["Originality", "Audience fit", "Story engine", "Production feasibility", "Rights distance", "Franchise potential"];

const verdictSchema = {
  type: "object",
  additionalProperties: false,
  required: ["verdict", "summary", "scores", "strengths", "concerns", "rights_flags", "next_steps", "audience_test_questions"],
  properties: {
    verdict: { type: "string", enum: ["develop", "revise", "pass"] },
    summary: { type: "string", description: "Two or three sentences: the call and the main reason." },
    scores: {
      type: "array",
      description: `Exactly these six dimensions, in order: ${VERDICT_DIMENSIONS.join(", ")}.`,
      items: { type: "object", additionalProperties: false, required: ["dimension", "score", "note"], properties: { dimension: { type: "string" }, score: { type: "integer", description: "1 (weak) to 5 (strong)." }, note: { type: "string" } } },
    },
    strengths: { type: "array", items: { type: "string" } },
    concerns: { type: "array", items: { type: "string" } },
    rights_flags: { type: "array", description: "Anything in the pack that echoes a source too closely. Empty if none.", items: { type: "string" } },
    next_steps: { type: "array", items: { type: "string" } },
    audience_test_questions: { type: "array", description: "Questions to put to a test audience shown the poster and sizzle.", items: { type: "string" } },
  },
};

/** Typographic quotes, apostrophes, and dashes in their plain ASCII forms. */
export function plainPunctuation(text: string): string {
  return text.replace(/[\u2018\u2019\u02BC\u2032]/g, "'").replace(/[\u201C\u201D\u2033]/g, '"').replace(/[\u2010-\u2015]/g, "-");
}

/**
 * The names a source goes by, beyond its catalog label: "AOL Instant Messenger (AIM)"
 * also means "AOL Instant Messenger" and "AIM"; "Xena: Warrior Princess" also means
 * "Xena"; "The Mighty Ducks (D2 era)" also means "Mighty Ducks". "...era" notes and
 * fragments under three characters are not names.
 */
export function sourceAliases(name: string): string[] {
  const out = new Set<string>([name]);
  const base = name.replace(/\s*\([^)]*\)\s*/g, " ").trim();
  out.add(base);
  for (const [, inner] of name.matchAll(/\(([^)]*)\)/g)) {
    // "(Tragic Kingdom era)" still names "Tragic Kingdom"; the length filter drops notes like "D2".
    out.add(inner.replace(/\s+era\s*$/i, "").trim());
    for (const [, quoted] of inner.matchAll(/'([^']+)'/g)) out.add(quoted.trim());
  }
  // Apply every rule to every alias, including aliases a rule just made, so rules compose
  // ("The Adventures of Pete & Pete" -> "Adventures of Pete and Pete"). The cap bounds the work.
  const variants = (n: string) => {
    const v: string[] = [];
    if (n.includes(":")) v.push(n.split(":")[0].trim());
    for (const part of n.split("/")) v.push(part.replace(/\s+(TV|Books?|Series|Film)$/i, "").trim());
    if (/^The\s/.test(n)) v.push(n.replace(/^The\s+/, ""));
    // A leading "A"/"An" drops only when two or more words remain ("A Goofy Movie" -> "Goofy Movie").
    if (/^An?\s+\S+\s+\S/.test(n)) v.push(n.replace(/^An?\s+/, ""));
    // Stylized punctuation at the edges ("*NSYNC" also means "NSYNC").
    v.push(n.replace(/^[*!#~_+.-]+|[*!#~_+.-]+$/g, ""));
    // Punctuation inside a multiword title ("Aaahh!!! Real Monsters" -> "Aaahh Real Monsters").
    if (/[!?.,:;*~_+'"-]/.test(n)) v.push(n.replace(/[!?.,:;*~_+'"-]+/g, " ").replace(/\s+/g, " ").trim());
    const plain = plainPunctuation(n);
    if (plain !== n) v.push(plain);
    // Accents are often dropped ("Los del Río" -> "Los del Rio").
    const folded = n.normalize("NFD").replace(/\p{M}/gu, "");
    if (folded !== n) v.push(folded);
    // An ampersand and "and" stand for each other ("Kenan & Kel" <-> "Kenan and Kel").
    if (/\s&\s/.test(n)) v.push(n.replace(/\s+&\s+/g, " and "));
    if (/\sand\s/i.test(n)) v.push(n.replace(/\s+and\s+/gi, " & "));
    return v;
  };
  const queue = [...out];
  while (queue.length && out.size < 64) {
    for (const alias of variants(queue.shift()!)) {
      if (alias && !out.has(alias)) { out.add(alias); queue.push(alias); }
    }
  }
  return [...out].filter((n) => n.length >= 3);
}


/** A whole-word match for a literal name (word edges only where the name has word characters). */
function wordPattern(name: string, flags: string): RegExp {
  // A blank name matches nothing (an empty pattern would match everywhere).
  if (!name.trim()) return /(?!)/g;
  // Between words, any run of spaces or punctuation matches ("Kenan   & Kel", "Aaahh! Real Monsters").
  const body = name.trim().split(/\s+/).map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("[\\s!?.,:;*~_+'\"-]+");
  return new RegExp(`(?<![\\w])${body}(?![\\w])`, flags);
}

// Never-rendered containers: metadata, definitions, symbols, clip paths, masks, patterns, markers,
// filters, and gradients (paint servers never paint their own children).
const NEVER_RENDERED = /^(title|desc|metadata|defs|symbol|clipPath|mask|pattern|marker|filter|linearGradient|radialGradient|stop|fe\w+)$/i;
// Hidden elements do not show a title either (display none, visibility hidden, opacity 0, font size 0).
const HIDDEN = /(display\s*[:=]\s*["']?\s*none|visibility\s*[:=]\s*["']?\s*hidden|(?<![\w-])(?:opacity|font-size)\s*[:=]\s*["']?\s*0(\.0*)?(?:px|pt|em|rem|%)?(?![.\d\w]))/i;

const posterParser = new XMLParser({
  preserveOrder: true, ignoreAttributes: false, attributeNamePrefix: "",
  parseTagValue: false, parseAttributeValue: false, trimValues: false, processEntities: false,
});

/**
 * The poster's text, read from a real XML parse (so quotes, nesting, and entities are
 * handled the way a browser handles them). `all` is every text node, for the source-name
 * check; `rendered` leaves out never-rendered containers and hidden elements with their
 * whole subtree, for the title check. Each is joined two ways: with spaces between nodes,
 * and with none, so a word split across <tspan>s ("Da<tspan>ria</tspan>") is still whole.
 */
type Paint = { fill: boolean; fillOpacity: number; stroke: boolean; strokeOpacity: number };

/**
 * The fill and stroke an element paints with, inherited the way SVG inherits them. Text
 * shows only when its fill or its stroke is visible, so an outlined title
 * (fill="none" stroke="#fff") counts, and an unpainted one (fill-opacity="0") does not.
 */
function paintOf(attrs: Record<string, string>, parent: Paint): Paint {
  const props: Record<string, string> = {};
  for (const [k, v] of Object.entries(attrs)) props[k.toLowerCase()] = decodeXml(String(v)).trim();
  for (const decl of (props.style ?? "").split(";")) {
    const at = decl.indexOf(":");
    if (at > 0) props[decl.slice(0, at).trim().toLowerCase()] = decl.slice(at + 1).replace(/!important/i, "").trim();
  }
  const visible = (v: string) => !/^(none|transparent)$/i.test(v);
  const opacity = (v: string | undefined, inherited: number) => {
    if (v === undefined || /^inherit$/i.test(v)) return inherited;
    const n = parseFloat(v) / (v.trim().endsWith("%") ? 100 : 1);
    return Number.isFinite(n) ? n : inherited;
  };
  return {
    fill: props.fill === undefined || /^inherit$/i.test(props.fill) ? parent.fill : visible(props.fill),
    fillOpacity: opacity(props["fill-opacity"], parent.fillOpacity),
    stroke: props.stroke === undefined || /^inherit$/i.test(props.stroke) ? parent.stroke : visible(props.stroke),
    strokeOpacity: opacity(props["stroke-opacity"], parent.strokeOpacity),
  };
}

function posterText(svg: string): { all: string[]; rendered: string[] } {
  const all: string[] = [];
  const rendered: string[] = [];
  // Each <text> element is also read on its own, so a word split across its <tspan>s is
  // whole there even when other text sits before it in the document.
  const blocks: { all: string[]; rendered: string[] }[] = [];
  type XmlNode = Record<string, unknown> & { ":@"?: Record<string, string> };
  const walk = (nodes: XmlNode[], hidden: boolean, paint: Paint, block: { all: string[]; rendered: string[] } | null) => {
    const painted = (paint.fill && paint.fillOpacity > 0) || (paint.stroke && paint.strokeOpacity > 0);
    for (const node of nodes) {
      if ("#text" in node) {
        const text = decodeXml(String(node["#text"]));
        all.push(text);
        block?.all.push(text);
        if (!hidden && painted) { rendered.push(text); block?.rendered.push(text); }
        continue;
      }
      const name = Object.keys(node).find((k) => k !== ":@");
      if (!name) continue;
      const raw = node[":@"] ?? {};
      const attrs = Object.entries(raw).map(([k, v]) => ` ${k}="${decodeXml(String(v))}"`).join("");
      // Accessible names are read aloud, so the source-name check reads them too.
      for (const [k, v] of Object.entries(raw)) {
        if (/^aria-|(^|:)title$/i.test(k)) all.push(decodeXml(String(v)));
      }
      const hide = hidden || NEVER_RENDERED.test(name.replace(/^[^:]+:/, "")) || HIDDEN.test(attrs);
      let inner = block;
      if (!block && name.replace(/^[^:]+:/, "") === "text") blocks.push(inner = { all: [], rendered: [] });
      walk((node[name] as XmlNode[]) ?? [], hide, paintOf(raw, paint), inner);
    }
  };
  walk(posterParser.parse(svg) as XmlNode[], false, { fill: true, fillOpacity: 1, stroke: false, strokeOpacity: 1 }, null);
  const join = (parts: string[]) => [parts.join(" "), parts.join("")].map((t) => t.replace(/\s+/g, " ").trim());
  return {
    all: [...join(all), ...blocks.flatMap((b) => join(b.all))],
    rendered: [...join(rendered), ...blocks.flatMap((b) => join(b.rendered))],
  };
}

function sourceBrief(sources: PropertyScore[]) {
  return JSON.stringify(sources.map((p) => ({
    name: p.name,
    year: p.year,
    category: p.category,
    genre: p.genre,
    readiness: p.revivalReadinessScore,
    risk: p.riskScore,
    description: p.briefDescription,
    coreAudience: p.coreAudience,
    currentSignal: p.currentSignal,
    preserve: p.preserve,
    update: p.update,
  })));
}

export async function runStudio(
  input: StudioInput,
  options: StudioOptions,
  emit: (event: StudioEvent) => void | Promise<void>,
  save: (step: StudioStep, value: unknown) => Promise<void>,
  renderArt?: RenderArt,
): Promise<{ ok: boolean; usage: StudioUsage }> {
  const client = new Anthropic({ apiKey: options.apiKey, fetch: options.fetch, maxRetries: 1 });
  const usage: StudioUsage = { input: 0, output: 0, cacheWrite: 0, cacheRead: 0 };

  const call = async (prompt: string, opts: { effort: "low" | "medium" | "high"; schema?: object }): Promise<string> => {
    const response = await client.beta.messages.create({
      model: options.model,
      max_tokens: 16000,
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      output_config: { effort: opts.effort, ...(opts.schema ? { format: { type: "json_schema" as const, schema: opts.schema as Record<string, unknown> } } : {}) },
      system: [{ type: "text", text: SYSTEM, cache_control: { type: "ephemeral" } }],
      messages: [{ role: "user", content: prompt }],
    });
    usage.input += response.usage.input_tokens;
    usage.output += response.usage.output_tokens;
    usage.cacheWrite += response.usage.cache_creation_input_tokens ?? 0;
    usage.cacheRead += response.usage.cache_read_input_tokens ?? 0;
    await options.onUsage?.({ ...usage }).catch(() => {});
    if (response.stop_reason === "refusal") throw new StepError("The model declined this step. Try different sources.");
    if (response.stop_reason === "max_tokens") throw new StepError("The step ran out of room before finishing.");
    return response.content.filter((b): b is Anthropic.Beta.BetaTextBlock => b.type === "text").map((b) => b.text).join("\n").trim();
  };

  const json = <T>(text: string): T => {
    try {
      return JSON.parse(text) as T;
    } catch {
      throw new StepError("The step returned malformed data.");
    }
  };

  const brief = sourceBrief(input.sources);
  // Rights: no source name on screen, and none sent to the image model. Matching is
  // whole-word, on the name as written and in capitals ("Daria", "DARIA"), so
  // "friends" in prose does not trip "Friends".
  const sourceNames = input.sources
    .flatMap((p) => sourceAliases(p.name))
    .flatMap((n) => [...new Set([n, n.toUpperCase()])])
    .map((n) => wordPattern(n, "g"));
  // Typographic quotes and dashes read as their plain forms ("Dexter’s" -> "Dexter's").
  const named = (text: string) => sourceNames.some((r) => { r.lastIndex = 0; return r.test(plainPunctuation(text)); });
  let step: StudioStep = "concept";
  try {
    // 1. Concept
    await emit({ type: "step", step });
    const concept = json<Concept>(await call(
      `Format: ${input.format}\nSource properties (data from the NostalDamus library):\n${brief}\n\n${input.sources.length === 1 ? `Make ONE original ${input.format} that keeps the promise this property made to its audience, in a new world.` : `Collide these two into ONE original ${input.format}. The collision is the idea: say it in the first sentence of the logline.`} One idea only: do not stack a second hook on top. Give it 3-5 characters with new names. In borrowed_mechanics, give one entry per source.`,
      { effort: "medium", schema: conceptSchema },
    ));
    // Provenance must name every selected source exactly once, and nothing else.
    // One-to-one: an entry serves one source, and a label naming two sources is ambiguous.
    const names = input.sources.map((p) => p.name.toLowerCase());
    const matchesName = (label: string, name: string) => label === name || label.includes(name);
    const entries = (concept.borrowed_mechanics ?? []).map((m) => ({ label: String(m?.source ?? "").trim().toLowerCase(), mechanic: String(m?.mechanic ?? "").trim(), used: false }));
    const mechanics = input.sources.map((p, i) => {
      const hit = entries.find((e) => !e.used && e.label && e.mechanic && matchesName(e.label, names[i]) && names.filter((n) => matchesName(e.label, n)).length === 1);
      if (!hit) return null;
      hit.used = true;
      return { source: p.name, mechanic: hit.mechanic };
    });
    if (mechanics.some((m) => !m)) throw new StepError("The concept did not say what it borrows from every source.");
    concept.borrowed_mechanics = mechanics as Concept["borrowed_mechanics"];
    concept.format = input.format;   // the format the user picked, everywhere
    concept.title = String(concept.title ?? "").trim();
    if (!concept.title) throw new StepError("The concept came back without a title.");
    if (!Array.isArray(concept.characters) || concept.characters.length < 3) throw new StepError("The concept came back with fewer than three characters.");
    // Required text fields must say something; a blank logline would leave the page header empty.
    for (const key of ["logline", "tone", "audience", "premise", "world", "story_engine", "visual_style"] as const) {
      concept[key] = String(concept[key] ?? "").trim();
      if (!concept[key]) throw new StepError(`The concept came back with a blank ${key.replace("_", " ")}.`);
    }
    concept.characters = concept.characters.slice(0, 5).map((ch) => ({ ...ch, name: String(ch?.name ?? "").trim(), role: String(ch?.role ?? "").trim(), description: String(ch?.description ?? "").trim() }));
    const castNames = concept.characters.map((ch) => ch.name.toLowerCase());
    if (castNames.some((n) => !n) || new Set(castNames).size !== castNames.length) throw new StepError("The concept needs three to five distinctly named characters.");
    if (concept.characters.some((ch) => !ch.role || !ch.description)) throw new StepError("Every character needs a role and a description.");
    concept.new_elements = (Array.isArray(concept.new_elements) ? concept.new_elements : []).map((e) => String(e ?? "").trim()).filter(Boolean);
    if (!concept.new_elements.length) throw new StepError("The concept did not say what is new.");
    // Every public concept field, except the intentional provenance (borrowed_mechanics)
    // and the risks, which may name a source to warn about closeness.
    const publicConcept = [
      concept.title, concept.logline, concept.tone, concept.audience, concept.premise, concept.world, concept.story_engine, concept.visual_style,
      ...concept.characters.flatMap((ch) => [ch.name, ch.role, ch.description]),
      ...(concept.new_elements ?? []),
    ].map((v) => String(v ?? ""));
    if (publicConcept.some(named)) throw new StepError("The concept used a source property's name outside its borrowed mechanics.");
    await save(step, concept);
    await emit({ type: "result", step, data: concept });
    const conceptJson = JSON.stringify(concept);

    // 2. Opening pages (kept for development; the sizzle is what people watch)
    step = "screenplay";
    await emit({ type: "step", step });
    let screenplay = await call(
      `Write the opening pages of this ${input.format}: about three minutes of screen time, roughly three pages.\nConcept: ${conceptJson}\n\nRequirements:\n- Fountain screenplay format, plain text only: scene headings like INT. PLACE - DAY, action lines, CHARACTER names in capitals on their own line before dialogue, parentheticals in brackets on their own line, transitions like CUT TO: on their own line.\n- Start with a title line "Title: <title>" then a blank line.\n- Open with a hook that sells the premise in the first 30 seconds and end on a button that makes the viewer want the next scene.\n- Only the new property's own characters and world.\n${input.format === "Video Game" ? "- For a video game, write the opening cinematic and the first playable moment, with gameplay described in action lines." : ""}`,
      { effort: "medium" },
    );
    if (screenplay.trim().length < 400) throw new StepError("The opening pages came back too short.");
    if (!/^\s*(INT\.|EXT\.|INT\/EXT|I\/E|\.[A-Z])/im.test(screenplay)) throw new StepError("The opening pages came back without a scene heading.");
    if (named(screenplay)) throw new StepError("The opening pages used a source property's name.");
    // The script's title page carries the concept title.
    // Only an opening "Title:" line is the title page; one inside the script is left alone.
    screenplay = /^\s*Title:.*/i.test(screenplay)
      ? screenplay.replace(/^\s*Title:.*/i, `Title: ${concept.title}`)
      : `Title: ${concept.title}\n\n${screenplay.trimStart()}`;
    await save(step, screenplay);
    await emit({ type: "result", step, data: screenplay });

    // 3. Sizzle shot list, style bible, and poster prompt
    step = "sizzle";
    await emit({ type: "step", step });
    const sizzle = json<Sizzle>(await call(
      `Cut a 45-60 second sizzle reel that sells this ${input.format} to a buyer who will not read a script.\nConcept: ${conceptJson}\nOpening pages, for tone and lines you may reuse:\n${screenplay}\n\nRules:\n- 7 to 9 shots, 4 to 8 seconds each, 45 to 60 seconds in total.\n- Arc: a cold-open image that hooks, the world, the lead, the conflict, escalation, a title card shot, one final button.\n- Every image_prompt is a single cinematic keyframe a generator can render; it must stand on its own (repeat who and where) and match the style_bible. No text in the images; titles go in on_screen_text.\n- Vary the camera moves. Give the title card shot on_screen_text equal to the title.\n- Voice lines are short and punchy; a NARRATOR may carry the pitch.\n- No real people, actors, brands, or anything from the source properties.`,
      { effort: "medium", schema: sizzleSchema },
    ));
    // The schema describes the limits; enforce them so the player and export stay 30-75 seconds.
    // One name across the page, player, export, title card, and poster prompt.
    if (sizzle.title?.trim() && sizzle.title.trim() !== concept.title) {
      const old = wordPattern(sizzle.title, "gi");   // whole words only: a title "It" must not touch "with"
      sizzle.poster_prompt = sizzle.poster_prompt.replace(old, concept.title);
      sizzle.tagline = sizzle.tagline.replace(old, concept.title);
      sizzle.shots = sizzle.shots.map((s) => ({ ...s, on_screen_text: s.on_screen_text.replace(old, concept.title), line: String(s.line ?? "").replace(old, concept.title) }));
    }
    sizzle.title = concept.title;
    sizzle.tagline = String(sizzle.tagline ?? "").trim();
    if (!sizzle.tagline) throw new StepError("The sizzle came back without a tagline.");
    if (sizzle.shots.length < 5 || sizzle.shots.length > 12) throw new StepError(`The sizzle came back with ${sizzle.shots.length} shots; the reel takes 5 to 12 (7 to 9 asked).`);
    // Whitespace-only optional text is empty text, so it never draws a blank card or caption.
    sizzle.shots = sizzle.shots.map((s) => ({
      ...s,
      seconds: Math.min(8, Math.max(3, Math.round(Number(s.seconds) || 5))),
      on_screen_text: String(s.on_screen_text ?? "").trim(),
      speaker: String(s.speaker ?? "").trim(),
      line: String(s.line ?? "").trim(),
    }));
    // The reel must name the property: make the last shot the title card if none is.
    if (!sizzle.shots.some((s) => s.on_screen_text.trim().toLowerCase() === concept.title.toLowerCase())) {
      sizzle.shots[sizzle.shots.length - 1] = { ...sizzle.shots[sizzle.shots.length - 1], on_screen_text: concept.title };
    }
    const runtime = sizzleRuntime(sizzle);
    if (runtime < 30 || runtime > 75) throw new StepError(`The sizzle came back at ${runtime} seconds; the reel takes 30 to 75 (45 to 60 asked).`);
    const onScreen = [sizzle.title, sizzle.tagline, ...sizzle.shots.flatMap((s) => [s.on_screen_text, s.speaker, s.line])];
    if (onScreen.some(named)) throw new StepError("The sizzle put a source property's name on screen.");
    const scrub = (text: string) => sourceNames.reduce((t, r) => t.replace(r, ""), plainPunctuation(text)).replace(/\s{2,}/g, " ").trim();
    sizzle.poster_prompt = scrub(sizzle.poster_prompt);
    sizzle.style_bible = scrub(sizzle.style_bible);
    sizzle.shots = sizzle.shots.map((s) => ({ ...s, image_prompt: scrub(s.image_prompt), music: scrub(s.music) }));
    // A prompt that scrubs to nothing (blank, or only a source name) cannot drive the art.
    if (!sizzle.poster_prompt || !sizzle.style_bible || sizzle.shots.some((s) => !s.image_prompt)) {
      throw new StepError("The sizzle came back without a usable visual prompt for the poster, the style, or every shot.");
    }
    await save(step, sizzle);
    await emit({ type: "result", step, data: sizzle });

    // 4. Art: generated poster and keyframes; SVG poster if images are unavailable
    step = "art";
    await emit({ type: "step", step });
    let art: Art = { posterImage: null, posterSvg: null, shotImages: sizzle.shots.map(() => null), note: "No image model configured." };
    if (renderArt) {
      const rendered = await renderArt(sizzle);
      art = { ...rendered, posterSvg: null };
    }
    // Malformed or oversized SVG sanitizes to null: ask once more, then fail the step.
    for (let attempt = 0; !art.posterImage && !art.posterSvg && attempt < 2; attempt++) {
      const reply = await call(
        `Design the one-sheet poster for this property as a single SVG.\nConcept: ${conceptJson}\nTagline: ${sizzle.tagline}\n\nRequirements:\n- Output ONLY the SVG markup, starting with <svg and ending with </svg>. No prose, no code fence.\n- viewBox="0 0 600 900" with width="600" height="900", xmlns set.\n- Built from shapes, paths, gradients (linearGradient, radialGradient in <defs>), and text only. No <image>, <style>, <script>, <foreignObject>, <use>, external links, or web fonts. Use font-family serif, sans-serif, or monospace, with presentation attributes.\n- Show the title large, the tagline, and a credit block at the bottom in small condensed text. A strong single key image built from geometry, following: ${sizzle.style_bible}\n- Every text element must fit inside the 600 px width.\n- Do not use any source property's name, logo, or characters.`,
        { effort: "medium" },
      );
      const svg = sanitizeSvg(reply);
      // The same rights guard as on-screen text: poster text must not name a source.
      // The title must show as whole words, ignoring case and line wraps ("It" must not
      // match "written"), in rendered text: not only in <title>, <desc>, <defs>, or hidden.
      const text = svg ? posterText(svg) : { all: [], rendered: [] };
      const title = wordPattern(concept.title.replace(/\s+/g, " ").trim(), "i");
      const showsTitle = text.rendered.some((t) => title.test(t));
      // Check every text node and the rendered text: a hidden node can split a name ("Da<tspan display="none">x</tspan>ria").
      const visible = [...text.all, ...text.rendered];
      art.posterSvg = svg && showsTitle && !visible.some(named) ? svg : null;
    }
    if (!art.posterImage && !art.posterSvg) throw new StepError("The poster could not be drawn.");
    await save(step, art);
    await emit({ type: "result", step, data: art });

    // 5. Greenlight verdict
    step = "verdict";
    await emit({ type: "step", step });
    const verdict = json<Verdict>(await call(
      `Act as a skeptical development executive. Decide whether this pack deserves development money.\nSource properties: ${brief}\nConcept: ${conceptJson}\nOpening pages:\n${screenplay}\nSizzle shots: ${JSON.stringify(sizzle.shots)}\n\nJudge the work itself: originality, audience fit, story engine, production feasibility, rights distance from the sources, and franchise potential. Flag anything that echoes a source too closely. This is a creative judgment, not a market forecast; never predict revenue or ratings.`,
      { effort: "medium", schema: verdictSchema },
    ));
    // Exactly the six dimensions, by name, in order; duplicates and extras are dropped.
    const given = new Map<string, Verdict["scores"][number]>();
    for (const s of verdict.scores ?? []) {
      const key = String(s?.dimension ?? "").trim().toLowerCase();
      if (key && !given.has(key)) given.set(key, s);
    }
    const scores = VERDICT_DIMENSIONS.map((dimension) => {
      const s = given.get(dimension.toLowerCase());
      return s ? { dimension, score: Math.min(5, Math.max(1, Math.round(Number(s.score) || 1))), note: String(s.note ?? "").trim() } : null;
    });
    if (scores.some((s) => !s)) throw new StepError("The verdict came back without all six scores.");
    // The summary and every score note are the explanation people read; none may be blank.
    verdict.summary = String(verdict.summary ?? "").trim();
    if (!verdict.summary || scores.some((s) => !s!.note)) throw new StepError("The verdict came back without a summary or a note for every score.");
    const list = (v: unknown) => (Array.isArray(v) ? v : []).map((e) => String(e ?? "").trim()).filter(Boolean);
    verdict.next_steps = list(verdict.next_steps);
    verdict.audience_test_questions = list(verdict.audience_test_questions);
    if (!verdict.next_steps.length || !verdict.audience_test_questions.length) throw new StepError("The verdict came back without next steps or audience test questions.");
    verdict.scores = scores as Verdict["scores"];
    await save(step, verdict);
    await emit({ type: "result", step, data: verdict });
    return { ok: true, usage };
  } catch (error) {
    const message = error instanceof StepError ? error.message
      : error instanceof Anthropic.APIError ? describeApiError(error)
      : "The studio step failed unexpectedly.";
    await emit({ type: "error", step, message });
    return { ok: false, usage };
  }
}

function describeApiError(error: InstanceType<typeof Anthropic.APIError>): string {
  if (error instanceof Anthropic.AuthenticationError) return "The Anthropic API key was rejected.";
  if (error instanceof Anthropic.RateLimitError) return "The model is rate limited right now. Try again in a minute.";
  if (error instanceof Anthropic.BadRequestError && /credit|billing|balance/i.test(error.message)) {
    return "The Anthropic account has no usable API credit for this key.";
  }
  return `Model call failed (${error.status ?? "network"}).`;
}
