// Who is behind a brand we may add to the directory, in its own words. Reads the home page and at most three of its own "about" pages,
// and keeps the sentences a person needs to write one true line. Nothing is added by itself. node scripts/about-scan.mjs <candidates.json> <out.json>
import { readFileSync, writeFileSync } from "node:fs"; import { parse } from "../worker/src/index.js";
const [, , IN, OUT] = process.argv, UA = "BootByZeroing/0.1 (+https://zeroingnow.com/boot/how.html; reads a few public pages once)", wait = (n) => new Promise((r) => setTimeout(r, n));
const get = async (u) => { const r = await fetch(u, { headers: { "user-agent": UA, accept: "text/html", "accept-language": "en-IN", cookie: "localization=IN" }, redirect: "follow", signal: AbortSignal.timeout(20000) }); if (!r.ok) throw new Error(String(r.status)); return { url: r.url, html: (await r.text()).slice(0, 3e6) }; };
const WHO = /\b(found(er|ers|ed)|co-?found|start(ed|ing)|began|since (18|19|20)\d\d|est(ablished|d)?\.? (in )?(18|19|20)\d\d|based (in|out of)|made in|hand-?(made|crafted|woven)|artisans?|weavers?|workshop|studio|factory|manufactur|import|famil(y|ies)|generation|owned by|subsidiary|acquired|pvt\.? ltd|private limited|regd|registered office|address)\b/i;
const out = {}, q = JSON.parse(readFileSync(IN, "utf8")).brands;
async function one(b) {
  const home = await get(b.url), host = new URL(home.url).hostname.replace(/^www\./, ""), links = new Map();
  for (const m of home.html.matchAll(/<a\b[^>]*href=["']([^"'#]+)["'][^>]*>([\s\S]{0,300}?)<\/a>/gi)) { try { const u = new URL(m[1].replace(/&amp;/g, "&"), home.url); if (u.hostname.replace(/^www\./, "") !== host || /\/(products?|collections?|cart|account)\//.test(u.pathname)) continue; u.search = ""; u.hash = ""; const t = (m[2].replace(/<[^>]+>/g, " ") + " " + u.pathname).toLowerCase(); if (/about|story|who-we|who we|founder|our-|journey|heritage|team|contact/.test(t)) links.set(u.href, /about|story|founder|heritage|journey/.test(t) ? 0 : 1); } catch { /* not a link */ } }
  const pages = [home], pick = [...links].sort((x, y) => x[1] - y[1]).slice(0, 4); for (const [u] of pick) { await wait(1300); try { pages.push(await get(u)); } catch { /* skip */ } }
  const seen = new Set(), say = []; let size = 0;
  for (const p of pages) for (const s of parse(p.html).text.split(/(?<=[.!?])\s+|\s{2,}|\n/).map((x) => x.replace(/\s+/g, " ").trim())) { if (s.length < 20 || !WHO.test(s) || size > 3000) continue; const c = s.slice(0, 260), k = c.slice(0, 50); if (seen.has(k)) continue; seen.add(k); say.push([c, pages.indexOf(p)]); size += c.length; }
  const og = home.html.match(/<meta[^>]+(?:name|property)=["'](?:og:)?description["'][^>]*>/i)?.[0].match(/content=["']([^"']*)["']/i)?.[1] || "";
  out[b.name] = { url: home.url, pages: pages.map((p) => p.url), og: og.slice(0, 260), say };
}
await Promise.all(Array.from({ length: 10 }, async () => { while (q.length) { const b = q.shift(); try { await one(b); } catch (e) { out[b.name] = { url: b.url, error: String(e.message).slice(0, 80) }; } } }));
writeFileSync(OUT, JSON.stringify(out, null, 1)); console.log(Object.entries(out).map(([n, x]) => `${n}: ${x.error || x.say.length}`).join(" | "));
