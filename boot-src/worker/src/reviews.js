// Reviews, ratings, complaints and the first-visit form.
// House rules: hard criticism stays up; abuse is starred out; threats, slurs and other people's personal details are held back.
// Nothing here identifies a person: no accounts, no raw IP. A daily salted hash only limits how many posts one connection can make.
import { ipOf, tooMany } from "./guard.js"; import { seal } from "./accounts.js";

// The strict scoring system: six things per category, 1 to 5 each, weights summing to 1.
// Each category is judged on what matters to the people who buy it.
const C = (k, label, w, hint) => [k, label, w, hint];
export const CRITERIA_BY_CAT = {
  Skincare: [C("results", "Did what it said", 0.25, "after the time you used it"), C("gentle", "Gentle on skin", 0.2, "no burning, rash or breakouts"),
    C("matches_page", "Matches the page", 0.15, "ingredients, size, claims"), C("feel", "Texture and feel", 0.1, "absorbs, smell, stickiness"),
    C("label_info", "Full label", 0.15, "all ingredients, dates, maker"), C("value", "Worth the money", 0.15, "per ml, against what you got")],
  "Hair and body": [C("results", "Did what it said", 0.25, "after the time you used it"), C("gentle", "Gentle", 0.2, "no itching, dryness or rash"),
    C("matches_page", "Matches the page", 0.15, ""), C("feel", "Feel and smell", 0.1, ""), C("label_info", "Full label", 0.15, ""), C("value", "Worth the money", 0.15, "")],
  Clothing: [C("matches_page", "Looks like the photos", 0.2, "colour, print, fabric"), C("fit", "Size is true", 0.2, "against your usual size"),
    C("fabric", "Fabric quality", 0.2, "feel, weight, breathability"), C("wash", "After washing", 0.2, "colour, shrinking, pilling"),
    C("making", "Stitching and finish", 0.1, "seams, buttons, hems"), C("value", "Worth the money", 0.1, "")],
  Accessories: [C("matches_page", "Looks like the photos", 0.2, ""), C("build", "Build quality", 0.25, "materials, joins, hardware"),
    C("comfort", "Comfort in use", 0.15, ""), C("durability", "Holds up over time", 0.2, ""), C("service", "Delivery, returns, replies", 0.1, ""), C("value", "Worth the money", 0.1, "")],
  Food: [C("taste", "Taste", 0.25, ""), C("freshness", "Fresh, well within date", 0.2, "date, seal, packaging"), C("ingredients", "Ingredients as stated", 0.2, "no hidden sugar or fillers"),
    C("matches_page", "Matches the page", 0.1, "weight, claims"), C("value", "Worth the money", 0.15, "per 100 g"), C("service", "Delivery and replies", 0.1, "")],
  Home: [C("matches_page", "Looks like the photos", 0.2, "size, colour, finish"), C("build", "Build quality", 0.25, ""), C("finish", "Finish and detail", 0.15, ""),
    C("durability", "Holds up in daily use", 0.2, ""), C("service", "Delivery, packing, replies", 0.1, "arrived safe?"), C("value", "Worth the money", 0.1, "")],
  Stationery: [C("matches_page", "Matches the page", 0.2, ""), C("paper", "Paper and build", 0.3, "bleed, binding, cover"), C("finish", "Finish", 0.15, ""),
    C("durability", "Holds up", 0.15, ""), C("service", "Delivery and replies", 0.1, ""), C("value", "Worth the money", 0.1, "")],
  "Toys and kids": [C("safe", "Safe for the age it says", 0.25, "edges, small parts, paint"), C("build", "Build quality", 0.2, "joins, wood, stitching"),
    C("play", "A child goes back to it", 0.2, "after the first week"), C("matches_page", "Looks like the photos", 0.15, "size, colour"), C("service", "Delivery, packing, replies", 0.1, ""), C("value", "Worth the money", 0.1, "")],
  "Art and culture": [C("matches_page", "Looks like the photos", 0.25, "size, colour, detail"), C("work", "Quality of the work", 0.25, "line, finish, material"),
    C("maker", "Artist or maker named", 0.2, "with the piece, or on the page"), C("service", "Packing, delivery, replies", 0.2, "arrived safe?"), C("value", "Worth the money", 0.1, "")],
  "Experiences and services": [C("matches_page", "As promised", 0.25, "plan, stay, food, timing"), C("guide", "The person leading it", 0.25, "knowledge, care, patience"),
    C("safety", "Felt safe", 0.2, "travel, women, children, health"), C("local", "Good for the people who live there", 0.1, "who earned from it"), C("service", "Booking, changes, refunds", 0.1, ""), C("value", "Worth the money", 0.1, "")],
  Pets: [C("safe", "Safe and right for the animal", 0.3, "ingredients, edges, fit"), C("liked", "The animal took to it", 0.2, ""), C("durability", "Holds up", 0.2, "chewing, washing"), C("matches_page", "Matches the page", 0.2, ""), C("value", "Worth the money", 0.1, "")],
  Garden: [C("grew", "It grew", 0.35, "how many came up, how it settled"), C("matches_page", "Matches the page", 0.25, "plant, size, variety"), C("service", "Packing and delivery", 0.2, "arrived alive and dry"), C("clear", "Clear instructions", 0.1, ""), C("value", "Worth the money", 0.1, "")],
  "Music and sport": [C("works", "Plays as it should", 0.3, "sound, grip, balance"), C("build", "Build quality", 0.25, ""), C("durability", "Holds up", 0.2, ""), C("matches_page", "Matches the page", 0.15, ""), C("value", "Worth the money", 0.1, "")],
  Cleaning: [C("works", "Gets things clean", 0.35, ""), C("gentle", "Easy on hands and surfaces", 0.2, ""), C("label_info", "Clear about what is in it", 0.2, ""), C("matches_page", "Matches the page", 0.15, ""), C("value", "Worth the money", 0.1, "")],
  Wellness: [C("comfort", "Comfortable", 0.25, ""), C("works", "Does its job", 0.25, "no leaks, stays in place"), C("wash", "Washing and drying", 0.2, "stains, smell, shape"),
    C("durability", "Holds up over time", 0.1, ""), C("label_info", "Clear about materials", 0.1, ""), C("value", "Worth the money", 0.1, "")],
  Other: [C("matches_page", "Matches what the page said", 0.25, ""), C("quality", "Quality and how long it lasts", 0.2, ""), C("value", "Worth the money", 0.2, ""),
    C("label_info", "Label and information complete", 0.15, ""), C("service", "Delivery, returns and replies", 0.1, ""), C("maker", "Open about who made it", 0.1, "")],
};
// Who is reviewing and for how long, like a doctor's note: it lets others find people like them.
export const CONTEXT_BY_CAT = {
  Skincare: [["used_for", "Used it for", ["1 week", "1 month", "3 months", "6 months+"]], ["type", "Your skin", ["Oily", "Dry", "Combination", "Sensitive", "Normal"]]],
  "Hair and body": [["used_for", "Used it for", ["1 week", "1 month", "3 months", "6 months+"]], ["type", "Your hair or skin", ["Oily", "Dry", "Curly", "Sensitive", "Normal"]]],
  Clothing: [["used_for", "Worn and washed", ["Not yet", "1–5 washes", "6–20 washes", "20+ washes"]], ["type", "The size", ["Runs small", "True to size", "Runs large"]]],
  Accessories: [["used_for", "Used it for", ["1 week", "1 month", "6 months", "1 year+"]]],
  Food: [["used_for", "Bought it", ["Once", "2–3 times", "Regularly"]]],
  Home: [["used_for", "Used it for", ["1 week", "1 month", "6 months", "1 year+"]]],
  Stationery: [["used_for", "Used it for", ["A few days", "1 month", "Finished it"]]],
  "Toys and kids": [["used_for", "Played with for", ["A few days", "1 month", "6 months+"]], ["type", "Child's age", ["Under 1", "1 to 3", "3 to 6", "6 to 12"]]],
  "Art and culture": [["used_for", "Had it for", ["A few days", "1 month", "1 year+"]]],
  "Experiences and services": [["used_for", "You went", ["Alone", "As a couple", "With family", "In a group"]]],
  Wellness: [["used_for", "Used it for", ["1 cycle", "3 cycles", "6 cycles", "1 year+"]]],
  Other: [["used_for", "Used it for", ["1 week", "1 month", "6 months+"]]],
};
export const CATS = Object.keys(CRITERIA_BY_CAT);
const catOf = (c) => (CATS.includes(c) ? c : "Other");
export const CRITERIA = CRITERIA_BY_CAT.Other;
export const KINDS = ["review", "complaint", "tip"];
export const COMPLAINTS = ["not_delivered", "wrong_item", "damaged", "refund", "misleading_claim", "quality", "overcharged", "other"];
const ROLES = ["shopper", "brand", "creator"];

// Words starred out, not deleted, so the point of a rude but real complaint survives.
const ABUSE = ["fuck", "fucking", "shit", "bitch", "bastard", "asshole", "dick", "cunt", "motherfucker", "idiot", "moron", "stupid",
  "chutiya", "chutiye", "madarchod", "behenchod", "bhenchod", "bhosdi", "bhosdike", "gandu", "harami", "kutta", "kutti", "kamina", "randi", "saala", "saali", "lodu", "lavde", "lund"];
// Held back entirely: threats and slurs that target people or groups.
const HOLD = [/\b(kill|murder|rape)\s+(you|him|her|them|the owner|the founder)\b|\bburn\s+(him|her|the owner|the founder)\b/i, // "it will burn you" is a warning about a cream
  /\b(maar\s*dunga|jaan\s*se)\b/i,
  /\b(chamar(?!\s*(studio|\.com|\.in))|bhangi|katua|mulla|nigger|faggot|tranny)\b/i];
const PHONE = /(?:\+?91[\s-]?)?[6-9]\d{4}[\s-]?\d{5}\b/g;
const EMAIL = /[\w.+-]+@[\w-]+\.[\w.]+/g;
const LINK = /https?:\/\/\S+|www\.\S+/gi;

export function moderate(text, cat = "") {
  let t = String(text || "").replace(/\s+/g, " ").trim().slice(0, 1500);
  const flags = [];
  if (HOLD.some((re) => re.test(t))) return { status: "held", text: t, flags: ["threat_or_slur"] };
  if (t.search(PHONE) >= 0 || t.search(EMAIL) >= 0) { flags.push("personal_details_removed"); t = t.replace(PHONE, "[number removed]").replace(EMAIL, "[email removed]"); }
  if (t.search(LINK) >= 0) { flags.push("link_removed"); t = t.replace(LINK, "[link removed]"); }
  const re = new RegExp("\\b(" + (cat === "Pets" ? ABUSE.filter((w) => !/^kutt|^bitch$/.test(w)) : ABUSE).join("|") + ")\\b", "gi"); // on the pets shelf a kutta is a dog
  if (re.test(t)) { flags.push("language_starred"); t = t.replace(re, (w) => w[0] + "*".repeat(w.length - 1)); }
  const letters = t.replace(/[^a-z]/gi, "");
  if (letters.length > 20 && letters.replace(/[^A-Z]/g, "").length / letters.length > 0.7) { t = t.toLowerCase(); flags.push("shouting_lowered"); }
  if (t.length < 12) return { status: "held", text: t, flags: [...flags, "too_short"] };
  return { status: "shown", text: t, flags };
}

// One score per product, out of 5, honest about how little is known: shrunk towards 2.5 until enough people have rated it,
// and pulled down by open complaints. Below 3 ratings it is shown as "not enough reviews yet".
export function trustScore(rows, cat = "Other") {
  const CR = CRITERIA_BY_CAT[catOf(cat)];
  const rated = rows.filter((r) => r.kind === "review" && r.scores);
  const complaints = rows.filter((r) => r.kind === "complaint").length;
  const sc = (r) => (typeof r.scores === "string" ? JSON.parse(r.scores) : r.scores) || {};
  const cx = (r) => (typeof r.ctx === "string" ? JSON.parse(r.ctx || "{}") : r.ctx) || {};
  const avg = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : null);
  const one = (r) => { const s = sc(r); const v = CR.map(([k, , w]) => (s[k] >= 1 && s[k] <= 5 ? [s[k], w] : null)).filter(Boolean); const tw = v.reduce((a, [, w]) => a + w, 0); return tw ? v.reduce((a, [x, w]) => a + x * w, 0) / tw : null; };
  const criteria = CR.map(([k, label, w, hint]) => { const vals = rated.map((r) => sc(r)[k]).filter((x) => x >= 1 && x <= 5); return { key: k, label, weight: w, hint, avg: vals.length ? Math.round(avg(vals) * 10) / 10 : null, n: vals.length }; });
  const n = rated.length, PRIOR = 5;
  const raw = criteria.reduce((s, c) => s + (c.avg ?? 2.5) * c.weight, 0);
  let score = (raw * n + 2.5 * PRIOR) / (n + PRIOR) - Math.min(1.5, complaints * 0.25);
  score = Math.max(1, Math.round(score * 10) / 10);
  const again = rated.map((r) => cx(r).again).filter((v) => v === "yes" || v === "no");
  // "People like you": a group shows only with 3 or more ratings, so no one is singled out and no group is judged on one voice.
  const groups = (key) => { const m = {}; for (const r of rated) { const g = cx(r)[key]; const v = one(r); if (g && v != null) (m[g] ||= []).push(v); }
    return Object.entries(m).filter(([, v]) => v.length >= 3).map(([g, v]) => ({ group: g, avg: Math.round(avg(v) * 10) / 10, n: v.length })); };
  return { score: n >= 3 ? score : null, ratings: n, complaints, criteria, would_again: again.length >= 3 ? Math.round((again.filter((v) => v === "yes").length / again.length) * 100) : null,
    by_type: groups("type"), over_time: groups("used_for"), category: catOf(cat),
    note: n >= 3 ? "Weighted for this category, held near the middle until many people rate, and lowered by complaints." : "Not enough reviews yet to score fairly." };
}

const today = () => new Date().toISOString().slice(0, 10);
async function hashIp(req, env) { // scrambled with the engine's secret, so the table can't be turned back into addresses
  const ip = (env.PII_KEY || "") + "|" + ipOf(req);
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(ip + "|boot|" + today()));
  return [...new Uint8Array(d)].slice(0, 12).map((b) => b.toString(16).padStart(2, "0")).join("");
}
const clean = (s, n) => String(s || "").replace(/[<>]/g, "").trim().slice(0, n);

let indexed = null; // the database whose reviews can be found by their product without reading them all
export async function reviewsList(env, item, cat) {
  cat = catOf(cat);
  const form = { criteria: CRITERIA_BY_CAT[cat].map(([k, label, , hint]) => ({ key: k, label, hint })), context: CONTEXT_BY_CAT[cat].map(([k, label, options]) => ({ key: k, label, options })) };
  if (!env.DB) return { reviews: [], trust: trustScore([], cat), form };
  item = clean(item, 200);
  if (!item) return { error: "Say which product." };
  if (indexed !== env.DB) try { await env.DB.prepare("CREATE INDEX IF NOT EXISTS reviews_item ON reviews(item, status)").run(); indexed = env.DB; } catch { /* the table arrives with schema.sql */ }
  const all = await env.DB.prepare("SELECT id, kind, stars, scores, ctx, body, name, role, flags, helpful, reply, created FROM reviews WHERE item=? AND status='shown' ORDER BY helpful DESC, id DESC LIMIT 100").bind(item).all();
  const rows = (all.results || []).map((r) => ({ ...r, scores: r.scores ? JSON.parse(r.scores) : null, flags: r.flags ? JSON.parse(r.flags) : [], ctx: r.ctx ? JSON.parse(r.ctx) : {} }));
  return { item, form, trust: trustScore(rows, cat), reviews: rows, rules: "Hard criticism stays. Abuse is starred out. Threats, slurs and personal details are held back." };
}

export async function reviewAdd(env, b, req) {
  if (!env.DB) return { saved: false, note: "No database is connected." };
  await env.DB.prepare("UPDATE reviews SET ip_hash = '' WHERE ip_hash != '' AND created < ?").bind(today()).run(); // the scrambled connection is only for today's limit
  const item = clean(b.item, 200), kind = KINDS.includes(b.kind) ? b.kind : "review", role = ROLES.includes(b.role) ? b.role : "shopper";
  if (!item) return { saved: false, error: "Say which product." };
  if (b.website) return { saved: true }; // a hidden field only bots fill in
  const ip = await hashIp(req, env);
  const n = await env.DB.prepare("SELECT COUNT(*) n FROM reviews WHERE ip_hash=? AND created >= ?").bind(ip, today()).first();
  if ((n?.n || 0) >= 5) return { saved: false, error: "That's five posts today from this connection. Please come back tomorrow." };
  const cat = catOf(b.cat), m = moderate(b.body, cat), who = moderate(clean(b.name, 40) + " ::::::::::::", cat); // the name is public too: a phone number, link or slur in it is dropped
  if (m.flags.includes("too_short")) return { saved: false, error: "Too short to help anyone. Say a little more." };
  const name = who.status === "held" || who.flags.some((f) => f !== "shouting_lowered") ? null : clean(b.name, 40) || null;
  let scores = null, stars = null;
  const ctx = {};
  for (const [k, , opts] of CONTEXT_BY_CAT[cat]) if (opts.includes(b.ctx?.[k])) ctx[k] = b.ctx[k];
  if (b.ctx?.again === "yes" || b.ctx?.again === "no") ctx.again = b.ctx.again;
  if (kind === "review") {
    scores = {};
    for (const [k] of CRITERIA_BY_CAT[cat]) { const v = Number(b.scores?.[k]); if (v >= 1 && v <= 5) scores[k] = Math.round(v); }
    if (Object.keys(scores).length < 4) return { saved: false, error: "Rate at least four of the six things. A strict review is a complete one." };
    stars = Math.round(Object.values(scores).reduce((x, y) => x + y, 0) / Object.keys(scores).length);
  }
  const flags = [...m.flags];
  if (kind === "complaint") flags.push("complaint:" + (COMPLAINTS.includes(b.complaint) ? b.complaint : "other"));
  if (role === "brand") flags.push("says_they_are_the_brand_not_verified");
  const put = await env.DB.prepare("INSERT INTO reviews (item, cat, ctx, kind, stars, scores, body, name, role, status, flags, ip_hash, created) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?) RETURNING id")
    .bind(item, cat, JSON.stringify(ctx), kind, stars, scores && JSON.stringify(scores), m.text, name, role, m.status, JSON.stringify(flags), ip, new Date().toISOString()).first(); const id = put?.id;
  return m.status === "shown"
    ? { saved: true, shown: true, id, flags, note: flags.length ? "Posted. We tidied it: " + flags.join(", ").replace(/_/g, " ") + "." : "Posted. Thank you." }
    : { saved: true, shown: false, note: "Held back: it reads as a threat or a slur. Say what went wrong with the product instead." };
}

export async function reviewHelpful(env, b, req) {
  if (!env.DB) return { ok: false };
  const id = Number(b.id) || 0; if (await tooMany(env, req, "helpful:" + id, 1) || await tooMany(env, req, "helpful", 40)) return { ok: false, error: "You've already marked this." }; // one vote for each review, each day, from one connection
  await env.DB.prepare("UPDATE reviews SET helpful = helpful + 1 WHERE id=? AND status='shown'").bind(id).run();
  return { ok: true };
}

// The first-visit form: four taps, no name or contact. It tells Boot what to build next month.
export async function intakeAdd(env, b, req) {
  if (!env.DB || await tooMany(env, req, "intake", 10)) return { saved: false };
  const pick = (v, ok) => (ok.includes(v) ? v : null);
  const cats = (Array.isArray(b.cats) ? b.cats : []).map((c) => clean(c, 30)).slice(0, 7).join(",");
  await env.DB.prepare("INSERT INTO intake (month, who, wants, cats, budget, lang, city_tier, created) VALUES (strftime('%Y-%m','now'),?,?,?,?,?,?,?)")
    .bind(pick(b.who, ["shopper", "brand", "creator", "curious"]), pick(b.wants, ["check", "find", "compare", "complain", "learn", "grow"]), cats || null,
      pick(b.budget, ["under500", "500-2000", "2000-5000", "5000plus"]), pick(b.lang, ["en", "hi", "ta", "bn", "mr", "other"]), pick(b.city_tier, ["metro", "city", "town", "abroad"]), new Date().toISOString()).run();
  return { saved: true };
}

export async function monthlyNeeds(env) {
  if (!env.DB) return { month: null };
  const g = async (col) => (await env.DB.prepare(`SELECT ${col} v, COUNT(*) n FROM intake WHERE month=strftime('%Y-%m','now') AND ${col} IS NOT NULL GROUP BY ${col} ORDER BY n DESC`).all()).results;
  const total = await env.DB.prepare("SELECT COUNT(*) n FROM intake WHERE month=strftime('%Y-%m','now')").first();
  const rv = await env.DB.prepare("SELECT kind, COUNT(*) n FROM reviews WHERE created >= date('now','start of month') GROUP BY kind").all();
  return { month: new Date().toISOString().slice(0, 7), answers: total?.n || 0, who: await g("who"), wants: await g("wants"), budget: await g("budget"), lang: await g("lang"), city_tier: await g("city_tier"), posts: rv.results };
}

// Top rated in a category: only products with 3 or more ratings, ranked by the same strict score.
export async function topRated(env, cat) {
  cat = catOf(cat);
  if (!env.DB) return { category: cat, top: [] };
  const r = await env.DB.prepare("SELECT item, kind, scores, ctx FROM reviews WHERE cat=? AND status='shown' AND item IN (SELECT item FROM reviews WHERE cat=? AND status='shown' AND kind='review' GROUP BY item HAVING COUNT(*)>=3 ORDER BY COUNT(*) DESC LIMIT 200) ORDER BY id DESC LIMIT 5000").bind(cat, cat).all();
  const by = {}; for (const x of r.results || []) (by[x.item] ||= []).push(x);
  const top = Object.entries(by).map(([item, rows]) => ({ item, ...trustScore(rows, cat) })).filter((t) => t.score != null).sort((a, b) => b.score - a.score || b.ratings - a.ratings).slice(0, 10)
    .map((t) => ({ item: t.item, score: t.score, ratings: t.ratings, complaints: t.complaints, would_again: t.would_again }));
  return { category: cat, top, note: "Ranked only among products with 3 or more ratings." };
}

// Open Food Facts-style: anyone can suggest an honest Indian brand for Boot to add. Reviewed by a person before it appears.
// What a brand tells us about itself on the application. Kept as they wrote it, for a person at Zeroing to read. Never shown on a page by itself.
export const STORY = { makes: 160, social: 80, pages: 240, usp: 600, hands: 500, people: 600, culture: 600, earth: 600, design: 600, other: 600, proof: 400, next: 400, founder: 120, city: 80, year: 20, why: 900, door: 600 };
let cols = null; export const suggestReady = (env) => { if (cols?.db !== env.DB) { const go = (async () => { for (const c of ["more", "email", "phone"]) try { await env.DB.prepare(`ALTER TABLE suggestions ADD COLUMN ${c} TEXT`).run(); } catch (e) { if (!/duplicate column|no such table/i.test(String(e?.message))) throw e; } })(); cols = { db: env.DB, go }; go.catch(() => { cols = null; }); } return cols.go; };
export async function suggestAdd(env, b, req) {
  if (!env.DB) return { saved: false, note: "No database is connected." };
  if (b.website) return { saved: true };
  const own = b.own === true, more = {}, at = String(b.social || "").trim().replace(/^https?:\/\/(www\.)?instagram\.com\//i, "").replace(/^@/, "").replace(/[/?#].*$/, ""), handle = /^[\w.]{2,30}$/.test(at) ? at : "";
  for (const [k, n] of Object.entries(STORY)) { const v = k === "social" ? (handle ? "@" + handle : "") : own ? clean(b[k], n) : ""; if (v) more[k] = v; }
  const email = own ? String(b.email || "").trim().toLowerCase() : "", phone = own ? String(b.phone || "").replace(/[^\d+ ]/g, "").slice(0, 20).trim() : "";
  const brand = clean(b.brand, 80), url = clean(b.url, 300) || (handle ? `https://www.instagram.com/${handle}/` : ""), why = own ? "" : clean(b.why, 500);
  if (brand.length < 2) return { saved: false, error: "Name the brand." };
  if (url && !/^https?:\/\/[^\s/]+\.[^\s]+/i.test(url)) return { saved: false, error: "That link doesn't look right." };
  if (own && b.agree !== true) return { saved: false, error: "Tick the consent box so we can store your details." }; if (own && !/^[^\s@]{1,64}@[^\s@]+\.[^\s@]{2,}$/.test(email)) return { saved: false, error: "Enter an email address like name@example.com." }; if (own && !url) return { saved: false, error: "Add your Instagram or your website, so we can look." };
  if (own) { if (!more.founder || !more.city) return { saved: false, error: "Add the founder's name and the city you work from." }; if (!/^(19|20)\d{2}$/.test(more.year || "")) return { saved: false, error: "Write the year in four numbers, like 2023." }; if (phone.replace(/\D/g, "").length < 9) return { saved: false, error: "Check your phone number. Indian numbers have 10 digits." }; }
  await suggestReady(env); const lock = (v) => (v && env.PII_KEY ? seal(env, v) : null); // no key, no contact kept
  const ip = await hashIp(req, env);
  const n = await env.DB.prepare("SELECT COUNT(*) n FROM suggestions WHERE ip_hash=? AND created >= ?").bind(ip, today()).first();
  if ((n?.n || 0) >= 5) return { saved: false, error: "That's five suggestions today. Thank you, come back tomorrow." };
  await env.DB.prepare("INSERT INTO suggestions (brand, url, why, ip_hash, created, more, email, phone) VALUES (?,?,?,?,?,?,?,?)").bind(brand, url, why, ip, new Date().toISOString(), Object.keys(more).length ? JSON.stringify({ ...more, ...(own ? { own: true } : {}) }) : null, await lock(email), await lock(phone)).run();
  return { saved: true, note: own ? "Thank you. Your application is in. A person reads all of it, and we write back within 14 days." : "Thank you. A person checks every suggestion against the Zeroing standard before it's added." };
}

// Trustpilot-style transparency, without the conflict: live counts of what moderation did, for anyone to see.
export async function transparency(env) {
  if (!env.DB) return { note: "No database is connected." };
  const since = new Date(Date.now() - 30 * 864e5).toISOString().slice(0, 10);
  const q = async (sql, ...a) => (await env.DB.prepare(sql).bind(...a).all()).results || [];
  const all = await q("SELECT status, kind, COUNT(*) n FROM reviews GROUP BY status, kind");
  const month = await q("SELECT status, kind, COUNT(*) n FROM reviews WHERE created >= ? GROUP BY status, kind", since);
  const sug = await q("SELECT status, COUNT(*) n FROM suggestions GROUP BY status");
  const app = await q("SELECT status, COUNT(*) n FROM appeals GROUP BY status");
  const sum = (rows) => rows.reduce((o, r) => { o[r.status] = (o[r.status] || 0) + r.n; o[r.kind] = (o[r.kind] || 0) + r.n; o.total = (o.total || 0) + r.n; return o; }, {});
  return { all_time: sum(all), last_30_days: sum(month), suggestions: Object.fromEntries(sug.map((r) => [r.status, r.n])), appeals: Object.fromEntries(app.map((r) => [r.status, r.n])),
    paid_removals: 0, note: "Shown = live. Held = threats, slurs or personal details, kept back. Hidden = taken down by a person at Zeroing, who writes down why. No brand can pay to remove or hide anything, so paid removals is always 0." };
}

// Brands can appeal a reading. A person reviews each one within 7 days; outcomes are counted publicly.
export async function appealAdd(env, b, req) {
  if (!env.DB) return { saved: false, note: "No database is connected." };
  if (b.website) return { saved: true };
  const url = clean(b.url, 300), what = clean(b.what, 1500), contact = clean(b.contact, 120);
  if (!/^https?:\/\/[^\s/]+\.[^\s]+/i.test(url)) return { saved: false, error: "Add the page link Boot read." };
  if (what.length < 20) return { saved: false, error: "Say what Boot got wrong, and where it is on the page." };
  const ip = await hashIp(req, env);
  const n = await env.DB.prepare("SELECT COUNT(*) n FROM appeals WHERE ip_hash=? AND created >= ?").bind(ip, today()).first();
  if ((n?.n || 0) >= 5) return { saved: false, error: "That's five appeals today. Please come back tomorrow." };
  await env.DB.prepare("INSERT INTO appeals (url, what, contact, ip_hash, created) VALUES (?,?,?,?,?)").bind(url, what, contact, ip, new Date().toISOString()).run();
  return { saved: true, note: "Received. A person reviews every appeal within 7 days and replies if you left a contact. If Boot misread the page, we fix how Boot reads pages like it." };
}

// Good On You-style stamp, earned not bought: shows the live shopper score only with 3+ ratings, otherwise invites a check.
export async function badgeSvg(env, item, cat) {
  let line = "Check this page with Boot";
  if (env.DB && item) {
    const r = await env.DB.prepare("SELECT kind, scores, ctx FROM reviews WHERE item=? AND status='shown' LIMIT 500").bind(clean(item, 200)).all();
    const t = trustScore(r.results || [], cat);
    if (t.score != null) line = `Shoppers rate it ${t.score}/5 · ${t.ratings} ratings`;
  }
  const w = Math.max(220, 48 + line.length * 7.2);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="40" viewBox="0 0 ${w} 40" role="img" aria-label="Boot: ${line}"><rect width="${w}" height="40" rx="20" fill="#1f1d19"/><circle cx="20" cy="20" r="9" fill="#C1272D"/><text x="38" y="25" font-family="system-ui,sans-serif" font-size="13" font-weight="600" fill="#fff">boot · ${line.replace(/&/g, "&amp;").replace(/</g, "&lt;")}</text></svg>`;
}
