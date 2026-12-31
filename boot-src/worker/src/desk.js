// The team's desk: everything people send to Zeroing, in one place, for a person to read. Only an account marked staff in the database.
// Contacts stay closed until someone presses "Show contact" for one item, and each opening is written down with who, what and when.
import { who, unseal } from "./accounts.js";
import { canMail, send } from "./mail.js";
import { desk as helpDesk } from "./help.js";
import { review as waiting, sweep } from "./listings.js";
import { ready as talkReady } from "./talk.js";
import { tidy } from "./creators.js"; import { suggestReady } from "./reviews.js";

const TABLES = ["CREATE TABLE IF NOT EXISTS logbook (id INTEGER PRIMARY KEY AUTOINCREMENT, who TEXT NOT NULL, did TEXT NOT NULL, item TEXT NOT NULL, note TEXT, created TEXT NOT NULL)", "CREATE INDEX IF NOT EXISTS logbook_item ON logbook(item, did)", "CREATE TABLE IF NOT EXISTS deskstate (k TEXT PRIMARY KEY, v TEXT NOT NULL)"];
let made = null; const ready = async (env) => { if (made === env.DB) return; await talkReady(env); await suggestReady(env); for (const q of TABLES) await env.DB.prepare(q).run(); made = env.DB; };
const now = () => new Date().toISOString(), ago = (ms) => new Date(Date.now() - ms).toISOString(), HOUR = 36e5, DAY = 864e5, NO = { error: "Not found" };
const rows = async (env, q, ...x) => { try { return (await env.DB.prepare(q).bind(...x).all()).results || []; } catch (e) { if (/no such table/i.test(String(e?.message))) return []; throw e; } }; // some tables arrive with their first row
const staff = async (env, b) => { const a = await who(env, b.token); if (!a?.staff) return null; await ready(env); return a; };

// who, what, when, and a word on why
export async function note(env, by, did, item, why = "") { await ready(env); await env.DB.prepare("INSERT INTO logbook (who, did, item, note, created) VALUES (?,?,?,?,?)").bind(by, did, String(item), why, now()).run(); }

const WORD = { reviews: "review", talk: "comment" };
export async function all(env, b) {
  const a = await staff(env, b); if (!a) return NO;
  const why = async (l, t) => { for (const x of l) if (x.status === "hidden") x.why = (await rows(env, "SELECT note FROM logbook WHERE item=? AND did='hide' ORDER BY id DESC LIMIT 1", `${WORD[t]} ${x.id}`))[0]?.note || ""; return l; }, n = async (q) => (await rows(env, q))[0]?.n || 0;
  const said = async (t, cols, tag) => why([...await rows(env, `SELECT ${cols} FROM ${t} WHERE status='held' ORDER BY id DESC LIMIT 60`), ...await rows(env, `SELECT ${cols} FROM ${t} WHERE status='shown' ORDER BY id DESC LIMIT 30`), ...await rows(env, `SELECT ${cols} FROM ${t} WHERE status='hidden' ORDER BY id DESC LIMIT 30`)].map((x) => ({ ...x, on: tag })), t);
  const h = await helpDesk(env, { token: b.token }), l = await waiting(env, { token: b.token });
  return { help: h.open, held: h.held, listings: l.waiting, shown: l.shown.map(({ id, name, brand, maker, url, out, stamp }) => ({ id, name, brand, maker, url, out, stamp })),
    tells: (await rows(env, "SELECT id, kind, body, page, country, created, email FROM tells WHERE done=0 ORDER BY id LIMIT 100")).map(({ email, ...x }) => ({ ...x, contact: !!email })),
    appeals: (await rows(env, "SELECT id, url, what, created, contact FROM appeals WHERE status='new' ORDER BY id LIMIT 100")).map(({ contact, ...x }) => ({ ...x, contact: !!contact })),
    suggestions: (await rows(env, "SELECT id, brand, url, why, created, more, email, phone FROM suggestions WHERE status='new' ORDER BY id LIMIT 100")).map(({ email, phone, more, ...x }) => { let m = null; try { m = JSON.parse(more || "null"); } catch { /* shown without */ } return { ...x, more: m, contact: !!(email || phone) }; }),
    reviews: await said("reviews", "id, item, kind, stars, body, name, status, created", "review"), comments: await said("talk", "id, review, body, name, status, created", "comment"),
    creators: await n("SELECT COUNT(*) n FROM creators WHERE status='pending'"), workshops: await n("SELECT COUNT(*) n FROM workshops WHERE status='pending'") };
}
// Read and dealt with. An appeal's contact goes with it.
const DONE = { tells: "UPDATE tells SET done=1 WHERE id=? AND done=0", appeals: "UPDATE appeals SET status='closed', contact=NULL WHERE id=? AND status='new'", suggestions: "UPDATE suggestions SET status='done', email=NULL, phone=NULL WHERE id=? AND status='new'", help: "UPDATE tickets SET status='closed' WHERE code=? AND status='open'" };
export async function done(env, b) {
  const a = await staff(env, b); if (!a) return NO; if (!Object.hasOwn(DONE, b.on)) return { error: "Say which one." };
  const r = await env.DB.prepare(DONE[b.on]).bind(String(b.id || "")).run(); if (r.meta.changes) await note(env, a.id, "done", `${b.on} ${b.id}`); return { done: true };
}
const OPEN = { listings: "SELECT a.name, a.email, a.phone FROM listings l JOIN accounts a ON a.id = l.account WHERE l.id=?", tells: "SELECT email FROM tells WHERE id=?", appeals: "SELECT contact email FROM appeals WHERE id=?", suggestions: "SELECT email, phone FROM suggestions WHERE id=?" };
export async function contact(env, b) {
  const a = await staff(env, b); if (!a) return NO; if (!Object.hasOwn(OPEN, b.on)) return { error: "Say which one." };
  const r = (await rows(env, OPEN[b.on], String(b.id || "")))[0], email = r && await unseal(env, r.email), phone = r && await unseal(env, r.phone); if (!email && !phone) return { error: "There is no contact we can open here." };
  await note(env, a.id, "contact", `${b.on} ${b.id}`); return { name: r.name || "", email, phone }; // written down first: no line in the book, no contact
}
// A person can hide a review or a comment, or show it again, and says why. It stays in the database. Never because a brand dislikes it.
export async function hide(env, b) {
  const a = await staff(env, b); if (!a) return NO; const t = b.on === "review" ? "reviews" : b.on === "comment" ? "talk" : "", id = Number(b.id) || 0, show = b.show === true, why = tidy(b.why, 300); if (!t || !id) return { error: "Say which one." };
  if (why.length < 4) return { error: "Say why, in a few words. It is written down." };
  const r = await env.DB.prepare(`UPDATE ${t} SET status=?${show && t === "talk" ? ", reports=0" : ""} WHERE id=? AND status ${show ? "<> 'shown'" : "<> 'hidden'"}`).bind(show ? "shown" : "hidden", id).run(); if (!r.meta.changes) return { error: "That isn't there any more." };
  await note(env, a.id, show ? "show" : "hide", `${b.on} ${id}`, why); return { status: show ? "shown" : "hidden" };
}

// ---------- telling the team ----------
// One email an hour at most, with numbers and a link. Never anyone's words or contact.
const COUNT = [["help report", "help reports", "SELECT COUNT(*) n FROM tickets WHERE status='open'"], ["message", "messages", "SELECT COUNT(*) n FROM tells WHERE done=0"], ["brand appeal", "brand appeals", "SELECT COUNT(*) n FROM appeals WHERE status='new'"], ["brand suggestion", "brand suggestions", "SELECT COUNT(*) n FROM suggestions WHERE status='new'"], ["listing", "listings", "SELECT COUNT(*) n FROM listings WHERE status='sent'"],
  ["post held back", "posts held back", "SELECT (SELECT COUNT(*) FROM reviews WHERE status='held') + (SELECT COUNT(*) FROM talk WHERE status='held') + (SELECT COUNT(*) FROM asks WHERE status='held') + (SELECT COUNT(*) FROM replies WHERE status='held') n"]];
const put = (env, k, v) => env.DB.prepare("INSERT INTO deskstate (k, v) VALUES (?,?) ON CONFLICT(k) DO UPDATE SET v = excluded.v").bind(k, v).run();
const turn = async (env, k, before) => !!(await env.DB.prepare("INSERT INTO deskstate (k, v) VALUES (?,?) ON CONFLICT(k) DO UPDATE SET v = excluded.v WHERE v <= ? RETURNING k").bind(k, now(), before).first()); // two requests at once: only one gets the turn
export async function nudge(env) {
  if (!canMail(env)) return; await ready(env); if (!(await turn(env, "told", ago(HOUR)))) return void await put(env, "owed", now()); // the hourly look sends it when the hour is up
  const l = []; let all = 0; for (const [one, many, q] of COUNT) { const n = (await rows(env, q))[0]?.n || 0; if (n) { l.push(`${n} ${n === 1 ? one : many}`); all += n; } }
  if (!all) return;
  try { await send(env, "contact@zeroingnow.com", { subject: all === 1 ? "1 thing is waiting on the desk" : `${all} things are waiting on the desk`, text: `Waiting for a person at Zeroing:\n\n${l.join("\n")}\n\nOpen the desk: https://zeroingnow.com/boot/desk\n\nThis comes once an hour at most.\n\nZeroing` }); }
  catch (e) { await put(env, "owed", now()); throw e; }
}
// The hourly look, and once a day a clean-up of what the privacy page says we don't keep.
export async function chores(env) {
  if (!env.DB) return; await ready(env);
  if ((await env.DB.prepare("DELETE FROM deskstate WHERE k='owed' RETURNING k").first())) await nudge(env).catch(() => {});
  if (!(await turn(env, "cleaned", ago(DAY - HOUR / 2)))) return; const day = (n) => ago(n * DAY).slice(0, 10), t = Date.now();
  for (const [q, x] of [["DELETE FROM otps WHERE created < ?", t - HOUR], ["DELETE FROM sessions WHERE expires < ?", t], ["DELETE FROM ratelimit WHERE day < ?", day(2)], ["DELETE FROM freeuse WHERE day < ?", day(180)], ["DELETE FROM tells WHERE created < ?", ago(365 * DAY)], ["UPDATE suggestions SET email=NULL, phone=NULL WHERE created < ?", ago(365 * DAY)]]) try { await env.DB.prepare(q).bind(x).run(); } catch (e) { console.error("clean:", String(e?.message).slice(0, 80)); }
  await sweep(env);
}

// Someone deletes their account: messages and appeals that carry their email go too, and the proof that a website was theirs, unless another brand account still uses that website.
export async function forget(env, a) {
  await ready(env); const mail = String(a.email || "").toLowerCase(), run = (q, ...x) => env.DB.prepare(q).bind(...x).run().catch((e) => { if (!/no such table/i.test(String(e?.message))) throw e; });
  if (mail) { await run("DELETE FROM tells WHERE lower(email)=?", mail); for (const r of await rows(env, "SELECT id, contact FROM appeals WHERE instr(lower(contact), ?) > 0", mail)) if (r.contact.toLowerCase().split(/[^a-z0-9@._%+-]+/).some((w) => w.replace(/\.+$/, "") === mail)) await run("DELETE FROM appeals WHERE id=?", r.id); }
  if (mail) for (const r of await rows(env, "SELECT id, email FROM suggestions WHERE email IS NOT NULL")) if ((await unseal(env, r.email).catch(() => "")) === mail) await run("DELETE FROM suggestions WHERE id=?", r.id); // an application goes with the account
  if (a.site && !(await rows(env, "SELECT id FROM accounts WHERE site=? AND id<>? LIMIT 1", a.site, a.id)).length) await run("DELETE FROM verify WHERE host=?", a.site);
  if (!a.staff) await run("DELETE FROM logbook WHERE who=?", a.id);
}
