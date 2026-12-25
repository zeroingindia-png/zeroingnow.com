// People answering each other under a review. The same rules as reviews: criticism stays, abuse is starred, threats and personal details are held back.
// No account and no address kept. The phone that wrote something keeps a random key, and only that key can take it down again.
import { tooMany } from "./guard.js"; import { moderate } from "./reviews.js";
const TABLES = ["CREATE TABLE IF NOT EXISTS talk (id INTEGER PRIMARY KEY AUTOINCREMENT, review INTEGER NOT NULL, body TEXT NOT NULL, name TEXT, own TEXT, status TEXT NOT NULL DEFAULT 'shown', reports INTEGER NOT NULL DEFAULT 0, created TEXT NOT NULL)",
  "CREATE INDEX IF NOT EXISTS talk_review ON talk(review, status)", "CREATE TABLE IF NOT EXISTS owns (review INTEGER PRIMARY KEY, own TEXT NOT NULL)",
  "CREATE TABLE IF NOT EXISTS tells (id INTEGER PRIMARY KEY AUTOINCREMENT, kind TEXT NOT NULL, body TEXT NOT NULL, email TEXT, page TEXT, country TEXT, created TEXT NOT NULL, done INTEGER NOT NULL DEFAULT 0)"];
let made = null; export const ready = (env) => (made === env.DB ? null : TABLES.reduce((a, t) => a.then(() => env.DB.prepare(t).run()), Promise.resolve()).then(() => { made = env.DB; }));
const id = (v) => (Number.isSafeInteger(Number(v)) && Number(v) > 0 ? Number(v) : 0), clean = (s, n) => (typeof s === "string" ? s.replace(/[<>\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim().slice(0, n) : "");
const lock = async (own) => { const k = typeof own === "string" && /^[a-f0-9]{32}$/.test(own) ? own : ""; if (!k) return null; const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("own|" + k)); return [...new Uint8Array(d)].map((b) => b.toString(16).padStart(2, "0")).join(""); };

export async function claim(env, review, own) { const o = await lock(own); if (!o || !review) return; await ready(env); await env.DB.prepare("INSERT OR IGNORE INTO owns (review, own) VALUES (?,?)").bind(review, o).run(); } // so the writer can take a review down later
// the talk under each of these reviews, oldest first
export async function under(env, reviews) { if (!reviews.length) return {}; await ready(env); const ids = reviews.map((r) => r.id).slice(0, 100), r = await env.DB.prepare(`SELECT id, review, body, name, created FROM talk WHERE status='shown' AND review IN (${ids.map(() => "?").join(",")}) ORDER BY id LIMIT 600`).bind(...ids).all(), by = {}; for (const { review, ...x } of r.results || []) (by[review] ||= []).push(x); return by; }

export async function say(env, b, req) { if (!env.DB) return { saved: false, error: "Comments are closed right now." }; if (b.website) return { saved: true }; // only bots fill the hidden field
  const rv = id(b.review), text = clean(b.body, 600); if (text.length < 2) return { saved: false, error: "Write a few words first." };
  const there = rv && await env.DB.prepare("SELECT id FROM reviews WHERE id=? AND status='shown'").bind(rv).first(); if (!there) return { saved: false, error: "That review isn't there any more." };
  if (await tooMany(env, req, "talk", 15)) return { saved: false, error: "That's a lot for one day from this connection. Come back tomorrow." };
  await ready(env); const full = await env.DB.prepare("SELECT COUNT(*) n FROM talk WHERE review=?").bind(rv).first(); if ((full?.n || 0) >= 200) return { saved: false, error: "This one is full. Write a review of your own instead." };
  const m = moderate(text.length < 12 ? text.padEnd(12, " \u200b") : text), w = moderate(clean(b.name, 40) + " ::::::::::::"); if (m.status === "held" && !m.flags.includes("too_short")) return { saved: false, error: "That reads as a threat or a slur, so it wasn't posted." };
  const body = m.text.replace(/\u200b/g, "").trim() || text, name = w.status === "held" || w.flags.some((f) => f !== "shouting_lowered") ? null : clean(b.name, 40) || null, at = new Date().toISOString();
  const twice = await env.DB.prepare("SELECT id FROM talk WHERE review=? AND body=? AND created > ?").bind(rv, body, new Date(Date.now() - 864e5).toISOString()).first(); if (twice) return { saved: false, error: "That is already there." };
  const r = await env.DB.prepare("INSERT INTO talk (review, body, name, own, created) VALUES (?,?,?,?,?) RETURNING id").bind(rv, body, name, await lock(b.own), at).first(); return { saved: true, comment: { id: r.id, body, name, created: at } }; }

// Anyone can point at something wrong. A comment three separate connections point at is hidden until a person looks. A review is never hidden this way: a brand could use it to bury criticism.
export async function report(env, b, req) { const what = b.kind === "comment" ? "comment" : "review", n = id(b.id); if (!env.DB || !n) return { ok: false, error: "That isn't there any more." }; if (await tooMany(env, req, `report:${what}:${n}`, 1)) return { ok: true, note: "You have already told us." }; if (await tooMany(env, req, "report", 20)) return { ok: false, error: "That's a lot for one day. Come back tomorrow." };
  await ready(env); const row = await env.DB.prepare(what === "comment" ? "SELECT id, body FROM talk WHERE id=? AND status='shown'" : "SELECT id, body FROM reviews WHERE id=? AND status='shown'").bind(n).first(); if (!row) return { ok: false, error: "That isn't there any more." };
  if (what === "comment") await env.DB.prepare("UPDATE talk SET reports = reports + 1, status = CASE WHEN reports >= 2 THEN 'held' ELSE status END WHERE id=?").bind(n).run();
  await env.DB.prepare("INSERT INTO tells (kind, body, email, page, country, created) VALUES ('wrong',?,NULL,'review','XX',?)").bind(`Reported ${what} ${n}: "${String(row.body).slice(0, 200)}"${clean(b.why, 200) ? ". They said: " + clean(b.why, 200) : ""}`, new Date().toISOString()).run(); return { ok: true, note: "Thank you. A person will look." }; }

export async function remove(env, b) { const o = await lock(b.own), n = id(b.id); if (!env.DB || !o || !n) return { gone: false, error: "Only the phone that wrote it can take it down." }; await ready(env);
  if (b.kind === "comment") { const r = await env.DB.prepare("DELETE FROM talk WHERE id=? AND own=?").bind(n, o).run(); return r.meta?.changes ? { gone: true } : { gone: false, error: "Only the phone that wrote it can take it down." }; }
  const mine = await env.DB.prepare("SELECT review FROM owns WHERE review=? AND own=?").bind(n, o).first(); if (!mine) return { gone: false, error: "Only the phone that wrote it can take it down." };
  for (const q of ["DELETE FROM talk WHERE review=?", "DELETE FROM reviews WHERE id=?", "DELETE FROM owns WHERE review=?"]) await env.DB.prepare(q).bind(n).run(); return { gone: true }; }
