// Generates the images listed in art/manifest.json with the OpenAI Images API.
//
// Needs: Node 18+, OPENAI_API_KEY in the environment (never in a file).
// Usage (from the repo root):
//   node art/generate.mjs --probe            the 3 style-probe images only
//   node art/generate.mjs                    every missing image
//   node art/generate.mjs --only id1,id2     named images
//   node art/generate.mjs --force ...        regenerate even if the file exists
//   node art/generate.mjs --dry-run          print what would run, no API calls
// Env: IMAGE_MODEL (default: manifest.model_default), CONCURRENCY (default 3).
import { readFile, writeFile, mkdir, appendFile, access } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const manifest = JSON.parse(await readFile(join(HERE, "manifest.json"), "utf8"));
const args = process.argv.slice(2);
const flag = (name) => args.includes(name);
const opt = (name) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : undefined; };

const model = process.env.IMAGE_MODEL || manifest.model_default;
const concurrency = Number(process.env.CONCURRENCY || 3);
const dryRun = flag("--dry-run");
const force = flag("--force");

let wanted = manifest.assets;
if (flag("--probe")) wanted = wanted.filter((a) => manifest.probe.includes(a.id));
const only = opt("--only");
if (only) {
  const ids = new Set(only.split(","));
  wanted = wanted.filter((a) => ids.has(a.id));
  const missing = [...ids].filter((id) => !manifest.assets.some((a) => a.id === id));
  if (missing.length) { console.error(`unknown ids: ${missing.join(", ")}`); process.exit(1); }
}

const exists = (p) => access(p).then(() => true, () => false);
const todo = [];
for (const a of wanted) if (force || !(await exists(join(HERE, a.file)))) todo.push(a);
console.log(`model ${model}; ${todo.length} to generate (${wanted.length - todo.length} already exist)`);
if (dryRun) { for (const a of todo) console.log(`  ${a.id} ${a.size} ${a.background}`); process.exit(0); }
if (!todo.length) process.exit(0);
if (!process.env.OPENAI_API_KEY) { console.error("OPENAI_API_KEY is not set"); process.exit(1); }

async function generate(a) {
  const body = {
    model,
    prompt: `${manifest.style}\n\nSubject: ${a.prompt}`,
    size: a.size,
    quality: a.quality,
    background: a.background,
    output_format: "png",
    n: 1,
  };
  for (let attempt = 1; attempt <= 3; attempt++) {
    const res = await fetch("https://api.openai.com/v1/images/generations", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${process.env.OPENAI_API_KEY}` },
      body: JSON.stringify(body),
    });
    if (res.ok) {
      const json = await res.json();
      const b64 = json.data?.[0]?.b64_json;
      if (!b64) throw new Error(`${a.id}: no image in response`);
      const out = join(HERE, a.file);
      await mkdir(dirname(out), { recursive: true });
      await writeFile(out, Buffer.from(b64, "base64"));
      await appendFile(join(HERE, "out", "log.jsonl"),
        JSON.stringify({ id: a.id, file: a.file, model, size: a.size, at: new Date().toISOString() }) + "\n");
      console.log(`ok   ${a.id}`);
      return;
    }
    const text = await res.text();
    if (res.status < 500 && res.status !== 429) throw new Error(`${a.id}: HTTP ${res.status} ${text.slice(0, 300)}`);
    console.warn(`retry ${a.id} (HTTP ${res.status}), attempt ${attempt}`);
    await new Promise((r) => setTimeout(r, 2000 * 2 ** attempt));
  }
  throw new Error(`${a.id}: failed after 3 attempts`);
}

await mkdir(join(HERE, "out"), { recursive: true });
const queue = [...todo];
const failures = [];
await Promise.all(Array.from({ length: Math.min(concurrency, queue.length) }, async () => {
  for (let a = queue.shift(); a; a = queue.shift()) {
    try { await generate(a); } catch (e) { failures.push(a.id); console.error(`FAIL ${e.message}`); }
  }
}));
if (failures.length) { console.error(`failed: ${failures.join(",")}`); process.exit(1); }
