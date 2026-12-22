// What each brand says in public about bulk, custom and overseas orders, in its own words. Writes trade.json.
// Reads the home page and at most five of the brand's own pages it links to. Never an API, never a form.
import { readFileSync, writeFileSync } from "node:fs"; import { parse } from "../worker/src/index.js";
const UA = "BootByZeroing/0.1 (+https://github.com/zeroingindia-png/zeroing-boot)", [, , OUT = "/tmp/trade.json"] = process.argv, wait = (n) => new Promise((r) => setTimeout(r, n));
const brands = JSON.parse(readFileSync(new URL("../app/brands/brands.json", import.meta.url), "utf8")).brands;
const FACTS = {
  bulk: [/\b(wholesale|bulk (orders?|enquir|purchas|buy)|b2b|trade (enquir|account|orders?)|become a (stockist|retailer|distributor)|stockist enquir|corporate (gift|order)|institutional (orders?|sales)|minimum order quantit)/i, /wholesale|bulk|b2b|trade|corporate|stockist|business|retailers/i],
  custom: [/\b(custom(is|iz)(ed|ation|e)|made[- ]to[- ]order|bespoke|custom orders?|private label|commission(ed)? (work|piece|order))/i, /custom|bespoke|commission|made-to/i],
  abroad: [/(ship|deliver)[a-z]*\s[^.]{0,60}\b(worldwide|internationally|international|globally|overseas|outside (of )?india|abroad|across the (world|globe)|\d+\+? countries)\b|\binternational (shipping|orders|delivery)\b/i, /shipping|delivery|international|export|global/i],
  returns: [/\b(return|exchange|refund)[a-z]*\b[^.]{0,120}\b\d{1,2}[- ]?(business |working |calendar )?(days?|hours?)\b|\b\d{1,2}[- ]?(business |working |calendar )?(days?|hours?)\b[^.]{0,80}\b(return|exchange)|\b(no|not accept|do not (offer|accept)) (returns?|exchanges?|refunds?)\b/i, /return|refund|exchange|cancellation/i],
  cod: [/\bcash[- ]on[- ]delivery\b|\bCOD\b/i, /shipping|payment|faq|delivery/i],
};
const NO = /\b(do(es)? not|don't|doesn't|cannot|can't|no longer|not (currently )?(ship|deliver|offer|accept|available)|only (ship|deliver)[a-z]* (within|in|across) india|within india only|unable to|no international)\b/i;
async function get(u) { const r = await fetch(u, { headers: { "user-agent": UA, accept: "text/html", "accept-language": "en-IN", cookie: "localization=IN" }, redirect: "follow", signal: AbortSignal.timeout(20000) }); if (!r.ok) throw new Error(String(r.status)); return { url: r.url, html: (await r.text()).slice(0, 3e6) }; }
const sentences = (t) => t.split(/(?<=[.!?])\s+|\s{2,}|\s[|•·]\s/).map((s) => s.trim()).filter((s) => s.length > 14);
const cut = (s, re) => { if (s.length <= 220) return s; const i = Math.max(0, s.search(re) - 80); return (i ? "…" : "") + s.slice(i, i + 200).trim() + "…"; };
const out = { read: new Date(Date.now() + 5.5 * 3600e3).toISOString().slice(0, 10), items: {} };
async function one(b) {
  const o = { pages: 0 }, home = await get(b.url), host = new URL(home.url).hostname.replace(/^www\./, ""), links = new Map();
  for (const m of home.html.matchAll(/<a\b[^>]*href=["']([^"'#]+)["'][^>]*>([\s\S]{0,300}?)<\/a>/gi)) { try { const u = new URL(m[1].replace(/&amp;/g, "&"), home.url); if (u.hostname.replace(/^www\./, "") !== host || /\/(products?|collections?|cart|account|blogs?|cdn)\b/.test(u.pathname)) continue; u.search = ""; u.hash = ""; const t = (m[2].replace(/<[^>]+>/g, " ") + " " + u.pathname).toLowerCase(); if (!links.has(u.href)) links.set(u.href, t); } catch { /* not a link */ } }
  const pick = []; for (const [, [, re]] of Object.entries(FACTS)) { let n = 0; for (const [u, t] of links) if (n < 2 && re.test(t) && !pick.includes(u)) { pick.push(u); n++; } }
  for (const [u, t] of links) if (pick.length < 5 && /contact|faq|about/.test(t) && !pick.includes(u)) pick.push(u);
  const pages = [home]; for (const u of pick.slice(0, 8)) { await wait(1200); try { pages.push(await get(u)); } catch { /* skip */ } }
  const og = home.html.match(/<meta[^>]+(?:property|name)=["'](?:og:image(?::secure_url)?|twitter:image)["'][^>]*>/i)?.[0].match(/content=["']([^"']+)["']/i)?.[1]; if (og) try { const i = new URL(og.replace(/&amp;/g, "&"), home.url); i.protocol = "https:"; if (!/logo|favicon|icon|placeholder/i.test(i.pathname)) o.img = i.href; } catch { /* no picture */ }
  o.pages = pages.length; const contact = [...links].find(([, t]) => /contact/.test(t)); if (contact) o.contact = contact[0];
  for (const [k, [re]] of Object.entries(FACTS)) for (const p of pages) { const s = sentences(parse(p.html).text).find((x) => re.test(x) && x.length < 1500); if (!s || o[k]) continue; const q = cut(s, re); if (k !== "returns" && NO.test(q)) { o["no_" + k] ??= { quote: q, from: p.url }; continue; } o[k] = { quote: q, from: p.url }; }
  return o;
}
const q = [...brands]; await Promise.all(Array.from({ length: 8 }, async () => { while (q.length) { const b = q.shift(); try { out.items[b.id] = await one(b); } catch (e) { out.items[b.id] = { error: e.message.slice(0, 80) }; } } }));
writeFileSync(OUT, JSON.stringify(out, null, 1)); const v = Object.values(out.items); console.log({ read: v.filter((x) => x.pages).length, bulk: v.filter((x) => x.bulk).length, custom: v.filter((x) => x.custom).length, abroad: v.filter((x) => x.abroad).length, failed: v.filter((x) => x.error).length });
