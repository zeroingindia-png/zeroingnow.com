// The Wednesday letter. A person asks for it, gets one email with a link, and is on the list only after pressing "Yes" on the page it opens.
// The email is kept scrambled, as in accounts.js. Whoever stops it is deleted, not marked. We don't track who opens a letter.
// The letter itself is written on the site (letter/next.json). It leaves only on its own date or the two days after, and only when a person at Zeroing has set approved to true.
import { seal, unseal, mailOf } from "./accounts.js";
import { canMail, send } from "./mail.js";
import { tooMany } from "./guard.js";

const NEXT = "https://zeroingnow.com/letter/next.json", PAGE = "https://zeroingnow.com/letter/";
const EACH = 20, DAYS = 3, aday = (env) => (env.BREVO_KEY ? 80 : 50); // the free mail plan sends 100 a day, and sign-in codes need their share
const enc = new TextEncoder(), now = () => new Date().toISOString(), ago = (d) => new Date(Date.now() - d * 864e5).toISOString();
const sha = async (t) => btoa(String.fromCharCode(...new Uint8Array(await crypto.subtle.digest("SHA-256", enc.encode(t))))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const idOf = (env, mail) => sha("reader|" + (env.PII_KEY || "") + "|" + mail);
const sign = async (env, what, id) => id + "." + (await sha([what, id, env.PII_KEY || ""].join("|"))).slice(0, 32);
const read = async (env, what, token) => { const [id] = String(token || "").split("."); return /^[\w-]{43}$/.test(id) && (await sign(env, what, id)) === String(token) ? id : ""; };
let ready = null; const table = async (env) => { if (ready === env.DB) return; await env.DB.prepare("CREATE TABLE IF NOT EXISTS readers (id TEXT PRIMARY KEY, email TEXT NOT NULL, state TEXT NOT NULL DEFAULT 'asked', asked TEXT NOT NULL, tries INTEGER NOT NULL DEFAULT 1, joined TEXT, last TEXT)").run(); ready = env.DB; };
const india = (t = Date.now()) => new Date(t + 5.5 * 36e5).toISOString().slice(0, 10);

const HELLO = "We have sent you an email. Open it and press the button, and the letter is yours on Wednesday.";
export async function join(env, req, b) {
  const mail = mailOf(b.email); if (!mail) return { error: "Enter an email address like name@example.com." };
  if (b.agree !== true) return { error: "Ask for the letter with the button on the page, so we know it is you." };
  if (!canMail(env) || !env.PII_KEY) return { off: true, error: "Email isn't switched on here yet." };
  if (await tooMany(env, req, "letter", 8)) return { error: "That's a lot for one day from this connection. Try again tomorrow." };
  await table(env); const id = await idOf(env, mail), had = await env.DB.prepare("SELECT state, asked, tries FROM readers WHERE id=?").bind(id).first();
  if (had?.state === "on") return { asked: true, say: HELLO }; // the same answer, so nobody can look people up
  if (had && had.asked > ago(1) && had.tries >= 3) return { asked: true, say: HELLO };
  await env.DB.prepare("INSERT INTO readers (id, email, asked) VALUES (?,?,?) ON CONFLICT(id) DO UPDATE SET tries = CASE WHEN asked > ? THEN tries + 1 ELSE 1 END, asked = excluded.asked").bind(id, await seal(env, mail), now(), ago(1)).run();
  const link = PAGE + "?yes=" + (await sign(env, "yes", id));
  try { await send(env, mail, { subject: "Do you want the Wednesday letter?", reply: true,
    text: `Hello,\n\nSomebody, we hope you, asked for the Zeroing letter at this address.\n\nIt comes on Wednesdays. One number, one useful thing, one thing made in India, one question.\n\nPress yes here: ${link}\n\nIf it wasn't you, do nothing. We won't write again, and we delete the address after a week.\n\nZeroing`,
    html: `<div style="font:16px/1.6 Arial,sans-serif;color:#24211d;max-width:480px"><p>Hello,</p><p>Somebody, we hope you, asked for the Zeroing letter at this address.</p><p>It comes on Wednesdays. One number, one useful thing, one thing made in India, one question.</p><p style="margin:26px 0"><a href="${link}" style="background:#24211d;color:#fff;text-decoration:none;padding:14px 26px;border-radius:99px;display:inline-block">Yes, send it to me</a></p><p style="color:#6b655c">If it wasn't you, do nothing. We won't write again, and we delete the address after a week.</p><p>Zeroing</p></div>` }); }
  catch (e) { console.error("letter:", String(e?.message).slice(0, 60)); await env.DB.prepare("UPDATE readers SET tries = MAX(tries - 1, 0) WHERE id=?").bind(id).run().catch(() => {}); return { off: true, error: "Our mail is full right now. Try again tomorrow." }; } // the website then sends the wish to our own inbox, so it is not lost
  return { asked: true, say: HELLO };
}
export async function yes(env, token) { await table(env); const id = await read(env, "yes", token); if (!id) return { error: "This link isn't complete. Copy the whole of it from the email." };
  const r = await env.DB.prepare("UPDATE readers SET state='on', joined=COALESCE(joined, ?) WHERE id=? RETURNING id").bind(now(), id).first(); return r ? { on: true } : { error: "This link is more than a week old. Ask for the letter again." }; }
export async function stop(env, token) { await table(env); const id = await read(env, "stop", token); if (!id) return { error: "This link isn't complete. Copy the whole of it from the letter." }; await env.DB.prepare("DELETE FROM readers WHERE id=?").bind(id).run(); return { off: true }; }
export async function forget(env, mail) { await table(env); if (mailOf(mail)) await env.DB.prepare("DELETE FROM readers WHERE id=?").bind(await idOf(env, mailOf(mail))).run(); }

const letter = async (env) => { if (env.TEST_LETTER) return env.TEST_LETTER; const r = await fetch(NEXT, { signal: AbortSignal.timeout(8000), cf: { cacheTtl: 0 } }); return r.ok ? r.json() : null; };
// Called every hour. Between 9 in the morning and 7 in the evening, Indian time.
export async function post(env, at = Date.now()) {
  if (!env.DB || !env.PII_KEY || !canMail(env)) return 0;
  await table(env); await env.DB.prepare("DELETE FROM readers WHERE state='asked' AND asked < ?").bind(ago(7)).run(); // every hour of every day: the privacy page promises a week
  const hour = new Date(at + 5.5 * 36e5).getUTCHours(), day = new Date(at + 5.5 * 36e5).getUTCDay(); if (hour < 9 || hour > 18 || day < 3 || day > 5) return 0;
  if (!(await env.DB.prepare("SELECT 1 x FROM readers WHERE state='on' LIMIT 1").first())) return 0;
  const l = await letter(env).catch(() => null), days = l && /^\d{4}-\d\d-\d\d$/.test(l.date) ? (Date.parse(india(at)) - Date.parse(l.date)) / 864e5 : -1;
  if (!l || l.approved !== true || days < 0 || days >= DAYS || !l.subject || !l.html?.includes("{{stop}}") || !l.text?.includes("{{stop}}")) return 0;
  const sent = (await env.DB.prepare("SELECT COUNT(*) n FROM readers WHERE last LIKE ?").bind(l.date + "|" + india(at) + "%").first()).n, left = Math.min(EACH, aday(env) - sent); if (left <= 0) return 0;
  const list = (await env.DB.prepare("SELECT id, email, last FROM readers WHERE state='on' AND (last IS NULL OR last < ?) ORDER BY joined LIMIT ?").bind(l.date, left).all()).results, no = []; let n = 0;
  for (const r of list) {
    if (!(await env.DB.prepare("UPDATE readers SET last=? WHERE id=? AND (last IS NULL OR last < ?) RETURNING id").bind(l.date + "|" + india(at), r.id, l.date).first())) continue; // two runs at once: only one sends
    const to = mailOf(await unseal(env, r.email)); if (!to) continue; const t = await sign(env, "stop", r.id), fill = (x) => x.replaceAll("{{stop}}", PAGE + "?stop=" + t);
    try { await send(env, to, { subject: l.subject, text: fill(l.text), html: fill(l.html), reply: true, once: l.date + "-" + r.id, headers: { "List-Unsubscribe": `<https://zeroing-boot.zeroingindia.workers.dev/api/letter/stop?t=${t}>`, "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" } }); n++; }
    catch (e) { if (/mail 4(00|22)\b/.test(e?.message)) { no.push(r); continue; } // that address can't be written to: the others still get theirs
      await env.DB.prepare("UPDATE readers SET last=? WHERE id=?").bind(r.last, r.id).run(); console.error("letter:", String(e?.message).slice(0, 60)); break; } // mail is full or down: the rest go next hour
  }
  // Everyone refused means the fault is ours, not theirs: nobody is marked, and the next hour tries again.
  if (no.length) { console.error("letter: refused", no.length); if (!n && no.length > 1) for (const r of no) await env.DB.prepare("UPDATE readers SET last=? WHERE id=?").bind(r.last, r.id).run(); }
  return n;
}
