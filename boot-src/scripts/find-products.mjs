// Finds a few products for directory brands that have none on the shelves yet. Writes found.json for a person to review;
// nothing goes on a shelf by itself. Reads only pages any visitor can open: the home page, up to four listing pages it
// links to, and up to eight product pages. It obeys robots.txt, goes one shop at a time with a pause, and never uses a
// shop's API or fills in a form.
// Usage: node scripts/find-products.mjs <out.json> [brands.json] [catalog.json]
import { readFileSync, writeFileSync } from "node:fs";
import { parse } from "../worker/src/index.js";
import { productCheck } from "../worker/src/product.js";

const [, , OUT = "/tmp/found.json", BF, CF] = process.argv, HERE = (p) => new URL(p, import.meta.url);
const UA = "BootByZeroing/0.1 (+https://zeroingnow.com/boot/how.html; reads a few public pages once)", PAUSE = Number(process.env.PAUSE || 1300), MAX = Number(process.env.MAX || 8);
const brands = JSON.parse(readFileSync(BF || HERE("../app/brands/brands.json"), "utf8")).brands, have = {};
for (const i of JSON.parse(readFileSync(CF || HERE("../app/catalog.json"), "utf8")).items) if (!i.gone) have[i.brand] = (have[i.brand] || 0) + 1;
const wait = (n) => new Promise((r) => setTimeout(r, n)), bare = (h) => h.replace(/^www\./, "");

// robots.txt, the short way: the rules for everyone (or for us), longest match wins
async function robots(origin) {
  try {
    const r = await fetch(origin + "/robots.txt", { headers: { "user-agent": UA }, signal: AbortSignal.timeout(12000) }); if (!r.ok) return () => true;
    let on = false, fresh = true; const rules = [];
    for (const raw of (await r.text()).split(/\r?\n/)) {
      const m = raw.replace(/#.*/, "").match(/^\s*(user-agent|allow|disallow)\s*:\s*(.*?)\s*$/i); if (!m) continue; const k = m[1].toLowerCase();
      if (k === "user-agent") { if (!fresh) { on = false; fresh = true; } if (m[2] === "*" || /bootbyzeroing/i.test(m[2])) on = true; } else { fresh = false; if (on && m[2]) rules.push([k === "allow", m[2]]); }
    }
    const re = rules.map(([ok, p]) => [ok, p.length, new RegExp("^" + p.replace(/[.+?^{}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*").replace(/\\?\$$/, "$"))]);
    return (path) => { let best = [true, -1]; for (const [ok, n, x] of re) if (x.test(path) && (n > best[1] || (n === best[1] && ok))) best = [ok, n]; return best[0]; };
  } catch { return () => true; }
}
async function get(u) {
  const r = await fetch(u, { headers: { "user-agent": UA, accept: "text/html", "accept-language": "en-IN", cookie: "localization=IN" }, redirect: "follow", signal: AbortSignal.timeout(20000) });
  if (!r.ok) throw new Error(String(r.status)); if (!/html/i.test(r.headers.get("content-type") || "")) throw new Error("not a page");
  return { url: r.url, html: (await r.text()).slice(0, 4e6) };
}
const ITEM = /\/(products?|item|shop\/p|product-page|tours?|walks?|trips?|experiences?|workshops?|games?|toys?|books?|fonts?|store\/p)\/[a-z0-9%][^/]{2,}\/?$/i;
const LIST = /\/(collections?|shop|store|product-category|products|category|catalogue|catalog|tours|walks|trips|experiences|workshops|games|toys|books|fonts|our-products)(\/|$)/i;
const DULL = /gift-?card|e-?gift|voucher|donat|sample|membership|shipping|test-product|swatch|insurance|cart|account|login|policy|page=|blog/i;
function links(page, host) {
  const out = new Map();
  for (const m of page.html.matchAll(/<a\b[^>]*?href=["']([^"'#]+)["']/gi)) {
    try { const u = new URL(m[1].replace(/&amp;/g, "&"), page.url); if (bare(u.hostname) !== host || !/^https?:$/.test(u.protocol)) continue; u.search = ""; u.hash = ""; u.pathname = u.pathname.replace(/^\/collections\/[^/]+(?=\/products\/)/, ""); if (!DULL.test(u.pathname)) out.set(u.href, 1); } catch { /* not a link */ }
  }
  return [...out.keys()];
}
// every price in the page's own product data, lowest first option, in rupees only
function price(doc) {
  const all = [], take = (o) => { for (const x of [].concat(o || [])) { const v = Number(x.price ?? x.lowPrice ?? x.priceSpecification?.price); if (v > 0) all.push([v, x.priceCurrency || x.priceSpecification?.priceCurrency || ""]); if (x.offers) take(x.offers); } };
  const p = doc.products?.[0]; if (p) { take(p.offers); for (const v of [].concat(p.hasVariant || [])) take(v.offers); }
  return all;
}
async function read(b) {
  const o = { url: b.url, items: [] }, home = await get(b.url), host = bare(new URL(home.url).hostname), ok = await robots(new URL(home.url).origin);
  const ask = (u) => ok(new URL(u).pathname), all = links(home, host).filter(ask), items = new Set(all.filter((u) => ITEM.test(u)));
  const lists = all.filter((u) => LIST.test(new URL(u).pathname) && !ITEM.test(u)).sort((x, y) => (/all|shop|best|new/i.test(y) ? 1 : 0) - (/all|shop|best|new/i.test(x) ? 1 : 0));
  for (const u of lists.slice(0, 4)) { if (items.size >= 14) break; await wait(PAUSE); try { for (const x of links(await get(u), host)) if (ITEM.test(x) && ask(x)) items.add(x); } catch { /* skip */ } }
  o.seen = items.size; o.lists = lists.slice(0, 6); if (!items.size) o.links = all.slice(0, 40);
  if (items.size < 4) { // an address that does not say "product": open a few plain links and keep the pages that carry product data or one clear price
    const LANG = /^\/(de|fr|ja|zh|ko|ar|es|it|ru|pt|nl|el|cl|tr|pl|hi)(\/|$)/i, seen = new Set(all), queue = all.filter((u) => !LANG.test(new URL(u).pathname) && new URL(u).pathname.length > 1), found = new Set(); let opened = 0;
    while (queue.length && opened < 26 && found.size < MAX) { const u = queue.shift(); await wait(PAUSE); opened++; try { const pg = await get(u), doc = parse(pg.html); if (doc.products?.length === 1 || /property=["']og:type["'][^>]*content=["'](og:)?product["']/i.test(pg.html)) found.add(pg.url.split("?")[0]); else for (const x of links(pg, host)) if (!seen.has(x) && ask(x) && !LANG.test(new URL(x).pathname)) { seen.add(x); queue.unshift(x); } } catch { /* skip */ } }
    for (const u of found) items.add(u); o.opened = opened; o.seen = items.size;
  }
  const step = Math.max(1, Math.floor(items.size / MAX)), pick = [...items].filter((_, i) => i % step === 0).slice(0, MAX); // spread over the shop, not one corner of it
  for (const u of pick) {
    await wait(PAUSE);
    try {
      const pg = await get(u), doc = parse(pg.html), c = productCheck(pg.url, doc), land = (pg.html.match(/Shopify\.country\s*=\s*"([A-Z]{2})"/) || [])[1], P = price(doc), cur = P.find((x) => x[1])?.[1] || c.pricing.currency || "";
      const inr = !(land && land !== "IN") && (!cur || cur === "INR"), low = P.length ? Math.min(...P.map((x) => x[0])) : c.pricing.price;
      const og = pg.html.match(/<meta[^>]+property=["']og:(?:title|description)["'][^>]*>/gi)?.map((t) => t.match(/content=["']([^"']*)["']/i)?.[1] || "") || [];
      const G = c.gold; o.items.push({ url: pg.url.split("?")[0], name: c.product?.name || og[0] || "", price: inr && low ? Math.round(low) : null, many: P.length > 1 && Math.max(...P.map((x) => x[0])) > low, mrp: inr && c.pricing.mrp > low ? Math.round(c.pricing.mrp) : null, cur, land: land || "", image: c.product?.image || "", about: String(doc.products?.[0]?.description || og[1] || "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().slice(0, 420), stock: /outofstock|sold ?out/i.test(JSON.stringify(doc.products?.[0]?.offers || "")) ? "out" : "", q: G && doc.text.length > 600 ? [G.met, G.of, { lot: 3, some: 2, little: 1 }[G.level], G.checks.filter((k) => k.met === false).map((k) => k.key).join(" ")] : null, text: P.length ? "" : (doc.text.match(/.{0,60}(?:₹|\bRs\.?\s?|\bINR\s?)\s?\d[\d,]{1,8}.{0,40}/) || [""])[0] });
    } catch (e) { (o.missed ||= []).push(u + " " + String(e.message).slice(0, 40)); }
  }
  return o;
}
const NEED = Number(process.env.NEED || 1), todo = brands.filter((b) => (have[b.name] || 0) < NEED), out = { read: new Date(Date.now() + 5.5 * 3600e3).toISOString().slice(0, 10), brands: {} }, q = [...todo];
await Promise.all(Array.from({ length: 10 }, async () => { while (q.length) { const b = q.shift(); try { out.brands[b.name] = await read(b); } catch (e) { out.brands[b.name] = { url: b.url, error: String(e.message).slice(0, 80), items: [] }; } } }));
writeFileSync(OUT, JSON.stringify(out, null, 1));
const v = Object.values(out.brands); console.log({ asked: v.length, withItems: v.filter((x) => x.items.length).length, items: v.reduce((n, x) => n + x.items.length, 0), priced: v.reduce((n, x) => n + x.items.filter((i) => i.price).length, 0), failed: v.filter((x) => x.error).length });
for (const [n, x] of Object.entries(out.brands)) if (!x.items.length) console.log("nothing:", n, x.error || "", x.seen ?? "", (x.links || []).slice(0, 5).join(" "));
