// The pictures a product page shows of the product itself: up to eight, in the shop's own order.
// Read from the page anyone can open. Never the shop's logo, payment signs, or pictures of other things it sells.
export const MOST = 8;
const NOT = /logo|favicon|icon|badge|payment|visa|mastercard|paypal|placeholder|no-?image|sprite|banner|loader|spinner|trust|size-?chart|\.(svg|gif)(\?|$)|\/(null|undefined)?(\?|$)/i;
const nice = (raw, base) => {
  const s = String(raw || "").replace(/\\u0026/g, "&").replace(/\\\//g, "/").replace(/&amp;/g, "&").trim(); if (!s || s.length > 600 || /[{}<>\s"']/.test(s) || /^data:/i.test(s)) return "";
  try { const u = new URL(s, base); if (!/^https?:$/.test(u.protocol) || !u.hostname.includes(".")) return ""; u.protocol = "https:"; return NOT.test(u.pathname) ? "" : u.href; } catch { return ""; }
};
// one picture is offered in many sizes: the same file is the same picture. The full-size address is kept.
const SIZE = /[_-](?:\d{2,4}x\d{0,4}|pico|icon|thumb|small|compact|medium|large|grande|master)(?:_crop_[a-z]+)?(?:@\dx)?(?=\.[a-z]{3,4}$)/i;
const file = (u) => { const p = new URL(u).pathname; return p.split("/").pop().replace(SIZE, "").toLowerCase(); };
const full = (u) => { const x = new URL(u); if (/\/cdn\/shop\/|cdn\.shopify\.com/.test(u)) { x.pathname = x.pathname.replace(SIZE, ""); for (const k of ["width", "height", "crop"]) x.searchParams.delete(k); } else if (/\/wp-content\/uploads\//.test(u)) x.pathname = x.pathname.replace(/-\d{2,4}x\d{2,4}(?=\.[a-z]{3,4}$)/i, ""); return x.href; };
const attr = (tag, k) => { const m = new RegExp(`\\s${k}\\s*=\\s*(?:"([^"]{0,900})"|'([^']{0,900})')`, "i").exec(tag); return m ? m[1] ?? m[2] ?? "" : ""; };
const wordsOf = (s) => String(s || "").toLowerCase().replace(/&[a-z#0-9]+;/g, " ").split(/[^\p{L}\p{N}]+/u).filter((w) => w.length > 2);

// the list between [ and its own ], found by counting, within a sensible length
function listAt(html, i) { let deep = 0, str = false; const end = Math.min(html.length, i + 60000); for (let k = i; k < end; k++) { const c = html[k]; if (str) { if (c === "\\") k++; else if (c === '"') str = false; } else if (c === '"') str = true; else if (c === "[") deep++; else if (c === "]" && --deep === 0) return html.slice(i, k + 1); } return ""; }

export function pictures(html, url, { first = "", name = "", products = [] } = {}) {
  html = String(html || "").slice(0, 4_000_000); const lead = nice(first, url), key = lead && file(lead), routes = [];
  // 1. the shop's own list for this product, written into the page for its picture viewer
  for (const word of ['"images":[', '"media":[']) { let i = -1, n = 0; while ((i = html.indexOf(word, i + 1)) !== -1 && n++ < 60) { const raw = listAt(html, i + word.length - 1); if (!raw) continue; let l; try { l = JSON.parse(raw); } catch { continue; }
    const got = l.map((x) => nice(typeof x === "string" ? x : x && (!x.media_type || x.media_type === "image") ? x.src || x.preview_image?.src || x.url : "", url)).filter(Boolean); if (got.length > 1 && (!key || got.some((g) => file(g) === key))) { routes.push(got); break; } } }
  // 2. the product data the page gives to search engines
  const ld = products[0] || {}, of = (v) => [].concat(v || []).map((x) => nice(typeof x === "string" ? x : x?.url || x?.contentUrl, url)).filter(Boolean); routes.push([...of(ld.image), ...[].concat(ld.hasVariant || []).slice(0, 12).flatMap((v) => of(v.image))]);
  // 3. pictures described with the product's own name, or placed in its gallery
  const want = [...new Set(wordsOf(name))], seen = []; let i = -1, n = 0;
  while ((i = html.indexOf("<img", i + 1)) !== -1 && n++ < 900) { const gt = html.indexOf(">", i); if (gt === -1) break; const tag = html.slice(i, Math.min(gt + 1, i + 6000)), alt = wordsOf(attr(tag, "alt")), same = want.length && alt.length && want.filter((w) => alt.includes(w)).length >= Math.ceil(want.length * .7);
    const big = attr(tag, "data-large_image") || attr(tag, "data-photoswipe-src") || attr(tag, "data-zoom-image") || attr(tag, "data-zoom"); if (!same && !attr(tag, "data-large_image")) continue;
    const set = (attr(tag, "srcset") || attr(tag, "data-srcset")).split(/,\s+/).map((x) => x.trim().split(/\s+/)).filter((x) => x[0]).sort((a, b) => (parseInt(b[1]) || 0) - (parseInt(a[1]) || 0))[0]?.[0];
    const u = nice(big, url) || nice(set, url) || nice(attr(tag, "src"), url) || nice(attr(tag, "data-src").replace("{width}", "1000"), url); if (u) seen.push(u); }
  routes.push(seen);
  const out = new Map(); if (lead) out.set(key, full(lead));
  const best = routes[0]?.length > 1 && routes.length > 2 ? [routes[0]] : routes; for (const r of best) for (const u of r) { const k = file(u); if (!out.has(k)) out.set(k, full(u)); if (out.size >= MOST) break; }
  return [...out.values()].slice(0, MOST);
}

// The score buyers gave on the maker's own page, as that page states it: [out of 5, how many]. Read from the page's product data first, then from the first review badge. Under five reviews is not a score.
export function voices(prod, html = "") {
  const ok = (a, n, best = 5) => { const s = Math.round((Number(a) / (Number(best) || 5)) * 50) / 10, k = Math.round(Number(String(n ?? "").replace(/,/g, ""))); return s >= 1 && s <= 5 && k >= 5 && k < 5e6 ? [s, k] : null; };
  for (const p of [prod, ...[].concat(prod?.hasVariant || [])]) { const g = [].concat(p?.aggregateRating || [])[0]; const r = g && ok(g.ratingValue, g.reviewCount ?? g.ratingCount, g.bestRating); if (r) return r; }
  const tag = html.match(/<[^>]+class=["'][^"']*\b(?:jdgm-prev-badge|loox-rating|stamped-product-reviews-badge)\b[^>]*>/i)?.[0] || "", at = (k) => tag.match(new RegExp(`${k}=["']([\\d.,]+)["']`, "i"))?.[1];
  return ok(at("data-average-rating") || at("data-rating"), at("data-number-of-reviews") || at("data-raters") || at("data-count"));
}
