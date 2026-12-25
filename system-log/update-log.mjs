// update-log.mjs — builds entries.json for the live system log.
// Pulls recent are.na saves + Letterboxd watches, merges, sorts, trims.
// No dependencies; Node 24 (global fetch).
//
// Each source's last good rows live in sources.json. When a source fails
// (an outage, a 504), its rows from the last good run are used instead, so
// one source going down never wipes it from the log.

import { readFile, writeFile } from "node:fs/promises";

const ARENA_SLUG = "stuff-zcbcavantta";
const LETTERBOXD_USER = "jongoldman";
const MAX_ROWS = 48; // how deep the log runs — change here. the sheet shows three rows of up to 12, so this leaves spares

// ── are.na ──────────────────────────────────────────────────────────
export function parseArena(json) {
  const blocks = json?.contents ?? [];
  return blocks
    .filter(b => b && b.class !== "Channel" && b.connected_at)
    .map(b => ({
      date: String(b.connected_at).slice(0, 10),
      action: "saved",
      item: plainName(clean(b.title || b.generated_title || b.class || "untitled")),
      source: "are.na",
      url: "https://www.are.na/block/" + b.id,
      // a small picture, for saves that have no real title
      ...(b.image?.thumb?.url ? { thumb: b.image.thumb.url } : {}),
    }));
}

async function fetchArena() {
  const url = `https://api.are.na/v2/channels/${ARENA_SLUG}/contents?per=100&direction=desc`;
  const res = await fetch(url, { headers: { "User-Agent": "live-system-log" } });
  if (!res.ok) throw new Error(`are.na ${res.status}`);
  return parseArena(await res.json());
}

// ── Letterboxd (RSS) ────────────────────────────────────────────────
export function parseLetterboxd(xml) {
  const items = String(xml).split("<item>").slice(1);
  const out = [];
  for (const raw of items) {
    const date = pick(raw, "letterboxd:watchedDate");
    const film = pick(raw, "letterboxd:filmTitle");
    if (!date || !film) continue; // skip lists / non-diary items
    out.push({
      date: date.slice(0, 10),
      action: "watched",
      item: clean(film),
      source: "letterboxd",
      url: pick(raw, "link") || undefined,
      thumb: poster(raw),
    });
  }
  return out;
}

async function fetchLetterboxd() {
  const url = `https://letterboxd.com/${LETTERBOXD_USER}/rss/`;
  const res = await fetch(url, { headers: { "User-Agent": "live-system-log" } });
  if (!res.ok) throw new Error(`letterboxd ${res.status}`);
  return parseLetterboxd(await res.text());
}

// the diary item's description starts with the film's poster
export function poster(raw) {
  const m = String(raw).match(/<img\s+src="(https:\/\/[^"]+)"/);
  return m ? m[1] : undefined;
}

// ── helpers ─────────────────────────────────────────────────────────
// raw upload names like 448174136_..._n.jpg or tumblr_xyz_1280.jpg read as "image"
const FILE_NAME = /^([^\s]+|screen ?shot .+)\.(jpe?g|png|gif|webp|avif|heic|tiff?|bmp|svg)$/i;
export function plainName(s) {
  return FILE_NAME.test(s) ? "image" : s;
}
function pick(block, tag) {
  const m = block.match(new RegExp(`<${tag}>([\\s\\S]*?)</${tag}>`));
  return m ? m[1].trim() : null;
}
function clean(s) {
  const t = String(s)
    .replace(/<!\[CDATA\[|\]\]>/g, "")
    .replace(/&#x([0-9a-fA-F]+);/g, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n))
    .replace(/&amp;/g, "&").replace(/&#39;/g, "'").replace(/&quot;/g, '"')
    .replace(/&lt;/g, "<").replace(/&gt;/g, ">")
    .replace(/\s+/g, " ")
    .trim();
  if (t.length <= 64) return t;
  return t.slice(0, 64).replace(/\s*\S*$/, "").trim() + "…"; // back off to last whole word
}

// ── main ────────────────────────────────────────────────────────────
const SOURCES = [
  { name: "are.na", fetch: fetchArena },
  { name: "letterboxd", fetch: fetchLetterboxd },
];

async function readJson(file) {
  try { return JSON.parse(await readFile(file, "utf8")); } catch { return null; }
}

// Fresh rows for a source if it answered with something; otherwise its last
// good rows from the cache; otherwise whatever of it the current log still shows.
export function pickRows(name, result, cache, current) {
  if (result.status === "fulfilled" && result.value.length) {
    return { rows: result.value.slice(0, MAX_ROWS), fresh: true };
  }
  const cached = cache?.[name]?.rows;
  if (Array.isArray(cached) && cached.length) return { rows: cached, fresh: false };
  const shown = (current?.entries ?? []).filter(e => e.source === name);
  return { rows: shown, fresh: false };
}

async function main() {
  const cache = (await readJson("sources.json")) ?? {};
  const current = await readJson("entries.json");
  const results = await Promise.allSettled(SOURCES.map(s => s.fetch()));

  let entries = [];
  const nextCache = {};
  let failed = 0;
  SOURCES.forEach(({ name }, i) => {
    const r = results[i];
    const { rows, fresh } = pickRows(name, r, cache, current);
    if (!fresh) {
      failed++;
      const why = r.status === "rejected" ? (r.reason?.message || r.reason) : "no rows";
      // shows up as a warning on the Action run
      console.log(`::warning::${name} failed (${why}); kept its last good ${rows.length} rows`);
    }
    nextCache[name] = fresh ? { ok: new Date().toISOString(), rows } : cache[name] ?? { ok: null, rows };
    entries = entries.concat(rows);
  });

  if (failed === SOURCES.length && !entries.length) {
    console.log("::warning::every source failed and nothing is cached; left entries.json alone");
    return;
  }

  entries.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  entries = entries.slice(0, MAX_ROWS);
  const payload = { updated: new Date().toISOString(), entries };
  await writeFile("entries.json", JSON.stringify(payload, null, 2) + "\n");
  await writeFile("sources.json", JSON.stringify(nextCache, null, 2) + "\n");
  console.log(`wrote ${entries.length} rows`);
}

// only run main() when executed directly (not when imported for tests)
if (import.meta.url === `file://${process.argv[1]}`) main();
