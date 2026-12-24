// Makers add their own things. Paste a link to a product and the page is read once to fill the form; or give the shop's address and pick from what it shows.
// Up to eight pictures each: from the maker's page, or from their phone. Nothing is public until a person at Zeroing has looked at it.
import { who } from "./accounts.js";
import { productCheck } from "./product.js";
import { pictures, MOST } from "./pictures.js";
import { safeUrl, tooMany, plainError } from "./guard.js";
import { tidy } from "./creators.js";

export const SHELVES = ["Skincare", "Hair and body", "Clothing", "Accessories", "Food", "Home", "Stationery", "Toys and kids", "Art and culture", "Experiences and services", "Pets", "Garden", "Music and sport", "Cleaning", "Wellness"];
const TABLES = ["CREATE TABLE IF NOT EXISTS listings (id TEXT PRIMARY KEY, account TEXT NOT NULL, brand TEXT, url TEXT, data TEXT NOT NULL, proven INTEGER NOT NULL DEFAULT 0, status TEXT NOT NULL DEFAULT 'draft', note TEXT, created TEXT NOT NULL, updated TEXT NOT NULL)", "CREATE INDEX IF NOT EXISTS listings_who ON listings(account)", "CREATE TABLE IF NOT EXISTS shots (id TEXT PRIMARY KEY, account TEXT NOT NULL, type TEXT NOT NULL, data BLOB NOT NULL, created TEXT NOT NULL)", "CREATE INDEX IF NOT EXISTS shots_who ON shots(account)"];
const ready = async (env) => { for (const q of TABLES) await env.DB.prepare(q).run(); };
const NEED = { error: "Sign in first.", need: "brand" }, now = () => new Date().toISOString();
const newId = () => [...crypto.getRandomValues(new Uint8Array(14))].map((x) => "abcdefghjkmnpqrstuvwxyz23456789"[x % 31]).join("");
const TEXT = { name: 120, who: 120, town: 80, of: 300, how: 300, size: 120, care: 200, back: 240 };
const seller = async (env, b) => { const a = await who(env, b.token); return !a ? NEED : a.kind !== "brand" ? { error: "This is for brands and makers. Add your brand to your account first.", need: "brand" } : { a }; };
const hostOf = (u) => { try { return new URL(u).hostname.replace(/^www\./, "").toLowerCase(); } catch { return ""; } };

// ---------- reading the maker's own page ----------
const pick = (r, ...keys) => { for (const k of keys) { const c = r.gold?.checks?.find((x) => x.key === k && x.met && x.quote); if (c) return String(c.quote).trim().replace(/^…\s*\S*\s/, "").replace(/\s+\S*…$/, "").trim().slice(0, 240); } return ""; };
function shelfOf(t) { const M = [["Pets", /\b(dog|cat|pet|puppy)s?\b/i], ["Toys and kids", /\b(toy|puzzle|kids?|baby|rattle|doll)s?\b/i], ["Hair and body", /shampoo|soap|hair|body|attar|perfume|deodorant/i], ["Skincare", /face|skin|serum|cream|gel\b|lip|sunscreen|kajal/i], ["Stationery", /notebook|journal|diary|pen\b|calendar|planner|card/i], ["Food", /tea|coffee|chocolate|masala|honey|ghee|pickle|snack|jam|millet|spice/i], ["Garden", /\b(seed|planter|plant|compost)s?\b/i], ["Accessories", /bag|wallet|shoe|jutti|sandal|sunglass|jewel|earring|necklace|ring\b|belt|scarf|stole/i], ["Clothing", /sari|saree|kurta|shirt|dress|trouser|skirt|dupatta|jacket|top\b/i], ["Home", /lamp|mug|bowl|plate|vase|cushion|rug|towel|sheet|basket|candle|mat\b|cloth/i]]; return (M.find((x) => x[1].test(t)) || [""])[0]; }
export async function read(env, b, req, get, parse) {
  const a = await who(env, b.token); if (await tooMany(env, req, "lread", a ? 200 : 15)) return a ? { error: "That's a lot for one day. Come back tomorrow." } : { error: "Sign in to read more pages today.", need: "brand" };
  const u = safeUrl(b.url); let page; try { page = await get(u); } catch (e) { const p = plainError(e); return { error: /doesn't let apps/.test(p.error) ? "Your shop doesn't let us read its pages. Fill the form by hand, or ask whoever runs your website to allow BootByZeroing." : p.error }; }
  const p = parse(page.html), r = productCheck(page.url, p), f = r.product; if (f.marketplace) return { error: "That's a marketplace page. Use the link from your own website." };
  if (!f.name || p.text.length < 80) return { error: "We couldn't find a product on that page. Paste the link of one product." };
  const pics = pictures(page.html, page.url, { first: f.image, name: f.name, products: p.products }), cur = f.currency && f.currency !== "INR";
  return { draft: { name: tidy(f.name.replace(/\s*[|–—]\s*[^|–—]{0,60}$/, "") || f.name, 120), brand: tidy(f.brand, 60), price: cur || !f.price ? null : Math.round(f.price), of: tidy(f.material, 300), cat: shelfOf(f.name) || "", url: page.url.split("#")[0].split("?")[0], pics },
    says: { who: pick(r, "maker"), town: pick(r, "town", "origin"), of: pick(r, "full_list", "amounts"), how: pick(r, "making"), size: pick(r, "quantity"), care: pick(r, "last", "how"), back: pick(r, "returns", "refund") }, ...(cur ? { note: "The page showed a price in another currency, so we left the price empty." } : {}) };
}
// The products a shop's own page links to: name, picture and address, nothing else. Reads one page, and the shop's "all" page when the first shows few.
export function productLinks(html, base) {
  const out = new Map(), host = hostOf(base); let i = -1, n = 0;
  while ((i = html.indexOf("<a", i + 1)) !== -1 && n++ < 6000) {
    const gt = html.indexOf(">", i); if (gt === -1) break; const m = /\shref\s*=\s*["']([^"'\s]{1,500})["']/i.exec(html.slice(i, Math.min(gt + 1, i + 1500))); if (!m) continue;
    let u; try { u = new URL(m[1].replace(/&amp;/g, "&"), base); } catch { continue; } if (hostOf(u.href) !== host || !/\/(products?|shop|item|p)\/[^/]{2,}/i.test(u.pathname) || /\.(jpe?g|png|webp|gif|pdf)$/i.test(u.pathname) || /\/(category|product-category|tag|page|cart|checkout)\//i.test(u.pathname)) continue;
    const slug = decodeURIComponentSafe(u.pathname.replace(/\/$/, "").split("/").pop()), k = slug.toLowerCase(), end = html.indexOf("</a", gt), body = html.slice(gt + 1, end === -1 ? gt : Math.min(end, gt + 6000));
    const words = body.replace(/<(script|style|svg)[\s\S]{0,5000}?<\/\1>/gi, " ").replace(/<[^>]{0,3000}>/g, " ").replace(/&amp;/g, "&").replace(/&[a-z#0-9]+;/gi, " ").replace(/\s+/g, " ").trim(), im = /<img[^>]{0,3000}>/i.exec(body)?.[0] || "", at = (x) => new RegExp(`\\s${x}\\s*=\\s*["']([^"']{1,800})["']`, "i").exec(im)?.[1] || "";
    let src = at("src"); if (!src || /^data:/.test(src)) src = at("data-src").replace("{width}", "400") || at("srcset").split(/[\s,]/)[0] || at("data-srcset").split(/[\s,]/)[0]; let img = ""; try { img = src ? new URL(src.replace(/&amp;/g, "&"), base).href.replace(/^http:/, "https:") : ""; } catch { /* no picture */ }
    const name = [words, at("alt")].find((x) => x.length > 2 && x.length < 110 && !/^(sale|sold out|quick (view|add|buy)|add to|view|shop now|buy now|choose|select)|₹|rs\.? ?\d/i.test(x)) || slug.replace(/[-_]+/g, " "), old = out.get(k) || { url: u.origin + u.pathname, name: "", img: "" };
    if (!old.name || old.guess) { old.name = tidy(name, 110); old.guess = name === slug.replace(/[-_]+/g, " "); } if (!old.img) old.img = img; out.set(k, old);
  }
  return [...out.values()].slice(0, 60).map(({ guess: _g, ...x }) => x);
}
const decodeURIComponentSafe = (s) => { try { return decodeURIComponent(s); } catch { return s; } };
export async function find(env, b, req, get) {
  const s = await seller(env, b); if (s.error) return s; if (await tooMany(env, req, "lfind", 40)) return { error: "That's a lot for one day. Come back tomorrow." };
  const u = safeUrl(b.url); let l = []; try { const p = await get(u); l = productLinks(p.html, p.url); if (l.length < 6) for (const more of ["/collections/all", "/shop/"]) { try { const q = await get(new URL(more, p.url).href), x = productLinks(q.html, q.url); if (x.length > l.length) { l = x; break; } } catch { /* that shop has no such page */ } } } catch (e) { return { error: plainError(e).error }; }
  await ready(env); const mine = new Set((await env.DB.prepare("SELECT url FROM listings WHERE account=?").bind(s.a.id).all()).results.map((r) => r.url));
  return l.length ? { things: l.map((x) => ({ ...x, have: mine.has(x.url) })) } : { error: "We couldn't see any products on that page. Try the page that shows all your products, or paste one product at a time." };
}

// ---------- pictures from the maker's phone ----------
const TYPES = [["image/jpeg", (d) => d[0] === 0xff && d[1] === 0xd8 && d[2] === 0xff], ["image/png", (d) => d[0] === 0x89 && d[1] === 0x50 && d[2] === 0x4e && d[3] === 0x47], ["image/webp", (d) => String.fromCharCode(...d.slice(0, 4)) === "RIFF" && String.fromCharCode(...d.slice(8, 12)) === "WEBP"]];
export async function photo(env, b, req, origin) {
  const s = await seller(env, b); if (s.error) return s; if (await tooMany(env, req, "lphoto", 240)) return { error: "That's a lot of pictures for one day. Come back tomorrow." };
  const raw = String(b.image || "").replace(/^data:image\/\w+;base64,/, ""); if (raw.length > 850_000) return { error: "That picture is too large. Try a smaller one." };
  let d; try { d = Uint8Array.from(atob(raw), (c) => c.charCodeAt(0)); } catch { return { error: "That doesn't look like a photo." }; } const type = d.length > 500 && TYPES.find((t) => t[1](d))?.[0]; if (!type) return { error: "That doesn't look like a photo." };
  await ready(env); const n = async (q, ...x) => (await env.DB.prepare(q).bind(...x).first()).n;
  if ((await n("SELECT COUNT(*) n FROM shots WHERE account=?", s.a.id)) >= 240) { await sweep(env, s.a.id); if ((await n("SELECT COUNT(*) n FROM shots WHERE account=?", s.a.id)) >= 240) return { error: "Your account is holding all the pictures it can. Remove a listing first." }; }
  if ((await n("SELECT COUNT(*) n FROM shots")) >= 2500) return { error: "We can't take more pictures right now. Use the pictures on your own website, by pasting its link." }; // the free database has a size; the link way has none
  const id = newId(); await env.DB.prepare("INSERT INTO shots (id, account, type, data, created) VALUES (?,?,?,?,?)").bind(id, s.a.id, type, d, now()).run(); return { id, url: `${origin}/api/shot/${id}` };
}
const sweep = async (env, account) => { // pictures no listing uses any more
  const used = new Set((await env.DB.prepare("SELECT data FROM listings WHERE account=?").bind(account).all()).results.flatMap((r) => JSON.parse(r.data).pics || []).map((u) => /\/api\/shot\/([a-z0-9]{14})$/.exec(u)?.[1]).filter(Boolean));
  for (const r of (await env.DB.prepare("SELECT id, created FROM shots WHERE account=?").bind(account).all()).results) if (!used.has(r.id) && r.created < new Date(Date.now() - 864e5).toISOString()) await env.DB.prepare("DELETE FROM shots WHERE id=? AND account=?").bind(r.id, account).run(); };
export async function shot(env, id) { if (!/^[a-z0-9]{14}$/.test(id)) return null; const r = await env.DB.prepare("SELECT type, data FROM shots WHERE id=?").bind(id).first().catch(() => null); return r ? { type: r.type, data: r.data instanceof Uint8Array ? r.data : new Uint8Array(r.data) } : null; }

// ---------- keeping and sending ----------
const face = (r) => ({ id: r.id, status: r.status, note: r.note || "", proven: !!r.proven, updated: r.updated.slice(0, 10), brand: r.brand || "", url: r.url || "", ...JSON.parse(r.data) });
export async function save(env, b, _req, proven) {
  const s = await seller(env, b); if (s.error) return s; const a = s.a, x = b.listing && typeof b.listing === "object" ? b.listing : {}, d = {}; await ready(env);
  for (const k in TEXT) d[k] = tidy(x[k], TEXT[k]); if (d.name.length < 2) return { error: "Say what it's called.", field: "name" };
  const n = Math.round(Number(x.price)); d.price = x.price === "" || x.price == null ? null : n > 0 && n <= 1e7 ? n : NaN; if (Number.isNaN(d.price)) return { error: "Write the price in rupees, in numbers.", field: "price" };
  d.cat = SHELVES.includes(x.cat) ? x.cat : ""; let url = ""; if (String(x.url || "").trim()) { try { url = safeUrl(x.url).split("?")[0]; } catch (e) { return { error: e.message, field: "link" }; } }
  d.pics = []; for (const p of (Array.isArray(x.pics) ? x.pics : []).slice(0, 24)) { if (d.pics.length >= MOST) break; const m = /\/api\/shot\/([a-z0-9]{14})$/.exec(String(p)); if (m) { if (!(await env.DB.prepare("SELECT 1 ok FROM shots WHERE id=? AND account=?").bind(m[1], a.id).first())) continue; } else { try { if (new URL(p).protocol !== "https:" || String(p).length > 600) continue; safeUrl(p); } catch { continue; } } if (!d.pics.includes(p)) d.pics.push(String(p)); }
  if (b.send === true) for (const [k, ok, why] of [["pic", d.pics.length, "Add at least one picture."], ["price", d.price, "Write the price in rupees, in numbers."], ["cat", d.cat, "Choose where it belongs."], ["who", d.who, "Say who made it."], ["town", d.town, "Say which town it was made in."], ["of", d.of, "Say what it's made of."], ["back", d.back, "Say what you do if it arrives faulty."], ["link", url, "Add a link where people can buy it. Your Instagram page is fine."]]) if (!ok) return { error: why, field: k };
  const id = String(b.id || ""), old = id && await env.DB.prepare("SELECT id, status, url, data FROM listings WHERE id=? AND account=?").bind(id, a.id).first(), brand = tidy(x.brand || a.name, 60), t = now(), mine = !!url && hostOf(url) === a.site && await proven(a.site);
  // someone's own things: a changed listing is looked at again before it shows, so what people see is what was checked
  const same = old && old.url === url && old.data === JSON.stringify(d), status = b.send === true ? (same && old.status === "live" ? "live" : "sent") : old?.status === "live" && same ? "live" : "draft";
  if (old) await env.DB.prepare("UPDATE listings SET brand=?, url=?, data=?, proven=?, status=?, note=NULL, updated=? WHERE id=? AND account=?").bind(brand, url, JSON.stringify(d), mine ? 1 : 0, status, t, id, a.id).run();
  else { if ((await env.DB.prepare("SELECT COUNT(*) n FROM listings WHERE account=?").bind(a.id).first()).n >= 200) return { error: "You have 200 listings. Remove one first." };
    const twin = url && await env.DB.prepare("SELECT id FROM listings WHERE account=? AND url=?").bind(a.id, url).first(); if (twin) return { error: "You already have this one in your list. Open it there to change it.", id: twin.id };
    const nid = newId(); await env.DB.prepare("INSERT INTO listings (id, account, brand, url, data, proven, status, created, updated) VALUES (?,?,?,?,?,?,?,?,?)").bind(nid, a.id, brand, url, JSON.stringify(d), mine ? 1 : 0, status, t, t).run(); return { id: nid, status, proven: mine }; }
  return { id, status, proven: mine };
}
export async function mine(env, b, _req, proven) { const s = await seller(env, b); if (s.error) return s; await ready(env); if (s.a.site && proven && await proven(s.a.site)) for (const r of (await env.DB.prepare("SELECT id, url FROM listings WHERE account=? AND proven=0").bind(s.a.id).all()).results) if (hostOf(r.url) === s.a.site) await env.DB.prepare("UPDATE listings SET proven=1 WHERE id=?").bind(r.id).run();
  return { site: s.a.site, staff: !!s.a.staff, listings: (await env.DB.prepare("SELECT * FROM listings WHERE account=? ORDER BY updated DESC LIMIT 200").bind(s.a.id).all()).results.map(face) }; }
export async function remove(env, b) { const s = await seller(env, b); if (s.error) return s; await ready(env); await env.DB.prepare("DELETE FROM listings WHERE id=? AND account=?").bind(String(b.id || ""), s.a.id).run(); await sweep(env, s.a.id); return { removed: true }; }
// What the app shows: only what a person at Zeroing has said yes to
export async function live(env) { const l = (await env.DB.prepare("SELECT * FROM listings WHERE status='live' ORDER BY updated DESC LIMIT 500").all().catch(() => ({ results: [] }))).results; return { listings: l.map(face).map(({ status: _s, note: _n, proven: _p, ...x }) => x) }; }
export async function review(env, b) {
  const a = await who(env, b.token); if (!a?.staff) return { error: "Not found" }; await ready(env);
  if (b.id && ["live", "back"].includes(b.status)) await env.DB.prepare("UPDATE listings SET status=?, note=?, updated=? WHERE id=? AND status IN ('sent','live')").bind(b.status, tidy(b.note, 300), now(), String(b.id)).run();
  return { waiting: (await env.DB.prepare("SELECT l.*, a.name maker, a.site site FROM listings l JOIN accounts a ON a.id = l.account WHERE l.status='sent' ORDER BY l.updated LIMIT 60").all()).results.map((r) => ({ ...face(r), maker: r.maker, site: r.site })) };
}
export const forget = async (env, account) => { for (const t of ["listings", "shots"]) try { await env.DB.prepare(`DELETE FROM ${t} WHERE account=?`).bind(account).run(); } catch (e) { if (!/no such table/i.test(String(e?.message))) throw e; } };
