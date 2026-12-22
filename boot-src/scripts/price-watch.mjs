// The price record. Once a day, reads each listed product's public page once and writes down the price it shows.
// Output: prices.json on the repo's `data` branch, so every entry has a dated, public commit nobody can quietly rewrite.
// Usage: node scripts/price-watch.mjs <in.json> <out.json> [limit]
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { parse } from "../worker/src/index.js";
import { productCheck } from "../worker/src/product.js";

const [, , IN, OUT, LIMIT] = process.argv;
const UA = "BootByZeroing/0.1 (+https://zeroingnow.com/boot/how.html; reads each listed page once a day)";
const today = new Date(Date.now() + 5.5 * 3600e3).toISOString().slice(0, 10); // the date in India
export const keyOf = (u) => { const x = new URL(u); return x.hostname.replace(/^www\./, "") + x.pathname.replace(/\/$/, ""); };
const items = JSON.parse(readFileSync(new URL("../app/catalog.json", import.meta.url), "utf8")).items;
const old = existsSync(IN) ? JSON.parse(readFileSync(IN, "utf8")) : { items: {} };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

// every price in the page's product data, from single offers, lists of offers and sizes or colours
function offers(prod) {
  const out = [], take = (o) => { for (const x of [].concat(o || [])) { const v = Number(x.price ?? x.lowPrice ?? x.priceSpecification?.price); if (v > 0) out.push({ price: v, cur: x.priceCurrency || x.priceSpecification?.priceCurrency || "" }); if (x.offers) take(x.offers); } };
  if (prod) { take(prod.offers); for (const v of [].concat(prod.hasVariant || [])) take(v.offers); }
  return out;
}

async function read(url) {
  const r = await fetch(url, { headers: { "user-agent": UA, accept: "text/html", "accept-language": "en-IN", cookie: "localization=IN" }, redirect: "follow", signal: AbortSignal.timeout(20000) });
  if (r.status === 404 || r.status === 410) return { gone: true };
  if (!r.ok) throw new Error(String(r.status));
  if (keyOf(r.url) !== keyOf(url) && !/\/products?\//.test(r.url)) return { gone: true }; // sent to the home page: the product is off the shop
  const html = (await r.text()).slice(0, 4_000_000), doc = parse(html), p = productCheck(r.url, doc);
  // many shops charge visitors from abroad more: only a page that says it is serving India counts
  const land = (html.match(/Shopify\.country\s*=\s*"([A-Z]{2})"/) || [])[1];
  if (land && land !== "IN") throw new Error("served for " + land);
  const all = offers(doc.products[0]); // the smallest pack or first option, the same one every day
  if (all.some((o) => o.cur && o.cur !== "INR") || (p.pricing.currency && p.pricing.currency !== "INR")) throw new Error("not INR");
  const price = all.length ? Math.min(...all.map((o) => o.price)) : p.pricing.price;
  const G = p.gold, text = doc.text.length;
  return { q: G && text > 600 ? [G.met, G.of, G.tier[0], G.checks.filter((c) => c.met === false).map((c) => c.key).join(" ")] : null, img: p.product?.image || "", many: all.length > 1 && Math.max(...all.map((o) => o.price)) > price, price: price ? Math.round(price) : null, mrp: p.pricing.mrp && p.pricing.price === price ? Math.round(p.pricing.mrp) : null };
}

const out = { updated: today, note: "Price shown on each brand's own page on the day read. p: [day, price, MRP or 0], written only when something changed. c: last day read. n: times read. m: 1 when the price is for the smallest size or first option and others cost more. q: the gold standard for the page (checks met, checks that apply, Gold/Silver/Bronze/None, missing). i: the picture the page publishes for link previews. gone: page no longer there.", items: { ...old.items } };
const lanes = new Map(); // one shop at a time per host, with a pause, so no small brand's site feels it
for (const it of items.slice(0, Number(LIMIT) || items.length)) { const h = new URL(it.url).hostname; if (!lanes.has(h)) lanes.set(h, []); lanes.get(h).push(it); }
const tally = { read: 0, changed: 0, gone: 0, failed: 0 };
const failedHosts = {};
await Promise.all([...lanes].map(async ([h, list]) => {
  let misses = 0;
  for (const it of list) {
    if (misses >= 3) { tally.failed++; continue; } // the shop is saying no: stop asking today
    const k = keyOf(it.url), rec = out.items[k] || { p: [], n: 0, c: "" }; // starts with this reader's own first reading, never an older figure
    try {
      let r = await read(it.url);
      const last = rec.p.at(-1);
      if (r.price && last && r.price !== last[1]) { await wait(4000); const again = await read(it.url); if (again.price !== r.price) throw new Error("unsteady"); } // a change is written only if two reads agree
      if (r.gone) { rec.gone = today; tally.gone++; }
      else if (r.price) {
        delete rec.gone; if (r.many) rec.m = 1; else delete rec.m; // m: other sizes cost more
        const m = r.mrp > r.price ? r.mrp : 0;
        if (!last || last[1] !== r.price || last[2] !== m) { rec.p.push([today, r.price, m]); if (last && last[1] !== r.price) tally.changed++; }
        if (r.img) rec.i = r.img; // the picture the shop itself publishes for link previews
        if (r.q) rec.q = r.q; // the gold standard: checks met, checks that apply, tier, and what the page leaves out
        rec.c = today; rec.n = (rec.n || 0) + 1; tally.read++;
      } else tally.failed++;
      misses = 0;
    } catch (e) { misses++; tally.failed++; failedHosts[h] = e.message; }
    if (rec.p.length || rec.gone) out.items[k] = rec;
    await wait(1500);
  }
}));
writeFileSync(OUT, "{" + `"updated":${JSON.stringify(out.updated)},"note":${JSON.stringify(out.note)},"items":{\n` + Object.keys(out.items).sort().map((k) => JSON.stringify(k) + ":" + JSON.stringify(out.items[k])).join(",\n") + "\n}}\n");
console.log(today, JSON.stringify(tally), JSON.stringify(failedHosts));
if (tally.read < items.length * 0.2 && !LIMIT) process.exit(1); // something is badly wrong: fail loudly, keep yesterday's file
