// The price record. Once a day, reads each listed product's public page once and writes down the price it shows.
// Output: prices.json on the repo's `data` branch, so every entry has a dated, public commit nobody can quietly rewrite.
// Usage: node scripts/price-watch.mjs <in.json> <out.json> [limit]
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { parse } from "../worker/src/index.js";
import { productCheck } from "../worker/src/product.js";
import { pictures, voices } from "../worker/src/pictures.js";
import { readShop, shopFacts, listFor } from "../worker/src/pages.js";
import { createRequire } from "node:module"; const why = createRequire(import.meta.url)("../app/why.js"); // what a page says it does, in its own words

const [, , IN, OUT, LIMIT] = process.argv;
const UA = "BootByZeroing/0.1 (+https://zeroingnow.com/boot/how.html; reads each listed page once a day)";
const today = new Date(Date.now() + 5.5 * 3600e3).toISOString().slice(0, 10); // the date in India
export const keyOf = (u) => { const x = new URL(u); return x.hostname.replace(/^www\./, "") + x.pathname.replace(/\/$/, ""); };
const items = JSON.parse(readFileSync(new URL("../app/catalog.json", import.meta.url), "utf8")).items;
// what makers added themselves and Zeroing has said yes to is read the same way, so its price stays right
try { const have = new Set(items.map((i) => keyOf(i.url))), l = (await (await fetch("https://zeroing-boot.zeroingindia.workers.dev/api/listings/live", { signal: AbortSignal.timeout(15000) })).json()).listings || []; for (const x of l) if (x.url && /\/(products?|shop|item|p)\//.test(x.url) && !have.has(keyOf(x.url))) items.push({ url: x.url, category: x.cat, brand: x.brand }); } catch { /* the engine is resting: the catalogue alone today */ }
const PICS = OUT.replace(/[^/]*$/, "pictures.json"), pics = existsSync(PICS) ? { ...JSON.parse(readFileSync(PICS, "utf8")).items } : {}; // up to eight pictures of each thing, from its own page
const old = existsSync(IN) ? JSON.parse(readFileSync(IN, "utf8")) : { items: {} };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

// every price in the page's product data, from single offers, lists of offers and sizes or colours
function offers(prod) {
  const out = [], take = (o) => { for (const x of [].concat(o || [])) { const v = Number(x.price ?? x.lowPrice ?? x.priceSpecification?.price); if (v > 0) out.push({ price: v, cur: x.priceCurrency || x.priceSpecification?.priceCurrency || "" }); if (x.offers) take(x.offers); } };
  if (prod) { take(prod.offers); for (const v of [].concat(prod.hasVariant || [])) take(v.offers); }
  return out;
}

// "Too many requests" means slower, not no. Most shops share one host, so when one asks us to slow down, every lane waits.
let calm = 0; async function ask(u, o) { for (let n = 0; ; n++) { const w = calm - Date.now(); if (w > 0) await wait(w + Math.random() * 2000); const r = await fetch(u, { ...o, signal: AbortSignal.timeout(20000) }); if (r.status !== 429 || n >= 3) return r; await r.body?.cancel(); calm = Math.max(calm, Date.now() + Math.min(120, Number(r.headers.get("retry-after")) || 20 * (n + 1)) * 1000); } }
const get = async (u) => { const r = await ask(u, { headers: { "user-agent": UA, accept: "text/html", "accept-language": "en-IN", cookie: "localization=IN" }, redirect: "follow" }); if (!r.ok) throw new Error(String(r.status)); return parse((await r.text()).slice(0, 4_000_000)); };
// a brand's policy, contact and about pages are read once a week, each brand on its own day, and only the answers found are kept
const weekday = (h) => [...h].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 7) % 7 === Math.floor(Date.now() / 864e5) % 7;

async function read(url, cat, shop) {
  const r = await ask(url, { headers: { "user-agent": UA, accept: "text/html", "accept-language": "en-IN", cookie: "localization=IN" }, redirect: "follow" });
  if (r.status === 404 || r.status === 410) return { gone: true };
  if (!r.ok) throw new Error(String(r.status));
  if (keyOf(r.url) !== keyOf(url) && !/\/products?\//.test(r.url)) return { gone: true }; // sent to the home page: the product is off the shop
  const html = (await r.text()).slice(0, 4_000_000), doc = parse(html);
  if (shop.due) { shop.due = false; shop.pages = await readShop(html, r.url, get, 1200); if (shop.pages.length) shop.known = { day: today, read: shop.pages.length, facts: shopFacts(shop.pages) }; }
  const name = productCheck(r.url, doc).product?.name, list = shop.pages ? listFor(name, shop.pages) : shop.list, p = productCheck(r.url, doc, { category: cat, known: shop.known?.facts || null, list });
  // many shops charge visitors from abroad more: only a page that says it is serving India counts
  const land = (html.match(/Shopify\.country\s*=\s*"([A-Z]{2})"/) || [])[1];
  if (land && land !== "IN") throw new Error("served for " + land);
  const all = offers(doc.products[0]); // the smallest pack or first option, the same one every day
  if (all.some((o) => o.cur && o.cur !== "INR") || (p.pricing.currency && p.pricing.currency !== "INR")) throw new Error("not INR");
  const price = all.length ? Math.min(...all.map((o) => o.price)) : p.pricing.price;
  const av = [].concat(doc.products[0]?.offers || [], ...[].concat(doc.products[0]?.hasVariant || []).map((v) => v.offers || [])).flatMap((o) => (o.offers ? [].concat(o.offers) : [o])).map((o) => String(o.availability || "")).filter(Boolean), out = av.length > 0 && av.every((x) => /OutOfStock|SoldOut|Discontinued/i.test(x)); // sold out only when every size says so
  const G = p.gold, text = doc.text.length;
  const og = html.match(/<meta[^>]+property=["']og:description["'][^>]*>/i)?.[0].match(/content=["']([^"']*)["']/i)?.[1] || "", said = why.read(`${doc.products[0]?.name || ""}. ${doc.products[0]?.description || ""} ${og}`, cat).slice(0, 5); // the thing's own description only, never the shop's menus
  return { said, list, out, heard: voices(doc.products[0], html), q: G && text > 600 ? [G.met, G.of, { lot: 3, some: 2, little: 1 }[G.level], G.checks.filter((c) => c.met === false).map((c) => c.key).join(" ")] : null, img: p.product?.image || "", shots: pictures(html, r.url, { first: p.product?.image, name: p.product?.name, products: doc.products }), many: all.length > 1 && Math.max(...all.map((o) => o.price)) > price, price: price ? Math.round(price) : null, mrp: p.pricing.mrp && p.pricing.price === price ? Math.round(p.pricing.mrp) : null };
}

const out = { updated: today, note: "Price shown on each brand's own page on the day read. p: [day, price, MRP or 0], written only when something changed. c: last day read. n: times read. m: 1 when the price is for the smallest size or first option and others cost more. q: how much the page tells you (things told, things a page like it should tell, 3 a lot / 2 some / 1 leaves a lot out, missing). i: the picture the page publishes for link previews. gone: page no longer there. o: 1 when the page says it is sold out. w: reasons the page itself gives (made by hand, no added sugar and so on), with its words. v: the score buyers gave on that page, out of 5, how many reviews, and the day read. l: the full ingredient list found beside this product on the brand's ingredients page.", items: { ...old.items } };
const SHOPS = OUT.replace(/[^/]*$/, "shops.json"), shops = existsSync(SHOPS) ? { ...JSON.parse(readFileSync(SHOPS, "utf8")).shops } : {};
const lanes = new Map(); // one shop at a time per host, with a pause, so no small brand's site feels it
for (const it of items.slice(0, Number(LIMIT) || items.length)) { const h = new URL(it.url).hostname; if (!lanes.has(h)) lanes.set(h, []); lanes.get(h).push(it); }
const tally = { read: 0, changed: 0, gone: 0, failed: 0 };
const failedHosts = {};
const queue = [...lanes].sort((a, b) => b[1].length - a[1].length);
await Promise.all(Array.from({ length: 6 }, async () => { let job; while ((job = queue.shift())) { const [h, list] = job;
  let misses = 0; const was = shops[h], shop = { known: was || null, due: !was || weekday(h) || process.env.SHOPS === "all", pages: null, list: null };
  for (const it of list) {
    if (misses >= 3) { tally.failed++; continue; } // the shop is saying no: stop asking today
    const k = keyOf(it.url), rec = out.items[k] || { p: [], n: 0, c: "" }; // starts with this reader's own first reading, never an older figure
    try {
      shop.list = rec.l || null; let r = await read(it.url, it.category, shop);
      const last = rec.p.at(-1);
      if (r.price && last && r.price !== last[1]) { await wait(4000); const again = await read(it.url, it.category, shop); if (again.price !== r.price) throw new Error("unsteady"); } // a change is written only if two reads agree
      if (r.gone) { rec.gone = today; tally.gone++; }
      else if (r.price) {
        delete rec.gone; if (r.out) rec.o = 1; else delete rec.o; if (r.many) rec.m = 1; else delete rec.m; // m: other sizes cost more
        const m = r.mrp > r.price ? r.mrp : 0;
        if (!last || last[1] !== r.price || last[2] !== m) { rec.p.push([today, r.price, m]); if (last && last[1] !== r.price) tally.changed++; }
        if (r.shots?.length > 1) pics[k] = r.shots; else delete pics[k];
        if (r.img) rec.i = r.img; // the picture the shop itself publishes for link previews
        if (r.heard) rec.v = [...r.heard, today]; else delete rec.v; // the score on its own page, never for brands that work with Zeroing (the app leaves those out)
        if (r.q) rec.q = r.q; // how much the page tells you: told, should tell, level, and what it leaves out
        if (r.said.length) rec.w = r.said; else delete rec.w;
        if (r.list) rec.l = r.list; else delete rec.l;
        rec.c = today; rec.n = (rec.n || 0) + 1; tally.read++;
      } else tally.failed++;
      misses = 0;
    } catch (e) { misses++; tally.failed++; failedHosts[h] = e.message; }
    if (rec.p.length || rec.gone) out.items[k] = rec;
    await wait(1500);
  }
  if (shop.known) shops[h] = shop.known;
} }));
writeFileSync(OUT, "{" + `"updated":${JSON.stringify(out.updated)},"note":${JSON.stringify(out.note)},"items":{\n` + Object.keys(out.items).sort().map((k) => JSON.stringify(k) + ":" + JSON.stringify(out.items[k])).join(",\n") + "\n}}\n");
const S = { updated: today, note: "What each brand answers once for everything it sells, with the page of its own site that says it. Read once a week." }; writeFileSync(SHOPS, JSON.stringify(S).slice(0, -1) + ',"shops":{\n' + Object.keys(shops).sort().map((k) => JSON.stringify(k) + ":" + JSON.stringify(shops[k])).join(",\n") + "\n}}\n");
writeFileSync(PICS, `{"updated":${JSON.stringify(today)},"note":"Pictures of each thing on its own page, up to eight, in the shop's order. They belong to the brand and are shown from its own site.","items":{\n` + Object.keys(pics).sort().map((k) => JSON.stringify(k) + ":" + JSON.stringify(pics[k])).join(",\n") + "\n}}\n");
console.log(today, JSON.stringify(tally), JSON.stringify(failedHosts));
if (tally.read < items.length * 0.2 && !LIMIT) process.exit(1); // something is badly wrong: fail loudly, keep yesterday's file
