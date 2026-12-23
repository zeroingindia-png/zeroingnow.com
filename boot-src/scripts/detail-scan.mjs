// Two things people cannot filter by anywhere else: how long a thing takes to make, and which craft it is. Reads each listed page once, slowly,
// and keeps the page's own words, so a person can read them before anything is shown. node scripts/detail-scan.mjs <out.json> [found.json]
import { readFileSync, writeFileSync, existsSync } from "node:fs"; import { parse } from "../worker/src/index.js";
const [, , OUT, MORE] = process.argv, UA = "BootByZeroing/0.1 (+https://zeroingnow.com/boot/how.html; one careful reading)", wait = (n) => new Promise((r) => setTimeout(r, n));
const items = JSON.parse(readFileSync(new URL("../app/catalog.json", import.meta.url), "utf8")).items.filter((i) => !i.gone).map((i) => i.url.split("?")[0]);
if (MORE && existsSync(MORE)) for (const b of Object.values(JSON.parse(readFileSync(MORE, "utf8")).brands)) for (const i of b.items) items.push(i.url);
const NUM = "(?:\\d[\\d,.]*|an?|one|two|three|four|five|six|seven|eight|nine|ten|twelve|fifteen|twenty|thirty|forty|sixty|hundred|several|many|a few|couple of)", TIME = new RegExp(`\\b${NUM}(?:\\s*(?:-|–|to|or)\\s*${NUM})?\\s*(?:plus|\\+)?[ -]?(?:man-?|long |full |whole |working )?(?:minutes?|hours?|hrs|days?|weeks?|months?|years?)\\b`, "i");
const MAKE = /\b(tak(?:e|es|ing)|took|spen[dt]s?|requires?|hand ?woven|weav|woven|loom|craft|carv|embroid|stitch|print|dye|dyeing|knit|spin|spun|age[ds]?|matur|ferment|cur(?:e|ed|ing)|roast|dry|dried|sun-?dried|steep|infus|cook|churn|slow|distil|fired|throw|polish|assembl|to make|to complete|in the making|labou?r|artisan|karigar|process)\b/i;
const NOT = /\b(ship|deliver|dispatch|return|exchange|refund|replace|warranty|guarantee|within \d|business days|working days|shelf|best before|expir|use (?:for|within|up)|results|visib|clinical|wear|apply|days? a week|times? a|per (?:day|week)|daily|subscri|offer|sale|old brand|experience|delivery|open|support|burn(?:ing)? time|lasts?|keeps?|age group|years? old|years? and above|months? \+|warrant|valid|cancel|founded|since)\b/i;
const CRAFT = "ajrakh|jamdani|jacquard|bandhani|bandhej|shibori|ikat|patola|kalamkari|dabu|block[- ]?print|bagru|sanganer|bagh|batik|banarasi|brocade|kadhua|maheshwari|chanderi|kota doria|kanjivaram|kancheepuram|chikankari|zardozi|aari|kantha|sujani|applique|phulkari|sozni|pashmina|tilla|toda|suf|rabari|mirror ?work|eri silk|muga|tussar|matka|khadi|kala cotton|handspun|hand ?woven|handloom|natural(?:ly)? dyed|indigo|dhokra|bidri|kansa|bell ?metal|thathera|hand ?beaten|hammered|longpi|terracotta|blue pottery|stoneware|wheel ?thrown|channapatna|lacquer|pattachitra|madhubani|warli|gond|pichwai|rogan|papier|walnut wood|teak|sheesham|rosewood|cane|rattan|bamboo|moonj|sabai|sitalpati|jute|coir|banana fib|water hyacinth|attar|hydro-?distil|single origin|bean[- ]to[- ]bar|cold[- ]pressed|stone[- ]ground|wood[- ]pressed|a2|bilona";
const RE = new RegExp(`\\b(?:${CRAFT})\\w*`, "gi"), CLOTH = /\b(cotton|linen|silk|wool|cashmere|hemp|leather|vegan leather|brass|copper|bronze|steel|iron|marble|soapstone|clay|ceramic|porcelain|glass|wood|bamboo|jute|cork|paper|silver|gold[- ]plated|recycled|upcycled|organic)\b/gi;
const lanes = new Map(); for (const u of new Set(items)) { const h = new URL(u).hostname; if (!lanes.has(h)) lanes.set(h, []); lanes.get(h).push(u); }
const had = existsSync(OUT) ? JSON.parse(readFileSync(OUT, "utf8")) : null; // pages already read are not opened twice
if (had) for (const [h, l] of lanes) { const left = l.filter((u) => !had.items[u]); if (left.length) lanes.set(h, left); else lanes.delete(h); }
const out = { read: new Date(Date.now() + 5.5 * 3600e3).toISOString().slice(0, 10), pages: 0, failed: 0, items: had?.items || {} };
await Promise.all([...lanes].map(async ([, list]) => {
  let misses = 0;
  for (const u of list) {
    if (misses >= 3) { out.failed++; continue; }
    try {
      const r = await fetch(u, { headers: { "user-agent": UA, accept: "text/html", "accept-language": "en-IN", cookie: "localization=IN" }, redirect: "follow", signal: AbortSignal.timeout(20000) }); if (!r.ok) throw new Error(String(r.status));
      const html = (await r.text()).slice(0, 4e6), doc = parse(html), body = doc.body || doc.text; if (body.length < 300) throw new Error("no text"); out.pages++; misses = 0;
      const og = html.match(/<meta[^>]+property=["']og:description["'][^>]*>/i)?.[0].match(/content=["']([^"']*)["']/i)?.[1] || "", own = `${doc.products?.[0]?.name || ""}. ${doc.products?.[0]?.description || ""} ${og}`.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
      const t = [...new Set(body.split(/(?<=[.!?])\s+|\s{2,}|\n|(?<=\w)\s[•|]\s/).map((s) => s.replace(/\s+/g, " ").trim()).filter((s) => s.length > 14 && s.length < 420 && TIME.test(s) && MAKE.test(s) && !NOT.test(s)))].slice(0, 5).map((s) => s.slice(0, 260));
      const low = (re) => [...new Set([...own.matchAll(re)].map((m) => m[0].toLowerCase()))].slice(0, 12), o = { c: low(RE), m: low(CLOTH), d: own.slice(0, 260) }; if (t.length) o.t = t; out.items[u] = o;
    } catch { misses++; out.failed++; }
    await wait(2000);
  }
}));
writeFileSync(OUT, JSON.stringify(out)); console.log({ pages: out.pages, failed: out.failed, time: Object.values(out.items).filter((x) => x.t).length, craft: Object.values(out.items).filter((x) => x.c.length).length });
