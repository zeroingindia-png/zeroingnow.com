// Does a product page name a person who made it? Reads each listed page once, slowly, and keeps the words around every possible name,
// so a human can read them and count. Nothing is decided here. node scripts/name-scan.mjs <out.json> [limit]
import { readFileSync, writeFileSync } from "node:fs"; import { parse } from "../worker/src/index.js"; import { productCheck } from "../worker/src/product.js";
const [, , OUT, LIMIT] = process.argv, UA = "BootByZeroing/0.1 (+https://zeroingnow.com/boot/how.html; one careful reading)", wait = (n) => new Promise((r) => setTimeout(r, n)), at = (f) => JSON.parse(readFileSync(new URL(f, import.meta.url), "utf8"));
const items = at("../app/catalog.json").items.filter((i) => !i.gone), brands = Object.fromEntries(at("../app/brands/brands.json").brands.map((b) => [b.name, b]));
const NAME = "[A-Z][a-z]{2,}(?:\\s+(?:[A-Z]\\.\\s*)?[A-Z][a-z]{2,}){1,2}", WHO = "artisan artisans weaver weavers potter potters farmer farmers maker makers craftsman craftswoman craftsperson craftspeople karigar karigars ustad master printer painter artist artists designer designers founder founders co-founder sculptor embroiderer tailor roaster grower planter chef baker shri smt mr ms mrs".split(" ").map((w) => `[${w[0].toUpperCase()}${w[0]}]${w.slice(1)}`).join("|");
const LOOK = [new RegExp(`\\b(?:${WHO})\\.?,?\\s+(?:is\\s+|named\\s+|like\\s+|called\\s+)?(${NAME})`, "g"), new RegExp(`\\b(?:made|woven|printed|embroidered|crafted|handcrafted|carved|painted|designed|grown|roasted|founded|started|led|stitched|signed|created|developed|blended|illustrated|written|inspired)\\s+(?:and\\s+\\w+\\s+)?by\\s+(?:[a-z,'’ -]{0,40}\\s)?(${NAME})`, "g"), new RegExp(`(${NAME}),?\\s+(?:is an? |an? |the )?(?:${WHO})\\b`, "g")];
// one-word names ("Woven by Ganesh"), labels ("Weaver: Lakshmi") and introductions ("Meet Radha")
LOOK.push(/\b(?:[Mm]ade|[Ww]oven|[Ss]pun|[Pp]rinted|[Dd]yed|[Ee]mbroidered|[Cc]rafted|[Hh]and-?crafted|[Hh]and-?woven|[Hh]and-?made|[Cc]arved|[Pp]ainted|[Ss]titched|[Ss]igned|[Gg]rown|[Cc]ultivated|[Rr]oasted|[Tt]hrown|[Kk]nitted|[Ww]eaved)(?: by hand| with love| with care)? by (?:our |the |master |artisan |weaver |farmer )*([A-Z][a-z]{2,})/g, /\b(?:[Ww]eaver|[Aa]rtisan|[Mm]aker|[Pp]otter|[Ff]armer|[Aa]rtist|[Pp]rinter|[Kk]arigar|[Mm]ade by|[Ww]oven by|[Cc]rafted by)(?:'s name)?\s*[:\-–|]\s*([A-Z][a-z]{2,}[^.]{0,30})/g, /\b[Mm]eet (?:the (?:weaver|artisan|maker|potter|farmer|artist)s?,? )?([A-Z][a-z]{2,}(?: [A-Z][a-z]+)?)/g);
const lanes = new Map(); for (const it of items.slice(0, Number(LIMIT) || items.length)) { const h = new URL(it.url).hostname; if (!lanes.has(h)) lanes.set(h, []); lanes.get(h).push(it); }
const out = { read: new Date(Date.now() + 5.5 * 3600e3).toISOString().slice(0, 10), pages: 0, failed: 0, found: {} };
await Promise.all([...lanes].map(async ([, list]) => {
  let misses = 0;
  for (const it of list) {
    if (misses >= 3) { out.failed++; continue; }
    try {
      const r = await fetch(it.url, { headers: { "user-agent": UA, accept: "text/html", "accept-language": "en-IN", cookie: "localization=IN" }, redirect: "follow", signal: AbortSignal.timeout(20000) }); if (!r.ok) throw new Error(String(r.status));
      const doc = parse((await r.text()).slice(0, 4e6)), body = doc.body, g = productCheck(r.url, doc).gold; if (body.length < 300) throw new Error("no text"); out.pages++; misses = 0; const hits = new Set();
      for (const re of LOOK) for (const m of body.matchAll(re)) { if (hits.size < 14) hits.add(body.slice(Math.max(0, m.index - 45), m.index + m[0].length + 45).replace(/\s+/g, " ").trim()); }
      for (const f of brands[it.brand]?.founders || []) { const i = body.indexOf(f); if (i >= 0) hits.add("FOUNDER " + body.slice(Math.max(0, i - 60), i + 80).replace(/\s+/g, " ").trim()); }
      const c = g?.checks.find((x) => x.key === "credit"); if (c?.met) hits.add("CREDIT " + c.quote); if (hits.size) out.found[it.url] = { brand: it.brand, name: it.name, words: [...hits] };
    } catch { misses++; out.failed++; }
    await wait(2200);
  }
}));
writeFileSync(OUT, JSON.stringify(out, null, 1)); console.log({ pages: out.pages, failed: out.failed, possible: Object.keys(out.found).length });
