// Boot accounts. A person gives an email and a phone number and signs in with a passkey (the phone's own fingerprint,
// face or screen lock) or a one-time-shown recovery code. There is no password: only public keys and hashes are kept.
// Email and phone are never shown to anyone but their owner, never logged, and not yet proven by a code (verified = 0).
// Four product checks are free without an account; brand tools need a brand account.

export const FREE_CHECKS = 4;
const DAY_LIMIT = 60; // AI reads per account per day
const GUEST_LIMIT = 120; // checks a day without an account, per connection
const SESSION_DAYS = 180;
const ORIGINS = ["https://zeroingnow.com", "https://www.zeroingnow.com"];
const RP = "zeroingnow.com";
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
// 20 letters and digits without look-alikes, about 98 bits: safe to store as a plain hash
const makeCode = () => { const A = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"; let s = ""; while (s.length < 20) for (const b of crypto.getRandomValues(new Uint8Array(24))) if (b < 248 && s.length < 20) s += A[b % 31]; return s.match(/.{5}/g).join("-"); };
const cleanCode = (c) => String(c || "").toUpperCase().replace(/[^A-Z0-9]/g, "");

const site = (env) => ({ origins: env.TEST_ORIGIN ? [env.TEST_ORIGIN] : ORIGINS, rp: env.TEST_ORIGIN ? new URL(env.TEST_ORIGIN).hostname : RP });

async function bump(env, key, limit) { // counts per connection or account per day; true while under the limit
  const row = await env.DB.prepare("INSERT INTO ratelimit (day, ip, n) VALUES (?, ?, 1) ON CONFLICT(day, ip) DO UPDATE SET n = n + 1 RETURNING n").bind(today(), key).first();
  return (row?.n || 0) <= limit;
}
const ipKey = async (req, tag, env) => (await hash("ip" + today() + (env?.PII_KEY || ""), (req.headers.get("cf-connecting-ip") || "0") + "|" + tag)).slice(0, 24); // scrambled with the engine's secret, so the table can't be turned back into addresses

export async function challenge(env, req) {
  if (!(await bump(env, await ipKey(req, "ch", env), 300))) return { error: "Too many tries from this connection today." };
  const c = random(32);
  await env.DB.prepare("DELETE FROM challenges WHERE created < ?").bind(Date.now() - 600000).run();
  await env.DB.prepare("DELETE FROM ratelimit WHERE day < ?").bind(new Date(Date.now() - 2 * 864e5).toISOString().slice(0, 10)).run(); // connection counts are kept two days at most
  await env.DB.prepare("DELETE FROM freeuse WHERE day < ?").bind(new Date(Date.now() - 180 * 864e5).toISOString().slice(0, 10)).run(); // and free-check counts six months
  await env.DB.prepare("INSERT INTO challenges (c, created) VALUES (?, ?)").bind(c, Date.now()).run();
  return { challenge: c, rp: site(env).rp };
}

// Common checks on what the browser signed: right action, our own unused challenge, our own site, person present.
async function ceremony(env, cred, type) {
  const clientData = unb64u(cred.clientDataJSON), auth = unb64u(cred.authenticatorData);
  const cd = JSON.parse(new TextDecoder().decode(clientData)), s = site(env);
  if (cd.type !== type || !s.origins.includes(cd.origin)) throw new Error("That sign-in didn't come from Boot.");
  const used = await env.DB.prepare("DELETE FROM challenges WHERE c = ? AND created > ? RETURNING c").bind(String(cd.challenge), Date.now() - 600000).first();
  if (!used) throw new Error("That took too long. Try again.");
  if (auth.length < 37 || !sameBytes(auth.slice(0, 32), await sha(s.rp)) || !(auth[32] & 1)) throw new Error("That sign-in didn't come from Boot.");
  return { clientData, auth };
}

const ALG = { "-7": { name: "ECDSA", namedCurve: "P-256", hash: "SHA-256" }, "-257": { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" } };
const importKey = (spki, alg) => crypto.subtle.importKey("spki", unb64u(spki), ALG[alg], false, ["verify"]);
function derToRaw(sig) { // ECDSA signatures arrive as DER; WebCrypto wants r and s side by side
  let i = 2; if (sig[1] & 0x80) i += sig[1] & 0x7f;
  const part = () => { if (sig[i++] !== 2) throw new Error("bad signature"); const n = sig[i++]; const v = sig.slice(i, i + n); i += n; const t = v[0] === 0 ? v.slice(1) : v; if (t.length > 32) throw new Error("bad signature"); const o = new Uint8Array(32); o.set(t, 32 - t.length); return o; };
  const r = part(), s = part(), out = new Uint8Array(64); out.set(r, 0); out.set(s, 32); return out;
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
const view = (a) => ({ kind: a.kind, name: a.name || "", site: a.site || "", since: a.created.slice(0, 10), email: a.email || "", phone: a.phone || "", news: !!a.news, ...(a.staff ? { staff: true } : {}) });
const KINDS = new Set(["shopper", "brand", "creator", "maker"]);

// An email and a phone number, tidied. Indian numbers can be typed as 10 digits; others need their country code.
export function contact(b) {
  const email = String(b.email || "").trim().toLowerCase();
  if (email.length > 200 || !/^[^\s@<>"',;:]+@[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}$/.test(email)) return { error: "Check your email address, e.g. name@example.com" };
  const raw = String(b.phone || "").trim(), d = raw.replace(/\D/g, ""), india = d.replace(/^(?:0091|91|0)(?=[6-9]\d{9}$)/, "");
  const phone = /^[6-9]\d{9}$/.test(india) && (!raw.startsWith("+") || d.startsWith("91")) ? "+91" + india : raw.startsWith("+") && !d.startsWith("91") && d.length >= 8 && d.length <= 15 ? "+" + d : "";
  return phone ? { email, phone } : { error: "Check your phone number. Indian numbers have 10 digits; for others, start with + and the country code." };
}

export async function create(env, req, b) {
  const kind = KINDS.has(b.kind) ? b.kind : "shopper", web = hostOf(b.site || "");
  if (b.agree !== true) return { error: "Tick the box to say you're 18 or older and have read what we keep." };
  if (kind === "brand" && (!tidy(b.name, 60) || !web)) return { error: "Give your brand's name and website, e.g. yourbrand.in" };
  const c = contact(b); if (c.error) return c;
  if (!(await bump(env, await ipKey(req, "new", env), 40))) return { error: "Too many new accounts from this connection today. Try again tomorrow." };
  const id = random(16), code = makeCode();
  let key = null;
  if (b.cred) {
    await ceremony(env, b.cred, "webauthn.create");
    const alg = String(b.cred.alg);
    if (!ALG[alg] || !b.cred.id || String(b.cred.id).length > 1400) return { error: "This phone's passkey type isn't supported. Use a recovery code instead." };
    await importKey(b.cred.publicKey, alg); // refuse anything that isn't a real key
    if (await env.DB.prepare("SELECT cred FROM passkeys WHERE cred = ?").bind(b.cred.id).first()) return { error: "This passkey already has an account. Sign in instead." };
    key = [String(b.cred.id), b.cred.publicKey, alg];
  }
  await env.DB.prepare("INSERT INTO accounts (id, kind, name, site, code_hash, created, seen, email, phone, news) VALUES (?,?,?,?,?,?,?,?,?,?)").bind(id, kind, tidy(b.name, 60), kind === "brand" ? web : "", await hash("c", cleanCode(code)), now(), today(), await seal(env, c.email), await seal(env, c.phone), b.news === true ? 1 : 0).run();
  if (key) await env.DB.prepare("INSERT INTO passkeys (cred, account, pub, alg, created) VALUES (?,?,?,?,?)").bind(key[0], id, key[1], key[2], now()).run();
  return { token: await open(env, id), code, account: view({ kind, name: tidy(b.name, 60), site: kind === "brand" ? web : "", created: now(), ...c, news: b.news === true }) };
}

export async function login(env, req, b) {
  if (!(await bump(env, await ipKey(req, "in", env), 100))) return { error: "Too many tries from this connection today." };
  let id = "";
  if (b.code) {
    const row = await env.DB.prepare("SELECT id FROM accounts WHERE code_hash = ?").bind(await hash("c", cleanCode(b.code))).first();
    if (!row) return { error: "That code doesn't match an account. Check it and try again." };
    id = row.id;
  } else {
    const c = b.cred || {}, { clientData, auth } = await ceremony(env, c, "webauthn.get");
    const row = await env.DB.prepare("SELECT account, pub, alg FROM passkeys WHERE cred = ?").bind(String(c.id)).first();
    if (!row) return { error: "There's no Boot account for that passkey yet. Create one." };
    const signed = new Uint8Array([...auth, ...await sha(clientData)]), sig = unb64u(c.signature), alg = String(row.alg);
    const ok = await crypto.subtle.verify(ALG[alg], await importKey(row.pub, alg), alg === "-7" ? derToRaw(sig) : sig, signed);
    if (!ok) return { error: "That sign-in didn't check out. Try again." };
    id = row.account;
  }
  const a = await opened(env, await env.DB.prepare("SELECT * FROM accounts WHERE id = ?").bind(id).first());
  return a ? { token: await open(env, id), account: view(a) } : { error: "That account was deleted." };
}

export async function who(env, token) {
  if (!env.DB || !token || String(token).length < 20) return null;
  return opened(env, await env.DB.prepare("SELECT a.* FROM sessions s JOIN accounts a ON a.id = s.account WHERE s.hash = ? AND s.expires > ?").bind(await hash("s", token), Date.now()).first());
}

export async function me(env, b) {
  const a = await who(env, b.token);
  if (a) return { account: view(a) };
  const n = b.device ? (await env.DB.prepare("SELECT n FROM freeuse WHERE device = ?").bind(await hash("d", b.device)).first())?.n || 0 : 0;
  return { account: null, free_left: Math.max(0, FREE_CHECKS - n) };
}

export async function update(env, b) {
  const a = await who(env, b.token); if (!a) return { error: "Sign in first.", need: "account" };
  const kind = b.kind === "brand" || a.kind === "brand" ? "brand" : KINDS.has(b.kind) ? b.kind : a.kind, name = tidy(b.name ?? a.name, 60), web = hostOf(b.site || a.site || "");
  if (kind === "brand" && (!name || !web)) return { error: "Give your brand's name and website, e.g. yourbrand.in" };
  let c = { email: a.email, phone: a.phone }; if (b.email !== undefined || b.phone !== undefined) { c = contact({ email: b.email ?? a.email, phone: b.phone ?? a.phone }); if (c.error) return c; }
  const news = b.news === undefined ? a.news || 0 : b.news === true ? 1 : 0;
  await env.DB.prepare("UPDATE accounts SET kind=?, name=?, site=?, email=?, phone=?, news=? WHERE id=?").bind(kind, name, kind === "brand" ? web : "", await seal(env, c.email), await seal(env, c.phone), news, a.id).run();
  return { account: view({ ...a, kind, name, site: kind === "brand" ? web : "", ...c, news }) };
}

export async function logout(env, b) {
  if (b.all === true) { const a = await who(env, b.token); if (a) await env.DB.prepare("DELETE FROM sessions WHERE account = ?").bind(a.id).run(); return { ok: true, all: true }; } // a lost phone: every device signs in again
  await env.DB.prepare("DELETE FROM sessions WHERE hash = ?").bind(await hash("s", String(b.token || ""))).run();
  return { ok: true };
}

export async function remove(env, b) {
  const a = await who(env, b.token); if (!a) return { error: "Sign in first.", need: "account" };
  for (const q of ["DELETE FROM replies WHERE account=?", "DELETE FROM replies WHERE ask IN (SELECT id FROM asks WHERE account=?)", "DELETE FROM asks WHERE account=?", "DELETE FROM marks WHERE account=?", "DELETE FROM quotes WHERE workshop=?", "DELETE FROM quotes WHERE job IN (SELECT id FROM jobs WHERE account=?)", "DELETE FROM jobs WHERE account=?", "DELETE FROM workshops WHERE account=?", "DELETE FROM interest WHERE creator=?", "DELETE FROM interest WHERE brief IN (SELECT id FROM briefs WHERE account=?)", "DELETE FROM briefs WHERE account=?", "DELETE FROM creators WHERE account=?", "DELETE FROM sessions WHERE account=?", "DELETE FROM passkeys WHERE account=?", "DELETE FROM accounts WHERE id=?"]) await env.DB.prepare(q).bind(a.id).run();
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
