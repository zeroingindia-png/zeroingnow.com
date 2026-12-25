// Lists people make and share, and the things people check. Two ways the shelves grow without anyone at Zeroing choosing.
// A list shows a first name, the title, the things and why. A checked thing is only a product page and a number: never who checked it.
import { who } from "./accounts.js";
import { onShelf, shelfUrls } from "./want.js";
import { moderate } from "./reviews.js";
import { tooMany } from "./guard.js";
const tidy = (s, n) => String(s ?? "").replace(/[<>\u0000-\u001f]/g, "").replace(/\s+/g, " ").trim().slice(0, n), day = () => new Date().toISOString().slice(0, 10);
const LISTS = "CREATE TABLE IF NOT EXISTS plists (id TEXT PRIMARY KEY, account TEXT NOT NULL, by TEXT, title TEXT NOT NULL, note TEXT, items TEXT NOT NULL, follows INTEGER NOT NULL DEFAULT 0, reports INTEGER NOT NULL DEFAULT 0, status TEXT NOT NULL DEFAULT 'live', created TEXT NOT NULL)";
const CHECKED = "CREATE TABLE IF NOT EXISTS checked (k TEXT PRIMARY KEY, url TEXT NOT NULL, name TEXT NOT NULL, brand TEXT, price INTEGER, image TEXT, told TEXT, n INTEGER NOT NULL DEFAULT 1, first TEXT, last TEXT)";
const say = (t, n) => { const x = tidy(t, n); if (!x) return { text: "" }; const m = moderate(x + " ::::::::::::"); return m.status === "held" ? { bad: true } : { text: m.text.replace(/\s*:{12}$/, "").trim() }; }; // short lines pass through the same filter as reviews
const show = (r, mine) => ({ id: r.id, by: r.by || "", title: r.title, note: r.note || "", items: JSON.parse(r.items), follows: r.follows >= 3 || mine ? r.follows : 0, on: r.created, ...(mine ? { status: r.status } : {}) });

export async function add(env, b) {
  const a = await who(env, b.token); if (!a) return { error: "Sign in first.", need: "account" };
  const t = say(b.title, 60), n = say(b.note, 200), by = say(b.by || a.name || "Someone", 24); if (t.bad || n.bad || by.bad) return { error: "Change the words a little. Something in them can't be shown to everyone." };
  if (t.text.length < 4) return { error: "Give the list a name." };
  const items = []; for (const x of [].concat(b.items || []).slice(0, 40)) { const g = String(x?.g || ""), w = say(x?.w, 90); if (!/^[a-z0-9-]{3,90}$/.test(g) || items.some((i) => i.g === g) || !(await onShelf(g))) continue; items.push({ g, ...(w.text && !w.bad ? { w: w.text } : {}) }); }
  if (items.length < 3) return { error: "Put at least three things on it first." };
  await env.DB.prepare(LISTS).run();
  if ((await env.DB.prepare("SELECT COUNT(*) n FROM plists WHERE account=?").bind(a.id).first()).n >= 20) return { error: "You have twenty shared lists. Take one down first." };
  const id = [...crypto.getRandomValues(new Uint8Array(8))].map((x) => "abcdefghjkmnpqrstuvwxyz23456789"[x % 31]).join("");
  await env.DB.prepare("INSERT INTO plists (id, account, by, title, note, items, created) VALUES (?,?,?,?,?,?,?)").bind(id, a.id, by.text, t.text, n.text, JSON.stringify(items), day()).run();
  return { id };
}
const read = async (env, sql, ...x) => (await env.DB.prepare(sql).bind(...x).all().catch(() => ({ results: [] }))).results;
export const list = async (env) => ({ lists: (await read(env, "SELECT * FROM plists WHERE status='live' ORDER BY follows DESC, created DESC LIMIT 60")).map((r) => show(r)) });
export async function one(env, b) { const [r] = await read(env, "SELECT * FROM plists WHERE id=? AND status='live'", String(b.id || "")); return r ? { list: show(r) } : { error: "That list isn't there any more." }; }
export async function mine(env, b) { const a = await who(env, b.token); return a ? { lists: (await read(env, "SELECT * FROM plists WHERE account=? ORDER BY created DESC", a.id)).map((r) => show(r, true)) } : { error: "Sign in first.", need: "account" }; }
export async function remove(env, b) { const a = await who(env, b.token); if (!a) return { error: "Sign in first.", need: "account" }; await env.DB.prepare("DELETE FROM plists WHERE id=? AND (account=? OR ?=1)").bind(String(b.id || ""), a.id, a.staff ? 1 : 0).run(); return { ok: true }; }
export async function follow(env, b, req) { const id = String(b.id || ""); if (!/^[a-z0-9]{8}$/.test(id) || (await tooMany(env, req, "fol", 60)) || (await tooMany(env, req, "fol:" + id, 1))) return { ok: true, counted: false }; await env.DB.prepare("UPDATE plists SET follows = follows + 1 WHERE id=?").bind(id).run(); return { ok: true, counted: true }; }
// three different connections saying something is wrong takes a list off until a person at Zeroing has read it
export async function report(env, b, req) { const id = String(b.id || ""); if (!/^[a-z0-9]{8}$/.test(id) || (await tooMany(env, req, "rep:" + id, 1))) return { ok: true }; await env.DB.prepare("UPDATE plists SET reports = reports + 1, status = CASE WHEN reports + 1 >= 3 THEN 'held' ELSE status END WHERE id=?").bind(id).run(); return { ok: true }; }

// ---------- things people check ----------
// Medicine, alcohol, tobacco, weapons and the like never join, whoever checks them.
const NEVER = /\b(medicine|tablets?|capsules?|syrup|steroid|peptide|abortion|viagra|sildenafil|alcohol|wine|beer|whisk(e)?y|rum|vodka|gin|hookah|tobacco|cigar(ette)?s?|vape|bidi|gutk(h)?a|cannabis|cbd|hemp seed oil|bhang|knife|sword|gun|pistol|rifle|ammunition|pepper spray|condoms?|lubricant|sex|erotic|lottery|betting|loan|ivory|fur|supplement|weight loss|whitening|fairness)\b/i;
export async function noteChecked(env, req, r) {
  if (!env.DB) return false; const p = r.product || {}, g = r.gold; let u; try { u = new URL(r.url); } catch { return false; }
  if (p.marketplace || !p.name || !p.price || (p.currency && p.currency !== "INR") || !/^https:\/\//.test(p.image || "") || u.protocol !== "https:" || NEVER.test(p.name + " " + u.pathname.replace(/[-_/]/g, " "))) return false;
  if (r.verdict?.key === "no_fit" || !g?.checks.find((c) => c.key === "origin")?.met || g.met / g.of < .25) return false; // the page itself must say India, and say something
  const k = u.hostname.replace(/^www\./, "") + u.pathname.replace(/\/$/, ""); if (k.length > 220 || (await shelfUrls()).has(k)) return false; // already on the shelves
  const m = moderate(`${p.name} ${p.brand || ""} ::::::::::::`); if (m.status === "held" || m.flags.some((f) => f !== "shouting_lowered")) return false; // the page's own words go in front of everyone, so abuse, numbers and links in them keep it out
  if (await tooMany(env, req, "chk:" + k, 1)) return false; // one connection counts once a day for one thing
  await env.DB.prepare(CHECKED).run();
  await env.DB.prepare("INSERT INTO checked (k, url, name, brand, price, image, told, first, last) VALUES (?,?,?,?,?,?,?,?,?) ON CONFLICT(k) DO UPDATE SET n = n + 1, name = excluded.name, price = excluded.price, image = excluded.image, told = excluded.told, last = excluded.last")
    .bind(k, u.origin + u.pathname, tidy(p.name, 90), tidy(p.brand || u.hostname.replace(/^www\./, ""), 50), Math.round(p.price), String(p.image).slice(0, 400), g.met + "/" + g.of, day(), day()).run();
  return true;
}
// Shown once three separate checks have landed on it, so one person's checking never appears.
export async function checked(env) {
  const rows = await read(env, "SELECT * FROM checked WHERE n >= 3 AND last >= date('now','-120 day') ORDER BY n DESC, last DESC LIMIT 80"), on = await shelfUrls().catch(() => new Set());
  return { things: rows.filter((r) => !on.has(r.k)).map((r) => ({ url: r.url, name: r.name, brand: r.brand, price: r.price, image: r.image, told: r.told, last: r.last })), note: "Added because people kept checking it and its page says it is made in India. Zeroing has not met this maker." };
}
