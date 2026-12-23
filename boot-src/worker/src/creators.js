// The creator desk. Creators add themselves; brands with a proven website post briefs that say what they pay.
// A creator is listed only after a message sent from that Instagram or YouTube account shows it is really theirs.
// Email and phone never leave the accounts table: brands and creators meet through the public handle.
import { who } from "./accounts.js";
import { moderate } from "./reviews.js";

export const CATS = ["Skincare", "Hair and body", "Clothing", "Food", "Home", "Craft and culture", "Travel", "Parenting", "Fitness", "Other"];
export const LANGS = ["Hindi", "English", "Bengali", "Marathi", "Telugu", "Tamil", "Gujarati", "Urdu", "Kannada", "Odia", "Malayalam", "Punjabi", "Assamese"];
export const BANDS = ["Under 1,000", "1,000 to 10,000", "10,000 to 50,000", "50,000 to 2 lakh", "Over 2 lakh"];
export const PAYS = ["paid", "product", "both"];

export const today = () => new Date().toISOString().slice(0, 10);
export const tidy = (s, n) => String(s || "").replace(/[<>\u0000-\u001f]/g, " ").replace(/\s+/g, " ").trim().slice(0, n);
export const pick = (v, list, max) => [].concat(v || []).filter((x) => list.includes(x)).slice(0, max);
// moderation for optional text: empty and short are fine, threats and slurs are not; numbers and links are taken out
export const say = (raw, n) => { const x = tidy(raw, n); if (!x) return { text: "" }; const m = moderate(x); return { text: m.text, status: m.status === "held" && !m.flags.includes("too_short") ? "held" : "shown" }; };
export const SIGN = { error: "Sign in first.", need: "account" };
export function handleOf(raw) {
  const s = String(raw || "").trim(), m = s.match(/(?:instagram\.com|youtube\.com)\/(?:@)?([A-Za-z0-9._-]{2,40})/i), h = (m ? m[1] : s.replace(/^@/, "")).replace(/\/$/, "");
  return /^[A-Za-z0-9._-]{2,40}$/.test(h) && !/^(p|reel|reels|stories|explore|watch|channel|shorts)$/i.test(h) ? h.toLowerCase() : "";
}
const card = (c) => ({ handle: c.handle, platform: c.platform, cats: JSON.parse(c.cats || "[]"), city: c.city || "", langs: JSON.parse(c.langs || "[]"), band: c.band || "", takes: c.takes || "", rate: c.rate || null, about: c.about || "" });
const brief = (b) => ({ id: b.id, brand: b.brand, site: b.site, title: b.title, need: b.need, cat: b.cat || "", city: b.city || "", lang: b.lang || "", pay: b.pay, amount: b.amount || null, until: b.until });

export async function join(env, b) {
  const a = await who(env, b.token); if (!a) return SIGN;
  const handle = handleOf(b.handle), platform = b.platform === "youtube" ? "youtube" : "instagram", cats = pick(b.cats, CATS, 4), langs = pick(b.langs, LANGS, 5);
  if (!handle) return { error: "Give your handle, e.g. @yourname" };
  if (!cats.length || !langs.length || !BANDS.includes(b.band) || !PAYS.includes(b.takes)) return { error: "Choose what you make, your languages, your followers and how you work." };
  if (b.agree !== true) return { error: "Tick the box to agree that brands can see this." };
  const about = say(b.about, 300); if (about.status === "held") return { error: "Leave out phone numbers, addresses and strong language. Brands will find you by your handle." };
  const old = await env.DB.prepare("SELECT code, handle, platform, status FROM creators WHERE account=?").bind(a.id).first();
  const same = old && old.handle === handle && old.platform === platform;
  const code = old?.code || "BOOT-" + [...crypto.getRandomValues(new Uint8Array(6))].map((x) => "ABCDEFGHJKMNPQRSTUVWXYZ23456789"[x % 31]).join("");
  const rate = Math.max(0, Math.min(1e7, Math.round(Number(b.rate) || 0))) || null;
  await env.DB.prepare("INSERT INTO creators (account, handle, platform, cats, city, langs, band, takes, rate, about, code, status, created) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?) ON CONFLICT(account) DO UPDATE SET handle=excluded.handle, platform=excluded.platform, cats=excluded.cats, city=excluded.city, langs=excluded.langs, band=excluded.band, takes=excluded.takes, rate=excluded.rate, about=excluded.about, status=excluded.status")
    .bind(a.id, handle, platform, JSON.stringify(cats), tidy(b.city, 40), JSON.stringify(langs), b.band, b.takes, rate, about.text || "", code, same ? old.status : "pending", new Date().toISOString()).run();
  return { saved: true, code, status: same ? old.status : "pending" };
}
export async function mine(env, b) {
  const a = await who(env, b.token); if (!a) return SIGN;
  const c = await env.DB.prepare("SELECT * FROM creators WHERE account=?").bind(a.id).first();
  const bs = (await env.DB.prepare("SELECT * FROM briefs WHERE account=? ORDER BY id DESC LIMIT 20").bind(a.id).all()).results, out = [];
  for (const x of bs) out.push({ ...brief(x), status: x.until < today() ? "ended" : x.status, interested: (await env.DB.prepare("SELECT c.*, i.note FROM interest i JOIN creators c ON c.account = i.creator WHERE i.brief=? AND c.status='live' ORDER BY i.created LIMIT 100").bind(x.id).all()).results.map((r) => ({ ...card(r), note: r.note || "" })) });
  return { creator: c ? { ...card(c), code: c.code, status: c.status } : null, briefs: out, sent: (await env.DB.prepare("SELECT brief FROM interest WHERE creator=?").bind(a.id).all()).results.map((r) => r.brief) };
}
export async function leave(env, b) {
  const a = await who(env, b.token); if (!a) return SIGN;
  for (const q of ["DELETE FROM interest WHERE creator=?", "DELETE FROM creators WHERE account=?"]) await env.DB.prepare(q).bind(a.id).run();
  return { removed: true };
}
export async function list(env, b) {
  const a = await who(env, b.token); if (!a) return SIGN; if (a.kind !== "brand") return { error: "The creator list is for brands.", need: "brand" };
  const rows = (await env.DB.prepare("SELECT * FROM creators WHERE status='live' ORDER BY created DESC LIMIT 400").all()).results.map(card);
  return { creators: rows.filter((c) => (!b.cat || c.cats.includes(b.cat)) && (!b.lang || c.langs.includes(b.lang)) && (!b.city || c.city.toLowerCase().includes(String(b.city).toLowerCase()))) };
}
// proven: the brand's website carries its Boot code (checked by the caller), so nobody can post in another brand's name
export async function briefAdd(env, b, proven) {
  const a = await who(env, b.token); if (!a) return SIGN; if (a.kind !== "brand") return { error: "Briefs are for brands.", need: "brand" };
  if (!(await proven(a.site))) return { error: "First prove the website is yours. It takes one line on your homepage.", need: "verify", host: a.site };
  const t = say(b.title, 90), n = say(b.need, 900), pay = PAYS.includes(b.pay) ? b.pay : "", amount = Math.round(Number(b.amount) || 0), until = String(b.until || "");
  if (t.text.length < 8 || n.text.length < 40) return { error: "Say what you need in a title and at least a couple of sentences." };
  if (t.status === "held" || n.status === "held") return { error: "Leave out phone numbers, addresses and strong language. Creators can reach you through your website." };
  if (!pay || (pay !== "product" && !(amount >= 100 && amount <= 1e7))) return { error: "Say what you pay, in rupees. If it's only product, choose that, so creators know before they write." };
  const max = new Date(Date.now() + 60 * 864e5).toISOString().slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(until) || until < today() || until > max) return { error: "Choose a last date within the next 60 days." };
  if ((await env.DB.prepare("SELECT COUNT(*) n FROM briefs WHERE account=? AND status='open' AND until >= ?").bind(a.id, today()).first()).n >= 5) return { error: "You have 5 open briefs. Close one first." };
  await env.DB.prepare("INSERT INTO briefs (account, brand, site, title, need, cat, city, lang, pay, amount, until, created) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)").bind(a.id, a.name, a.site, t.text, n.text, pick(b.cat, CATS, 1)[0] || "", tidy(b.city, 40), pick(b.lang, LANGS, 1)[0] || "", pay, pay === "product" ? null : amount, until, new Date().toISOString()).run();
  return { saved: true };
}
export async function briefClose(env, b) {
  const a = await who(env, b.token); if (!a) return SIGN;
  await env.DB.prepare("UPDATE briefs SET status='closed' WHERE id=? AND account=?").bind(Number(b.id) || 0, a.id).run(); return { closed: true };
}
export const briefs = async (env) => ({ briefs: (await env.DB.prepare("SELECT * FROM briefs WHERE status='open' AND until >= ? ORDER BY id DESC LIMIT 100").bind(today()).all()).results.map(brief) });
export async function interested(env, b) {
  const a = await who(env, b.token); if (!a) return SIGN;
  const c = await env.DB.prepare("SELECT status FROM creators WHERE account=?").bind(a.id).first();
  if (!c) return { error: "Add yourself as a creator first.", need: "creator" };
  if (c.status !== "live") return { error: "We're still checking that your account is yours. You can answer briefs after that.", need: "check" };
  const br = await env.DB.prepare("SELECT id FROM briefs WHERE id=? AND status='open' AND until >= ?").bind(Number(b.id) || 0, today()).first(); if (!br) return { error: "That brief has closed." };
  const n = say(b.note, 300); if (n.status === "held") return { error: "Leave out phone numbers and strong language. The brand will write to your handle." };
  await env.DB.prepare("INSERT INTO interest (brief, creator, note, created) VALUES (?,?,?,?) ON CONFLICT(brief, creator) DO UPDATE SET note=excluded.note").bind(br.id, a.id, n.text || "", new Date().toISOString()).run();
  return { sent: true };
}
// Zeroing's own check: only an account marked staff in the database
export async function review(env, b) {
  const a = await who(env, b.token); if (!a?.staff) return { error: "Not found" };
  if (b.handle && ["live", "refused"].includes(b.status)) await env.DB.prepare("UPDATE creators SET status=? WHERE handle=? AND platform=? AND code=?").bind(b.status, String(b.handle), b.platform === "youtube" ? "youtube" : "instagram", String(b.code || "")).run();
  return { pending: (await env.DB.prepare("SELECT * FROM creators WHERE status='pending' ORDER BY created LIMIT 100").all()).results.map((c) => ({ ...card(c), code: c.code })) };
}
