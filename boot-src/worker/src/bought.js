// "Things I bought": what a signed-in person has bought, with the last day to send it back and the day the warranty ends.
// Everything about the thing is kept scrambled; only the two dates are readable, because the engine has to know when to write.
// One short email two days before the last return day, one two weeks before a warranty ends. Nothing else is ever sent from here.
import { who, seal, unseal, mailOf } from "./accounts.js";
import { canMail, send } from "./mail.js";
const PAGE = "https://zeroingnow.com/boot/bought", MOST = 80, ADAY = 15, RUN = 5; // the free mail plan sends 100 a day, and sign-in codes and the letter need their share
const need = { error: "Sign in first.", need: "account" };
let ready = null; const table = async (env) => { if (ready === env.DB) return; await env.DB.prepare("CREATE TABLE IF NOT EXISTS bought (account TEXT NOT NULL, id TEXT NOT NULL, data TEXT NOT NULL, back TEXT, warr TEXT, back_sent TEXT, warr_sent TEXT, updated TEXT NOT NULL, PRIMARY KEY (account, id))").run(); ready = env.DB; };
const str = (v, n) => (typeof v === "string" ? v.replace(/[<>\u0000-\u001f\u007f]/g, " ").trim().slice(0, n) : ""), num = (v, hi) => { const n = Math.round(Number(v)); return n > 0 && n <= hi ? n : 0; };
const day = (v) => (/^20\d\d-[01]\d-[0-3]\d$/.test(v || "") && !Number.isNaN(Date.parse(v)) ? v : ""), link = (v) => { try { const u = new URL(String(v)); return /^https?:$/.test(u.protocol) ? u.href.slice(0, 400) : ""; } catch { return ""; } };
export const addDays = (d, n) => new Date(Date.parse(d) + n * 864e5).toISOString().slice(0, 10);
export const addMonths = (d, n) => { const x = new Date(d + "T00:00:00Z"), dd = x.getUTCDate(); x.setUTCDate(1); x.setUTCMonth(x.getUTCMonth() + n); x.setUTCDate(Math.min(dd, new Date(Date.UTC(x.getUTCFullYear(), x.getUTCMonth() + 1, 0)).getUTCDate())); return x.toISOString().slice(0, 10); };
// only the shape the page writes: anything else is dropped, never stored
export const tidy = (x) => { const at = day(x?.at), t = { id: /^[a-z0-9]{6,20}$/.test(x?.id || "") ? x.id : "", name: str(x?.name, 120), shop: str(x?.shop, 60), url: link(x?.url), price: num(x?.price, 1e7), at, days: x?.days === null || x?.days === undefined || x?.days === "" ? null : num(x.days, 120), months: num(x?.months, 240), order: str(x?.order, 60), note: str(x?.note, 300), done: x?.done === true }; return t.id && t.name ? t : null; };
export async function load(env, b) {
  const a = await who(env, b.token); if (!a) return need; await table(env); const out = [];
  for (const r of (await env.DB.prepare("SELECT data FROM bought WHERE account=? LIMIT ?").bind(a.id, MOST).all()).results) try { out.push(JSON.parse(await unseal(env, r.data))); } catch { /* one that can't be read is left out */ }
  return { things: out, mail: canMail(env) && !!a.verified };
}
export async function save(env, b) {
  const a = await who(env, b.token); if (!a) return need; if (!Array.isArray(b.things)) return { error: "Nothing to keep." }; await table(env);
  const L = b.things.slice(0, MOST + 1).map(tidy).filter(Boolean), t = new Date().toISOString(); if (L.length > MOST) return { error: `One account can keep ${MOST} things. Take a few off first.` };
  const had = (await env.DB.prepare("SELECT id FROM bought WHERE account=?").bind(a.id).all()).results.map((r) => r.id), now = new Set(L.map((x) => x.id));
  // The free database answers fifty questions in one visit, so many things travel in one question.
  const gone = had.filter((id) => !now.has(id)), rows = [];
  for (let i = 0; i < gone.length; i += 80) { const g = gone.slice(i, i + 80); await env.DB.prepare(`DELETE FROM bought WHERE account=? AND id IN (${g.map(() => "?").join(",")})`).bind(a.id, ...g).run(); }
  for (const x of L) rows.push([a.id, x.id, await seal(env, JSON.stringify(x)), x.at && x.days && !x.done ? addDays(x.at, x.days) : null, x.at && x.months ? addMonths(x.at, x.months) : null, t]);
  // a changed date earns a new reminder; an unchanged one is never sent twice
  for (let i = 0; i < rows.length; i += 16) { const g = rows.slice(i, i + 16); await env.DB.prepare(`INSERT INTO bought (account, id, data, back, warr, updated) VALUES ${g.map(() => "(?,?,?,?,?,?)").join(",")} ON CONFLICT(account, id) DO UPDATE SET data=excluded.data, back_sent=CASE WHEN back IS excluded.back THEN back_sent ELSE NULL END, warr_sent=CASE WHEN warr IS excluded.warr THEN warr_sent ELSE NULL END, back=excluded.back, warr=excluded.warr, updated=excluded.updated`).bind(...g.flat()).run(); }
  return { saved: L.length, mail: canMail(env) && !!a.verified };
}
export async function drop(env, account) { await table(env); await env.DB.prepare("DELETE FROM bought WHERE account=?").bind(account).run(); }
const nice = (d) => { const x = new Date(d + "T00:00:00Z"); return `${x.getUTCDate()} ${["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"][x.getUTCMonth()]} ${x.getUTCFullYear()}`; };
export const words = { back: (x, d) => ({ subject: `Last day to send it back: ${nice(d)}`, text: `Hello,\n\nYou asked us to remind you.\n\n${x.name}${x.shop ? ", from " + x.shop : ""}\nLast day to send it back: ${nice(d)}, by the days you gave us.\n\nIf it is right for you, do nothing. If it isn't, ask the shop today and keep their reply.\n\nThe details are here: ${PAGE}\nTo stop reminders for it, take it off that page.\n\nZeroing` }),
  warr: (x, d) => ({ subject: `A warranty ends on ${nice(d)}`, text: `Hello,\n\nYou asked us to remind you.\n\n${x.name}${x.shop ? ", from " + x.shop : ""}\nThe warranty ends on ${nice(d)}, by the months you gave us.\n\nIf something is wrong with it, tell the shop or the maker before that day.\n\nThe details are here: ${PAGE}\nTo stop reminders for it, take it off that page.\n\nZeroing` }) };
// Called every hour. Between 9 in the morning and 7 in the evening, Indian time. A day that has passed is never written about.
export async function remind(env, at = Date.now()) {
  if (!env.DB || !env.PII_KEY || !canMail(env)) return 0; const local = new Date(at + 5.5 * 36e5), today = local.toISOString().slice(0, 10), hour = local.getUTCHours(); if (hour < 9 || hour > 18) return 0; await table(env);
  const sent = (await env.DB.prepare("SELECT COUNT(*) n FROM bought WHERE back_sent=? OR warr_sent=?").bind(today, today).first()).n; let left = Math.min(RUN, ADAY - sent), n = 0;
  for (const [k, lead] of [["back", 2], ["warr", 14]]) { if (left <= 0) break;
    const rows = (await env.DB.prepare(`SELECT b.account, b.id, b.data, b.${k} d, a.email FROM bought b JOIN accounts a ON a.id=b.account WHERE a.verified=1 AND b.${k}_sent IS NULL AND b.${k} >= ? AND b.${k} <= ? ORDER BY b.${k} LIMIT ?`).bind(today, addDays(today, lead), left).all()).results;
    for (const r of rows) { const to = mailOf(await unseal(env, r.email)); let x = null; try { x = JSON.parse(await unseal(env, r.data)); } catch { /* unreadable */ }
      if (!(await env.DB.prepare(`UPDATE bought SET ${k}_sent=? WHERE account=? AND id=? AND ${k}_sent IS NULL RETURNING id`).bind(today, r.account, r.id).first()) || !to || !x) continue; // two runs at once: only one sends
      try { await send(env, to, words[k](x, r.d)); n++; left--; } catch (e) { await env.DB.prepare(`UPDATE bought SET ${k}_sent=NULL WHERE account=? AND id=?`).bind(r.account, r.id).run(); console.error("reminder:", String(e?.message).slice(0, 60)); return n; } } }
  return n;
}
