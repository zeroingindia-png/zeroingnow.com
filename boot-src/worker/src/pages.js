// A brand rarely says everything on the product page. Returns, delivery, contact and the address sit one tap away.
// This finds those pages from the product page's own links and reads them, by the same rule for every brand.
import { goldStandard } from "./gold.js";

// what a page is for, judged by its address and the words of its link; the first match wins, and each kind is read once or twice
const KINDS = [["contact", /contact|grievance|customer-?care|store-?locator|legal-?notice|impressum/i, 3], ["returns", /return|refund|exchange|cancel|replacement/i, 2], ["delivery", /shipping|delivery|dispatch/i, 1], ["faq", /faqs?\b|help|questions/i, 1], ["about", /about|our-?story|-story\b|who-we-are|founder|artisan|makers|our-?craft|our-?process|our-?planet|sustainab|traceab|sourcing/i, 3], ["ingredients", /ingredient|materials?\b|size-?(guide|chart)|care-?(guide|instruction)|fabric-?care/i, 2], ["terms", /terms|legal/i, 1], ["proof", /certificat|lab-?(report|test)|test-?report/i, 1]];
const COMMON = ["/policies/refund-policy", "/policies/shipping-policy", "/policies/contact-information", "/pages/contact"]; // where most Indian shops keep them, tried when the page links to none
const MAX = 10;

export function shopLinks(html, url) {
  let base; try { base = new URL(url); } catch { return []; }
  const host = base.hostname.replace(/^www\./, ""), here = base.pathname.replace(/\/$/, ""), seen = new Set(), left = Object.fromEntries(KINDS.map((k) => [k[0], k[2]])), out = [];
  const lower = html.toLowerCase(); let i = 0, n = 0;
  while ((i = lower.indexOf("<a", i)) !== -1 && n++ < 4000) {
    const gt = html.indexOf(">", i); if (gt === -1) break; const tag = html.slice(i, Math.min(gt, i + 1500)), m = /\shref\s*=\s*["']([^"'\s]{1,300})["']/i.exec(tag), near = html.slice(gt + 1, gt + 400), words = near.slice(0, Math.max(0, near.search(/<\/a/i))).replace(/<[^>]{0,300}>/g, " "); i = gt;
    if (!m) continue; let u; try { u = new URL(m[1].replace(/&amp;/g, "&"), base); } catch { continue; }
    const path = u.pathname.replace(/\/$/, ""); if (!/^https?:$/.test(u.protocol) || u.hostname.replace(/^www\./, "") !== host || path === here || !path || /\/(products?|collections?|cart|account|search|blogs?|customer_authentication)(\/|$)/i.test(path) || seen.has(path)) continue;
    const k = KINDS.find((x) => x[1].test(path)) || KINDS.find((x) => x[1].test(words)); if (!k || !left[k[0]]) continue;
    seen.add(path); left[k[0]]--; out.push({ kind: k[0], url: u.origin + u.pathname });
  }
  if (!out.some((x) => x.kind === "returns" || x.kind === "contact")) for (const p of COMMON) if (!seen.has(p)) out.push({ kind: /refund/.test(p) ? "returns" : /shipping/.test(p) ? "delivery" : "contact", url: base.origin + p });
  const order = ["contact", "returns", "delivery", "faq", "about", "ingredients", "terms", "proof"]; return out.sort((a, b) => order.indexOf(a.kind) - order.indexOf(b.kind)).slice(0, MAX);
}

// Reads the pages with whatever fetcher the caller has. A page that doesn't open is simply left out.
export async function readShop(html, url, get, wait = 0) {
  const links = shopLinks(html, url), out = [];
  const one = async (l) => { try { const p = await get(l.url), t = p && (p.body?.length > 200 ? p.body : p.text); if (t && t.length > 40 && !/^\s*(404|page not found)/i.test(t)) out.push({ kind: l.kind, url: l.url, text: t.slice(0, 40000) }); } catch { /* left out */ } };
  if (wait) for (const l of links) { await one(l); await new Promise((r) => setTimeout(r, wait)); } else await Promise.all(links.map(one));
  return links.map((l) => out.find((o) => o.url === l.url)).filter(Boolean);
}

// The brand-wide answers found on those pages, as { key: [quote, address] }: small enough to keep with the price record.
export function shopFacts(pages) {
  const facts = {}; if (!pages?.length) return facts;
  for (const durable of [false, true]) { const r = goldStandard({ text: "", body: "", f: {}, label: { items: [], licences: [] }, pricing: {}, g: null, durable, shop: pages }); for (const c of r.checks) if (c.from && !facts[c.key]) facts[c.key] = [c.quote, c.from]; }
  return facts;
}

// A full list on the brand's ingredients page counts only beside this product's own name.
export function listFor(name, pages) {
  const w = String(name || "").toLowerCase().split(/[^a-z0-9]+/).filter((x) => x.length > 3 && !/^(with|gel|cream|from|pack)$/.test(x)).slice(0, 2); if (w.length < 1) return null;
  for (const p of pages || []) { if (p.kind !== "ingredients" && p.kind !== "faq") continue; const low = p.text.toLowerCase(); let i = 0; while ((i = low.indexOf(w[0], i)) !== -1) { if (w.every((x) => low.slice(i, i + 80).includes(x))) { const m = /((?:[A-Z][A-Za-z0-9()'’/%. -]{2,45},\s*){7,})/.exec(p.text.slice(i, i + 1600)); if (m) return [m[1].slice(0, 150).trim() + "…", p.url]; } i += w[0].length; } }
  return null;
}
