// The help desk. Two parts: a private report anyone can follow with a code, and a support group where people help each other.
// No phone or email is asked for or kept here: the code is how a person reads the reply.
import { who } from "./accounts.js";
import { tooMany } from "./guard.js";
import { say, SIGN, tidy } from "./creators.js";

export const KINDS = ["An order", "A brand's page", "Boot itself", "A creator or workshop deal", "My listing", "Space for a non-profit", "Something else"];
export const TOPICS = ["Buying", "Selling", "Making", "Money and payments", "Labels and rules", "Shipping"];
const now = () => new Date().toISOString(), hidden = "Leave out phone numbers, emails, addresses and strong language.";
const newCode = () => "HELP-" + [...crypto.getRandomValues(new Uint8Array(8))].map((x) => "ABCDEFGHJKMNPQRSTUVWXYZ23456789"[x % 31]).join("");
const codeOf = (c) => { const s = String(c || "").toUpperCase().replace(/[^A-Z0-9]/g, "").replace(/^HELP/, ""); return s.length === 8 ? "HELP-" + s : ""; };
// Someone who may be in danger gets people, not a form. Nothing they wrote is stored.
const DANGER = /\b(suicid\w*|kill (myself|me)|end (my|it all|my life)|want to die|self[- ]?harm|hurt myself|khudkushi|aatmahatya|marna chaht[aie])\b|आत्महत्या|मरना चाहत|जान दे/i;
const CARE = { care: true, title: "Please talk to someone now.", text: "You matter more than any order or business. Tele-MANAS is free, open day and night, and speaks many Indian languages.", lines: [["Tele-MANAS", "14416"], ["Emergency", "112"]] };
// A card number passes its own checksum; a tracking or order number almost never does. "PIN code 110001" is an address, not a secret.
const card = (t) => (t.match(/\b(?:\d[ -]?){12,18}\d\b/g) || []).some((x) => { const d = x.replace(/\D/g, ""); if (!/^[2-6]/.test(d)) return false; let n = 0; for (let i = 0; i < d.length; i++) { let v = +d[d.length - 1 - i]; if (i % 2) v = v > 4 ? v * 2 - 9 : v * 2; n += v; } return n % 10 === 0; });
const SECRET = { test: (t) => card(t) || /\b(otp|cvv)\b\D{0,12}\d{3,8}|\b(upi|atm|card|my)\s+pin\b(?!\s*-?code)\D{0,12}\d{4,6}\b|\bpin\b(?!\s*-?\s*(code|no\.?\s*[1-9]\d{5}))\D{0,12}\d{4}\b(?!\d)/i.test(t) };
const many = tooMany; // a daily ceiling per connection
function words(raw, min, max) {
  const x = tidy(raw, max); if (DANGER.test(x)) return { care: CARE }; if (SECRET.test(x)) return { error: "Never share a card number, OTP or PIN. Take it out and send again." };
  if (x.length < min) return { error: "Tell us a little more, in a sentence or two." };
  const m = say(x, max); return m.status === "held" ? { error: hidden } : { text: m.text };
}

export async function report(env, b, req) {
  const w = words(b.text, 20, 1500); if (w.care || w.error) return w.care || w;
  if (!KINDS.includes(b.kind)) return { error: "Choose what it's about." };
  const about = say(b.about, 160); if (about.status === "held") return { error: hidden };
  if (await many(env, req, "help", 30)) return { error: "That's a lot for one day. Add to a report you've already sent." };
  const code = newCode(), t = now();
  await env.DB.prepare("INSERT INTO tickets (code, kind, about, created, touched) VALUES (?,?,?,?,?)").bind(code, b.kind, about.text || "", t, t).run();
  await env.DB.prepare("INSERT INTO ticketnotes (code, side, text, created) VALUES (?,?,?,?)").bind(code, "you", w.text, t).run();
  return { saved: true, code };
}
export async function read(env, b, req) {
  const code = codeOf(b.code); if (await many(env, req, "helpread", 60)) return { error: "Too many tries today. Come back tomorrow." };
  const t = code && await env.DB.prepare("SELECT code, kind, about, status, created FROM tickets WHERE code=?").bind(code).first();
  if (!t) return { error: "We can't find that code. Check it and try again." };
  return { ...t, notes: (await env.DB.prepare("SELECT side, text, created FROM ticketnotes WHERE code=? ORDER BY id LIMIT 60").bind(code).all()).results };
}
export async function add(env, b, req) {
  const t = await read(env, b, req); if (t.error) return t;
  if (b.done === true) { await env.DB.prepare("UPDATE tickets SET status='solved', touched=? WHERE code=?").bind(now(), t.code).run(); return read(env, b, req); }
  const w = words(b.text, 2, 1500); if (w.care || w.error) return w.care || w;
  if (t.notes.length >= 50) return { error: "This report is full. Please start a new one." };
  await env.DB.prepare("INSERT INTO ticketnotes (code, side, text, created) VALUES (?,?,?,?)").bind(t.code, "you", w.text, now()).run();
  await env.DB.prepare("UPDATE tickets SET status='open', touched=? WHERE code=?").bind(now(), t.code).run(); return read(env, b, req);
}

// ---------- the support group: ask, answer, say what helped ----------
const role = { shopper: "Shopper", brand: "Brand", creator: "Creator", maker: "Workshop" };
const face = (r) => ({ id: r.id, name: r.name, role: role[r.role] || "Shopper", text: r.text, helped: r.helped, created: r.created });
export async function list(env, b) {
  const topic = TOPICS.includes(b.topic) ? b.topic : "", rows = (await env.DB.prepare(`SELECT * FROM asks WHERE status='live'${topic ? " AND topic=?" : ""} ORDER BY touched DESC LIMIT 40`).bind(...(topic ? [topic] : [])).all()).results, out = [];
  for (const r of rows) out.push({ ...face(r), topic: r.topic, title: r.title, answers: (await env.DB.prepare("SELECT * FROM replies WHERE ask=? AND status='live' ORDER BY helped DESC, id LIMIT 30").bind(r.id).all()).results.map(face) });
  return { asks: out };
}
export async function ask(env, b, req) {
  const a = await who(env, b.token); if (!a) return SIGN;
  const w = words(b.text, 30, 1000); if (w.care || w.error) return w.care || w; const t = words(b.title, 10, 100); if (t.care || t.error) return t.care || { error: t.error === hidden ? hidden : "Give your question a short title." };
  if (!TOPICS.includes(b.topic)) return { error: "Choose a topic." }; if (b.agree !== true) return { error: "Tick the box to agree to be kind." };
  if (await many(env, req, "ask", 5)) return { error: "Five questions a day is the most. Come back tomorrow." };
  await env.DB.prepare("INSERT INTO asks (account, name, role, topic, title, text, created, touched) VALUES (?,?,?,?,?,?,?,?)").bind(a.id, tidy(b.name, 40) && say(b.name, 40).status !== "held" ? say(b.name, 40).text : "Someone", a.kind, b.topic, t.text, w.text, now(), now()).run();
  return { saved: true };
}
export async function answer(env, b, req) {
  const a = await who(env, b.token); if (!a) return SIGN; const w = words(b.text, 10, 1000); if (w.care || w.error) return w.care || w;
  const q = await env.DB.prepare("SELECT id FROM asks WHERE id=? AND status='live'").bind(Number(b.id) || 0).first(); if (!q) return { error: "That question has gone." };
  if (await many(env, req, "answer", 30)) return { error: "That's a lot of help for one day. Come back tomorrow." };
  await env.DB.prepare("INSERT INTO replies (ask, account, name, role, text, created) VALUES (?,?,?,?,?,?)").bind(q.id, a.id, tidy(b.name, 40) && say(b.name, 40).status !== "held" ? say(b.name, 40).text : "Someone", a.kind, w.text, now()).run();
  await env.DB.prepare("UPDATE asks SET touched=? WHERE id=?").bind(now(), q.id).run(); return { saved: true };
}
// One vote for each account. Three different people flagging something hides it until a person looks.
export async function mark(env, b) {
  const a = await who(env, b.token); if (!a) return SIGN; const table = b.on === "ask" ? "asks" : "replies", id = Number(b.id) || 0, kind = b.flag === true ? "flag" : "helped";
  const row = await env.DB.prepare(`SELECT account FROM ${table} WHERE id=? AND status='live'`).bind(id).first(); if (!row) return { error: "That's gone." }; if (row.account === a.id) return { error: "This one is yours." };
  const r = await env.DB.prepare("INSERT OR IGNORE INTO marks (account, item, kind) VALUES (?,?,?)").bind(a.id, table + id, kind).run(); if (!r.meta.changes) return { saved: true, already: true };
  if (kind === "helped") await env.DB.prepare(`UPDATE ${table} SET helped = helped + 1 WHERE id=?`).bind(id).run();
  else if ((await env.DB.prepare("SELECT COUNT(*) n FROM marks WHERE item=? AND kind='flag'").bind(table + id).first()).n >= 3) await env.DB.prepare(`UPDATE ${table} SET status='held' WHERE id=?`).bind(id).run();
  return { saved: true };
}
export async function take(env, b) { // a person can always take back their own words
  const a = await who(env, b.token); if (!a) return SIGN; const id = Number(b.id) || 0;
  if (b.on === "ask") { const q = await env.DB.prepare("SELECT id FROM asks WHERE id=? AND account=?").bind(id, a.id).first(); if (q) { await env.DB.prepare("DELETE FROM replies WHERE ask=?").bind(id).run(); await env.DB.prepare("DELETE FROM asks WHERE id=?").bind(id).run(); } }
  else await env.DB.prepare("DELETE FROM replies WHERE id=? AND account=?").bind(id, a.id).run();
  return { removed: true };
}
export async function mine(env, b) { const a = await who(env, b.token); if (!a) return SIGN; const g = async (t) => (await env.DB.prepare(`SELECT id FROM ${t} WHERE account=?`).bind(a.id).all()).results.map((r) => r.id); return { asks: await g("asks"), replies: await g("replies") }; }

// The team's side: only an account marked staff in the database
export async function desk(env, b) {
  const a = await who(env, b.token); if (!a?.staff) return { error: "Not found" };
  if (b.code) { const c = codeOf(b.code), t = tidy(b.text, 1500); if (t) { await env.DB.prepare("INSERT INTO ticketnotes (code, side, text, created) VALUES (?,?,?,?)").bind(c, "us", t, now()).run(); await env.DB.prepare("UPDATE tickets SET status='answered', touched=? WHERE code=?").bind(now(), c).run(); } }
  if (["asks", "replies"].includes(b.table) && ["live", "gone"].includes(b.status)) await env.DB.prepare(`UPDATE ${b.table} SET status=? WHERE id=?`).bind(b.status, Number(b.id) || 0).run();
  const open = []; for (const t of (await env.DB.prepare("SELECT * FROM tickets WHERE status='open' ORDER BY touched LIMIT 50").all()).results) open.push({ ...t, notes: (await env.DB.prepare("SELECT side, text, created FROM ticketnotes WHERE code=? ORDER BY id").bind(t.code).all()).results });
  return { open, held: [...(await env.DB.prepare("SELECT id, 'asks' tbl, title || ': ' || text text FROM asks WHERE status='held'").all()).results, ...(await env.DB.prepare("SELECT id, 'replies' tbl, text FROM replies WHERE status='held'").all()).results] };
}
