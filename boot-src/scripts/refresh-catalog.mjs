// Brings the daily price record into the catalogue: today's price, the date it was read, and the picture each shop publishes.
// Run before build-guides: node scripts/refresh-catalog.mjs <prices.json>
import { readFileSync, writeFileSync } from "node:fs";
const f = new URL("../app/catalog.json", import.meta.url), cat = JSON.parse(readFileSync(f, "utf8")), R = JSON.parse(readFileSync(process.argv[2], "utf8")).items;
// a picture that a shop shows for two different things is its logo, and an address without a picture's ending is a page: neither is a picture of the thing
const once = {}; for (const [k, r] of Object.entries(R)) if (r.i && !r.gone) { const u = k.split("/")[0] + " " + r.i.split("?")[0]; (once[u] ||= []).push(k); } const PICS = (() => { try { return JSON.parse(readFileSync(new URL("../app/pictures.json", import.meta.url), "utf8")).items; } catch { return {}; } })();
const real = (k, u) => /^https:/.test(u || "") && !/^https?:\/\/[^?]*\/$/.test(u) && (once[k.split("/")[0] + " " + u.split("?")[0]] || []).length < 2;
const key = (u) => { const x = new URL(u); return x.hostname.replace(/^www\./, "") + x.pathname.replace(/\/$/, ""); }; let n = 0, gone = 0;
for (const it of cat.items) { const r = R[key(it.url)]; if (!r) continue; if (r.gone) { it.gone = r.gone; gone++; continue; } delete it.gone; const p = r.p?.at(-1); if (r.i && !it.keep) { const k = key(it.url), u = real(k, r.i) ? r.i : (PICS[k] || []).find((x) => real(k, x)); if (u) it.image = u; } // keep: a picture chosen by eye, because the shop's first one is a size chart or a price poster
 
  if (r.q) it.gold = r.q; else delete it.gold; if (r.w) it.w = r.w; else delete it.w; if (r.o) it.out = true; else delete it.out;
  if (p) { if (p[1] !== it.price && /(₹|\brs\.?\s?\d)/i.test(it.price_note || "")) it.price_note = ""; it.price = p[1]; it.mrp = p[2] || null; it.seen = r.c; if (r.m) it.from = true; else delete it.from; n++; } }
// filters come from the words in each listing, the same way for every brand
const WORDS = { handloom: /hand ?loom|hand[- ]?woven|hand[- ]?spun|khadi/i, upcycled: /upcycl|recycl|deadstock|\bwaste\b|repurpos|discarded/i }; for (const it of cat.items) for (const [t, re] of Object.entries(WORDS)) { it.tags = it.tags.filter((x) => x !== t); if (re.test(it.name + " " + (it.why || ""))) it.tags.push(t); }
const { items, ...top } = cat; writeFileSync(f, JSON.stringify(top).slice(0, -1) + `,"items":[\n${items.map((i) => JSON.stringify(i)).join(",\n")}\n]}\n`); console.log(`catalogue: ${n} prices refreshed, ${gone} no longer on the shop, ${cat.items.filter((i) => i.image).length} pictures`);
// "Read closely" shows the same day's reading as everything else: price, date and how much the page tells you
const sf = new URL("../app/stories.json", import.meta.url), S = JSON.parse(readFileSync(sf, "utf8")), by = Object.fromEntries(cat.items.map((i) => [key(i.url), i])); let told = 0;
for (const s of S.stories) { const i = by[key(s.url)]; if (!i) continue; if (i.gone) { s.gone = i.gone; continue; } delete s.gone; if (i.gold) s.gold = i.gold; Object.assign(s, { price: i.price, mrp: i.mrp || null, seen: i.seen }); for (const k of ["score", "label", "shows", "leaves"]) delete s[k]; told++; }
S.updated = JSON.parse(readFileSync(process.argv[2], "utf8")).updated; S.note = "Highlights are from published articles, in our words, with links. The reading of the brand's own page is made again every day. No brand pays to be here."; writeFileSync(sf, JSON.stringify(S, null, 1) + "\n"); console.log(`read closely: ${told} of ${S.stories.length} follow the daily reading`);
