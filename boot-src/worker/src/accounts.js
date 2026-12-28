// Boot accounts. A person signs in with a code sent to their email, with Google, or with a password if they choose to set one (password.js).
// An email and a phone number are kept so Zeroing can reach the person about their account. They are never public and never logged.
// Someone at Zeroing can open them for one item on the desk (desk.js), and each opening is written down. Four product checks are free without an account; brand tools need a brand account.

import * as pass from "./password.js";
import { forget as forgetListings } from "./listings.js";
import { forget as forgetWords } from "./desk.js";
import { forget as forgetReader } from "./letter.js";
import { canMail, send } from "./mail.js";
import { instaOf, ipOf, social } from "./guard.js";
export { canMail };

export const FREE_CHECKS = 4;
const DAY_LIMIT = 60; // AI reads per account per day
const GUEST_LIMIT = 120; // checks a day without an account, per connection
const SESSION_DAYS = 180;
const enc = new TextEncoder();

const now = () => new Date().toISOString();
const today = () => now().slice(0, 10);
const b64u = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const unb64u = (s) => { const t = String(s || "").replace(/-/g, "+").replace(/_/g, "/"); return Uint8Array.from(atob(t), (c) => c.charCodeAt(0)); };
const sha = async (x) => new Uint8Array(await crypto.subtle.digest("SHA-256", typeof x === "string" ? enc.encode(x) : x));
const hash = async (tag, v) => b64u(await sha(tag + "|" + v));
const random = (n) => b64u(crypto.getRandomValues(new Uint8Array(n)));
const sameBytes = (a, b) => { if (a.length !== b.length) return false; let d = 0; for (let i = 0; i < a.length; i++) d |= a[i] ^ b[i]; return d === 0; };
const tidy = (s, n) => String(s || "").replace(/[<>\u0000-\u001f]/g, "").trim().slice(0, n);
const hostOf = (u) => { try { const h = new URL(/^https?:/i.test(u) ? u : "https://" + u).hostname.replace(/^www\./, "").toLowerCase(); return h.includes(".") ? h : ""; } catch { return ""; } };


async function bump(env, key, limit) { // counts per connection or account per day; true while under the limit
  const row = await env.DB.prepare("INSERT INTO ratelimit (day, ip, n) VALUES (?, ?, 1) ON CONFLICT(day, ip) DO UPDATE SET n = n + 1 RETURNING n").bind(today(), key).first();
  return (row?.n || 0) <= limit;
}
const ipKey = async (req, tag, env) => (await hash("ip" + today() + (env?.PII_KEY || ""), ipOf(req) + "|" + tag)).slice(0, 24); // scrambled with the engine's secret, so the table can't be turned back into addresses

// ---------- the one-time code ----------
// A six-digit code goes to the person's email. It works once, for ten minutes, and allows five tries.
// The database keeps a scrambled form of the email and of the code, never the code itself.
const CODE_MIN = 10, TRIES = 5, PROOF_MIN = 30;
const mailKey = (env, email) => hash("e|" + (env.PII_KEY || ""), email);
async function mail(env, to, code) {
  const subject = `${code} is your sign-in code`;
  const text = `Your sign-in code is ${code}\n\nIt works for ${CODE_MIN} minutes, once. Nobody from Zeroing or Boot will ever ask you for it.\n\nIf you didn't ask for this, you can ignore it. Nothing has changed.\n\nZeroing`;
  const html = `<div style="font:16px/1.55 Arial,sans-serif;color:#1c1a17;max-width:440px"><p>Your sign-in code is</p><p style="font-size:34px;font-weight:700;letter-spacing:6px;margin:8px 0 16px">${code}</p><p>It works for ${CODE_MIN} minutes, once. Nobody from Zeroing or Boot will ever ask you for it.</p><p style="color:#6b655c">If you didn't ask for this, you can ignore it. Nothing has changed.</p><p>Zeroing</p></div>`;
  if (env.TEST_MAIL) return void env.TEST_MAIL(to, code);
  await send(env, to, { subject, text, html });
}
const OFF = "Codes by email aren't switched on yet. You can keep using Boot on the phone you're signed in on.";

// Asks for a code. The answer is the same whether or not the email has an account, so nobody can use it to look people up.
export async function code(env, req, b) {
  const email = mailOf(b.email); if (!email) return { error: "Check your email address, e.g. name@example.com" };
  if (!canMail(env)) return { error: OFF, off: true };
  const eh = await mailKey(env, email), t = Date.now(), slow = { error: "That's a lot of codes for one day. Try again tomorrow." };
  if (!(await bump(env, await ipKey(req, "code", env), 40))) return slow; // an office, a hostel or a phone network can share one connection, but one connection must never use up the day's mail; each email keeps its own limit below
  const last = await env.DB.prepare("SELECT created FROM otps WHERE eh = ?").bind(eh).first();
  if (last && t - last.created < 40000) return { error: "A code is on its way. Give it a minute, and look in spam too.", wait: Math.ceil((40000 - (t - last.created)) / 1000) };
  if (!(await bump(env, await ipKey(req, "code|" + eh, env), 8)) || !(await bump(env, "code:" + eh, 25))) return slow;
  let n; do { n = crypto.getRandomValues(new Uint32Array(1))[0]; } while (n >= 4294000000); const c = String(n % 1000000).padStart(6, "0");
  await env.DB.prepare("DELETE FROM otps WHERE created < ?").bind(t - 3600000).run();
  await env.DB.prepare("DELETE FROM ratelimit WHERE day < ?").bind(new Date(t - 2 * 864e5).toISOString().slice(0, 10)).run(); // connection counts are kept two days at most
  await env.DB.prepare("DELETE FROM freeuse WHERE day < ?").bind(new Date(t - 180 * 864e5).toISOString().slice(0, 10)).run(); // and free-check counts six months
  await env.DB.prepare("INSERT INTO otps (eh, code, tries, created, proof) VALUES (?,?,0,?,NULL) ON CONFLICT(eh) DO UPDATE SET code = excluded.code, tries = 0, created = excluded.created, proof = NULL").bind(eh, await hash("o|" + (env.PII_KEY || ""), eh + c), t).run();
  try { await mail(env, email, c); } catch (e) { await env.DB.prepare("DELETE FROM otps WHERE eh = ?").bind(eh).run(); return { error: /full/.test(e?.message) ? "So many people signed in today that our mail is full. Try again after 5:30 in the morning." : "Our mail is slow right now. Try again in a few minutes." }; }
  return { sent: true, minutes: CODE_MIN };
}

// Every account made before emails were looked up this way gets its scrambled email the first time someone signs in.
async function backfill(env) {
  const { results } = await env.DB.prepare("SELECT id, email FROM accounts WHERE eh IS NULL AND email IS NOT NULL AND email != '' LIMIT 300").all();
  for (const r of results) { const e = mailOf(await unseal(env, r.email)); if (e) await env.DB.prepare("UPDATE accounts SET eh = ? WHERE id = ?").bind(await mailKey(env, e), r.id).run(); }
}

// Checks the code. Someone with an account is signed in; someone new gets a short-lived proof that the email is theirs.
export async function enter(env, req, b) {
  const email = mailOf(b.email), c = String(b.code || "").replace(/\D/g, ""); if (!email || c.length !== 6) return { error: "Type the six numbers from the email." };
  if (!(await bump(env, await ipKey(req, "enter", env), 300))) return { error: "Too many tries from this connection today." };
  const eh = await mailKey(env, email), t = Date.now();
  const row = await env.DB.prepare("UPDATE otps SET tries = tries + 1 WHERE eh = ? AND tries < ? AND created > ? AND code != '' RETURNING code, tries").bind(eh, TRIES, t - CODE_MIN * 60000).first();
  if (!row) return { error: "That code has run out. Ask for a new one.", again: true };
  if (!sameBytes(enc.encode(row.code), enc.encode(await hash("o|" + (env.PII_KEY || ""), eh + c)))) return row.tries >= TRIES ? { error: "That code has run out. Ask for a new one.", again: true } : { error: "That's not the code in the email. Check it and try again." };
  const proof = random(24);
  const won = await env.DB.prepare("UPDATE otps SET code = '', proof = ?, created = ? WHERE eh = ? AND code = ? RETURNING eh").bind(await hash("p", proof), t, eh, row.code).first(); // a code opens one door, once
  if (!won) return { error: "That code has run out. Ask for a new one.", again: true };
  return letIn(env, eh, email, proof, b.change === true);
}
// The email is proven, by a code or by Google. Someone with an account goes in; someone new keeps the proof for the last step.
async function letIn(env, eh, email, proof, change, extra = {}) {
  await backfill(env);
  const a = change ? null : await opened(env, await env.DB.prepare("SELECT * FROM accounts WHERE eh IN (?, ?) ORDER BY verified DESC, seen DESC LIMIT 1").bind(eh, await hash("e|", email)).first()); // the second form is from before the engine had its key
  if (!a) return { proof, isnew: true, ...extra };
  await env.DB.prepare("DELETE FROM otps WHERE eh = ?").bind(eh).run();
  // the first proven sign-in ends any session opened before the email was proven, so nobody who typed your email can stay inside
  if (!a.verified) { await env.DB.prepare("DELETE FROM sessions WHERE account = ?").bind(a.id).run(); }
  await env.DB.prepare("UPDATE accounts SET verified = 1, eh = ?, email = ?, phone = ? WHERE id = ?").bind(eh, await seal(env, a.email), await seal(env, a.phone), a.id).run(); // an account from before the engine had its key is scrambled now
  return { token: await open(env, a.id), account: { ...view({ ...a, verified: 1 }), pass: await pass.has(env, a.id) } };
}
// "Continue with Google". Google hands the person a signed note saying whose email it is. We check the signature with Google's public keys,
// that the note was written for us, just now, and for this very attempt. No password, no secret of ours, and nothing else is asked of Google.
const GOOGLE = (env) => (/^[\w-]+\.apps\.googleusercontent\.com$/.test(env.GOOGLE_ID || "") && env.PII_KEY ? env.GOOGLE_ID : "");
let gkeys = null, gkeysAt = 0;
async function googleKey(kid) { for (let n = 0; n < 2; n++) { if (!gkeys || n || Date.now() - gkeysAt > 36e5) { const r = await fetch("https://www.googleapis.com/oauth2/v3/certs", { signal: AbortSignal.timeout(8000) }); if (!r.ok) throw new Error("google keys " + r.status); gkeys = (await r.json()).keys || []; gkeysAt = Date.now(); } const k = gkeys.find((x) => x.kid === kid && x.kty === "RSA"); if (k) return crypto.subtle.importKey("jwk", { kty: k.kty, n: k.n, e: k.e, alg: "RS256", ext: true }, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["verify"]); } return null; }
export async function google(env, req, b) {
  const id = GOOGLE(env), no = { error: "Google sign-in didn't work this time. Use a code by email instead." }; if (!id) return no;
  if (!(await bump(env, await ipKey(req, "google", env), 150))) return { error: "Too many tries from this connection today." };
  const p = String(b.note || "").split("."), nonce = String(b.nonce || ""); if (p.length !== 3 || p.join("").length > 6000 || nonce.length < 16) return no;
  let c; try {
    const read = (x) => JSON.parse(new TextDecoder().decode(unb64u(x))), head = read(p[0]); if (head.alg !== "RS256") return no;
    const key = await googleKey(head.kid); if (!key || !(await crypto.subtle.verify("RSASSA-PKCS1-v1_5", key, unb64u(p[2]), enc.encode(p[0] + "." + p[1])))) return no; c = read(p[1]);
  } catch { return no; }
  const t = Date.now() / 1000; if (c.aud !== id || !["accounts.google.com", "https://accounts.google.com"].includes(c.iss) || !(c.exp > t) || !(c.iat < t + 300) || c.nonce !== nonce) return no;
  const email = mailOf(c.email); if (!email || c.email_verified !== true) return no;
  if (!/@gmail\.com$/.test(email) && !c.hd) return { error: "Google can't vouch for that address. Use a code by email instead.", email }; // Google's own advice: it is sure only of Gmail and Workspace addresses
  if (!(await env.DB.prepare("INSERT INTO ratelimit (day, ip, n) VALUES (?, ?, 1) ON CONFLICT(day, ip) DO NOTHING RETURNING n").bind(today(), "g:" + (await hash("g", p[2])).slice(0, 30)).first())) return no; // each note opens the door once
  const eh = await mailKey(env, email), proof = random(24);
  await env.DB.prepare("INSERT INTO otps (eh, code, tries, created, proof) VALUES (?,'',0,?,?) ON CONFLICT(eh) DO UPDATE SET code = '', tries = 0, created = excluded.created, proof = excluded.proof").bind(eh, Date.now(), await hash("p", proof)).run();
  return letIn(env, eh, email, proof, false, { email, name: tidy(c.given_name || c.name, 40) });
}
// The proven account behind an email, if there is one.
const owner = async (env, eh, email) => opened(env, await env.DB.prepare("SELECT * FROM accounts WHERE eh IN (?, ?) AND verified = 1 ORDER BY seen DESC LIMIT 1").bind(eh, await hash("e|", email)).first());
async function proven(env, email, proof) {
  if (!proof) return false; const eh = await mailKey(env, email);
  return !!(await env.DB.prepare("DELETE FROM otps WHERE eh = ? AND proof = ? AND created > ? RETURNING eh").bind(eh, await hash("p", String(proof)), Date.now() - PROOF_MIN * 60000).first());
}

async function open(env, account) {
  const token = random(32), t = Date.now();
  await env.DB.prepare("DELETE FROM sessions WHERE expires < ?").bind(t).run();
  await env.DB.prepare("INSERT INTO sessions (hash, account, expires) VALUES (?,?,?)").bind(await hash("s", token), account, t + SESSION_DAYS * 86400000).run();
  await env.DB.prepare("UPDATE accounts SET seen = ? WHERE id = ?").bind(today(), account).run();
  return token;
}
// Email and phone are encrypted before they are written, when the engine has its key (secret PII_KEY, kept outside the database).
// A copy of the database alone then shows no contact details. Rows written before the key existed are still read as they are.
const piiKey = async (env) => crypto.subtle.importKey("raw", await sha("pii|" + env.PII_KEY), "AES-GCM", false, ["encrypt", "decrypt"]);
export async function seal(env, v) { if (!env.PII_KEY || !v) return v || ""; const iv = crypto.getRandomValues(new Uint8Array(12)), c = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, await piiKey(env), enc.encode(v))); return "e1." + b64u(iv) + "." + b64u(c); }
export async function unseal(env, v) { if (!String(v || "").startsWith("e1.")) return v || ""; try { const [, iv, c] = v.split("."); return new TextDecoder().decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv: unb64u(iv) }, await piiKey(env), unb64u(c))); } catch { return ""; } }
const opened = async (env, a) => (a ? { ...a, email: await unseal(env, a.email), phone: await unseal(env, a.phone) } : a);
const view = (a) => ({ kind: a.kind, name: a.name || "", site: a.site || "", since: a.created.slice(0, 10), email: a.email || "", phone: a.phone || "", news: !!a.news, proven: !!a.verified, ...(a.staff ? { staff: true } : {}) });
const KINDS = new Set(["shopper", "brand", "creator", "maker"]);

export function mailOf(v) { const e = String(v || "").trim().toLowerCase(); return e.length <= 200 && /^[^\s@<>"',;:]+@[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}$/.test(e) ? e : ""; }
// Indian numbers can be typed as 10 digits; others need their country code.
export function phoneOf(v) {
  const raw = String(v || "").trim(), d = raw.replace(/\D/g, ""), india = d.replace(/^(?:0091|91|0)(?=[6-9]\d{9}$)/, "");
  return /^[6-9]\d{9}$/.test(india) && (!raw.startsWith("+") || d.startsWith("91")) ? "+91" + india : raw.startsWith("+") && !d.startsWith("91") && d.length >= 8 && d.length <= 15 ? "+" + d : "";
}
// Where a brand is found: its own website, or its Instagram page kept as "@name". A page on a shared site is never kept as if the site were theirs.
export const siteOf = (v) => { const at = instaOf(v), h = at ? "" : hostOf(v); return at ? "@" + at : social(h) ? "" : h; };
const BRAND = "Give your brand's name, and your website or Instagram, e.g. yourbrand.in or @yourbrand";
// An email and a phone number, tidied.
export function contact(b) {
  const email = mailOf(b.email); if (!email) return { error: "Check your email address, e.g. name@example.com" };
  if (b.nophone && !String(b.phone || "").trim()) return { email, phone: "" }; // someone who only shops can leave it out
  const phone = phoneOf(b.phone);
  return phone ? { email, phone } : { error: "Check your phone number. Indian numbers have 10 digits; for others, start with + and the country code." };
}

export async function create(env, req, b) {
  const kind = KINDS.has(b.kind) ? b.kind : "shopper", web = siteOf(b.site);
  if (b.agree !== true) return { error: "Tick the box to say you're 18 or older and have read what we keep." };
  if (kind === "brand" && (!tidy(b.name, 60) || !web)) return { error: BRAND };
  const c = contact({ ...b, nophone: kind === "shopper" && b.app === "zeroing" }); if (c.error) return c;
  if (!(await bump(env, await ipKey(req, "new", env), 150))) return { error: "Too many new accounts from this connection today. Try again tomorrow." };
  const ok = canMail(env) ? await proven(env, c.email, b.proof) : false;
  if (canMail(env) && !ok) return { error: "Ask for a new code first, so we know the email is yours.", again: true };
  const id = random(16), eh = await mailKey(env, c.email);
  // the email already has an account (a second phone, or a second press): go into that one, never make a twin
  const twin = ok ? await owner(env, eh, c.email) : null; if (twin) return { token: await open(env, twin.id), account: view(twin) };
  await env.DB.prepare("INSERT INTO accounts (id, kind, name, site, code_hash, created, seen, email, phone, news, eh, verified) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)").bind(id, kind, tidy(b.name, 60), kind === "brand" ? web : "", "none:" + id, now(), today(), await seal(env, c.email), await seal(env, c.phone), b.news === true ? 1 : 0, eh, ok ? 1 : 0).run();
  return { token: await open(env, id), account: view({ kind, name: tidy(b.name, 60), site: kind === "brand" ? web : "", created: now(), ...c, news: b.news === true, verified: ok }) };
}

export async function who(env, token) {
  if (!env.DB || !token || String(token).length < 20) return null;
  return opened(env, await env.DB.prepare("SELECT a.* FROM sessions s JOIN accounts a ON a.id = s.account WHERE s.hash = ? AND s.expires > ?").bind(await hash("s", token), Date.now()).first());
}

export async function me(env, b) {
  const a = await who(env, b.token);
  if (a) return { account: { ...view(a), pass: await pass.has(env, a.id) }, codes: canMail(env), google: GOOGLE(env) };
  const n = b.device ? (await env.DB.prepare("SELECT n FROM freeuse WHERE device = ?").bind(await hash("d", b.device)).first())?.n || 0 : 0;
  return { account: null, codes: canMail(env), google: GOOGLE(env), ...(canMail(env) ? {} : { has: { lock: !!env.PII_KEY, mail: !!(env.RESEND_KEY || env.BREVO_KEY) } }), free_left: Math.max(0, FREE_CHECKS - n) };
}

export async function update(env, b) {
  const a = await who(env, b.token); if (!a) return { error: "Sign in first.", need: "account" };
  const kind = b.kind === "brand" || a.kind === "brand" ? "brand" : KINDS.has(b.kind) ? b.kind : a.kind, name = tidy(b.name ?? a.name, 60), web = b.site ? siteOf(b.site) : a.site || "";
  if (kind === "brand" && (!name || !web)) return { error: BRAND };
  let c = { email: a.email, phone: a.phone }; if (b.email !== undefined || b.phone !== undefined) { c = contact({ email: b.email ?? a.email, phone: b.phone ?? a.phone, nophone: a.kind === "shopper" && !a.phone && kind === "shopper" }); if (c.error) return c; }
  const moved = c.email !== a.email; let ver = a.verified || 0;
  if (moved && canMail(env)) { if (!(await proven(env, c.email, b.proof))) return { error: "We'll send a code to the new email first.", need: "code" };
    const other = await owner(env, await mailKey(env, c.email), c.email); if (other && other.id !== a.id) return { error: "That email already has its own account. Sign in with it, or use a different email here." }; ver = 1; } else if (moved) ver = 0;
  const news = b.news === undefined ? a.news || 0 : b.news === true ? 1 : 0;
  await env.DB.prepare("UPDATE accounts SET kind=?, name=?, site=?, email=?, phone=?, news=?, eh=?, verified=? WHERE id=?").bind(kind, name, kind === "brand" ? web : "", await seal(env, c.email), await seal(env, c.phone), news, await mailKey(env, c.email), ver, a.id).run();
  if (moved) await pass.drop(env, a.id); // the password is tied to the email it was made with
  return { account: { ...view({ ...a, kind, name, site: kind === "brand" ? web : "", ...c, news, verified: ver }), pass: await pass.has(env, a.id) } };
}

// ---------- a password, for people who want one ----------
const NOPE = { error: "That email and password don't match. Try again, or use a code by email." }; // the same words whether or not the email has an account
export async function login(env, req, b) {
  const email = mailOf(b.email); if (!email) return { error: "Check your email address, e.g. name@example.com" };
  const eh = await mailKey(env, email), slow = { error: "Too many tries for today. Use a code by email instead.", slow: true };
  if (!(await bump(env, await ipKey(req, "pw", env), 80)) || !(await bump(env, await ipKey(req, "pw|" + eh, env), 12)) || !(await bump(env, "pw:" + eh.slice(0, 30), 60))) return slow;
  const a = await owner(env, eh, email); if (!(await pass.opens(env, a?.id, b.key))) return NOPE;
  return { token: await open(env, a.id), account: { ...view(a), pass: true } };
}
// Set, change or take away a password. Someone who has just signed in can set one straight away. Later it takes the old password or a code by email,
// so a phone left open on a table can't be used to lock its owner out. Every other phone has to sign in again.
export async function password(env, req, b) {
  const a = await who(env, b.token); if (!a) return { error: "Sign in first.", need: "account" };
  if (!a.verified || !canMail(env)) return { error: "Check your email first, then set a password.", need: "code" };
  if (!(await bump(env, "pwset:" + a.id, 12))) return { error: "Too many tries for today. Try again tomorrow." };
  const mine = await hash("s", String(b.token)), s = await env.DB.prepare("SELECT expires FROM sessions WHERE hash = ?").bind(mine).first(), had = await pass.has(env, a.id);
  const fresh = !had && s && s.expires - Date.now() > SESSION_DAYS * 864e5 - pass.FRESH;
  if (!fresh && !(b.old && await pass.opens(env, a.id, b.old)) && !(await proven(env, a.email, b.proof))) return b.old ? { error: "That's not your password now. Try again, or use a code by email." } : { error: "We'll send a code to your email first.", need: "code" };
  if (b.off === true) await pass.drop(env, a.id); else if (!(await pass.keep(env, a.id, b.key))) return { error: "That didn't work. Try again." };
  await env.DB.prepare("DELETE FROM sessions WHERE account = ? AND hash != ?").bind(a.id, mine).run();
  const what = b.off === true ? "taken off" : had ? "changed" : "set";
  await send(env, a.email, { subject: `Your password was ${what}`, text: `Hello,\n\nThe password on your Zeroing and Boot account was just ${what}.\n\nIf that was you, there is nothing to do. If it wasn't, sign in with a code by email, open You and set a new password. Every other phone has been signed out.\n\nZeroing` }).catch(() => {});
  return { ok: true, account: { ...view(a), pass: b.off !== true } };
}

export async function logout(env, b) {
  if (b.all === true) { const a = await who(env, b.token); if (a) await env.DB.prepare("DELETE FROM sessions WHERE account = ?").bind(a.id).run(); return { ok: true, all: true }; } // a lost phone: every device signs in again
  await env.DB.prepare("DELETE FROM sessions WHERE hash = ?").bind(await hash("s", String(b.token || ""))).run();
  return { ok: true };
}

export async function remove(env, b) {
  const a = await who(env, b.token); if (!a) return { error: "Sign in first.", need: "account" };
  await pass.drop(env, a.id);
  await forgetListings(env, a.id); await forgetWords(env, a); await forgetReader(env, a.email).catch(() => {});
  await env.DB.prepare("DELETE FROM plists WHERE account=?").bind(a.id).run().catch(() => {}); // the table arrives with the first shared list
  await (await import("./bought.js")).drop(env, a.id); // what they bought, and the dates
  await (await import("./khata.js")).drop(env, a.email).catch(() => {}); // the pages they wrote for India khata, live or not
  try { await env.DB.prepare("DELETE FROM yours WHERE account=?").bind(a.id).run(); } catch (e) { if (!/no such table/i.test(String(e?.message))) throw e; } // what they told the Zeroing app; the table arrives with the first answer
  for (const q of ["DELETE FROM replies WHERE account=?", "DELETE FROM replies WHERE ask IN (SELECT id FROM asks WHERE account=?)", "DELETE FROM asks WHERE account=?", "DELETE FROM marks WHERE account=?", "DELETE FROM quotes WHERE workshop=?", "DELETE FROM quotes WHERE job IN (SELECT id FROM jobs WHERE account=?)", "DELETE FROM jobs WHERE account=?", "DELETE FROM workshops WHERE account=?", "DELETE FROM interest WHERE creator=?", "DELETE FROM interest WHERE brief IN (SELECT id FROM briefs WHERE account=?)", "DELETE FROM briefs WHERE account=?", "DELETE FROM creators WHERE account=?", "DELETE FROM sessions WHERE account=?", "DELETE FROM otps WHERE eh = (SELECT eh FROM accounts WHERE id=?)", "DELETE FROM accounts WHERE id=?"]) await env.DB.prepare(q).bind(a.id).run();
  return { deleted: true };
}

// Who may run this? Returns { ok, spend } or { refuse }. spend() is called only after a read that worked,
// so a shop that blocks reading never costs someone a free check.
export async function gate(env, req, b, role) {
  const free = { ok: true, spend: async () => {} };
  if (!env.DB) return free;
  const a = await who(env, b.token);
  if (a) {
    if (role === "brand" && a.kind !== "brand") return { refuse: { error: "This tool is for brands. Add your brand to your account to use it.", need: "brand" } };
    if (!(await bump(env, await ipKey(req, "acctip", env), 240))) return { refuse: { error: "That's a lot of reading from one connection today. Try again tomorrow." } }; // many accounts from one place share one ceiling
    if (!(await bump(env, "acct:" + a.id, DAY_LIMIT))) return { refuse: { error: "You've reached today's limit. It resets tomorrow." } };
    return free;
  }
  if (role === "brand") return { refuse: { error: "This tool is for brands. Create a free brand account to use it.", need: "brand" } };
  // no device id (another app calling the engine): count the connection for today instead
  const device = String(b.device || "").length >= 16 ? await hash("d", b.device) : "ip:" + await ipKey(req, "free", env);
  // a new device id is easy to invent, so the connection has a daily ceiling too: high enough for a shared mobile network, low enough that no one can use up everyone's checks
  if (!(await bump(env, await ipKey(req, "guest", env), GUEST_LIMIT))) return { refuse: { error: "Too many free checks from this connection today. Create a free account to keep checking.", need: "account" } };
  const n = (await env.DB.prepare("SELECT n FROM freeuse WHERE device = ?").bind(device).first())?.n || 0;
  if (n >= FREE_CHECKS) return { refuse: { error: `You've used your ${FREE_CHECKS} free checks. Create a free account to keep checking.`, need: "account" } };
  return { ok: true, spend: async () => { await env.DB.prepare("INSERT INTO freeuse (device, n, day) VALUES (?, 1, ?) ON CONFLICT(device) DO UPDATE SET n = n + 1").bind(device, today()).run(); } };
}

export const mcpAllowed = async (env, req) => !env.DB || bump(env, await ipKey(req, "mcp", env), 500);
