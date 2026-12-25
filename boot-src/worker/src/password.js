// A password, for people who would rather not wait for a code. It is an extra door: the email code and Google go on working.
// The password itself never leaves the person's phone. The phone turns it into a long key first (600,000 rounds, tied to their email) and sends
// only that. Here the key is scrambled again with a random salt and the engine's own secret, so a copy of the database opens nothing.
const enc = new TextEncoder(), OLD = 864e5, TABLE = "CREATE TABLE IF NOT EXISTS passwords (account TEXT PRIMARY KEY, salt TEXT NOT NULL, hash TEXT NOT NULL, made TEXT NOT NULL)";
const b64u = (b) => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const missing = (e) => /no such table/i.test(String(e?.message));
const KEY = /^[A-Za-z0-9_-]{43}$/; // 32 bytes, as the phone sends it
async function scramble(env, salt, key) { const k = await crypto.subtle.importKey("raw", enc.encode("pw|" + (env.PII_KEY || "")), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]); return b64u(await crypto.subtle.sign("HMAC", k, enc.encode(salt + "|" + key))); }
const same = (a, b) => { if (a.length !== b.length) return false; let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return d === 0; };
const row = async (env, id) => { try { return await env.DB.prepare("SELECT * FROM passwords WHERE account = ?").bind(id).first(); } catch (e) { if (missing(e)) return null; throw e; } };

export const has = async (env, id) => !!(await row(env, id));
export async function drop(env, id) { try { await env.DB.prepare("DELETE FROM passwords WHERE account = ?").bind(id).run(); } catch (e) { if (!missing(e)) throw e; } }

/** True when this key opens this account. An account that isn't there, or has no password, takes the same work and the same time. */
export async function opens(env, id, key) {
  const r = id ? await row(env, id) : null, ok = KEY.test(String(key || "")), h = await scramble(env, r?.salt || "none", ok ? key : "none");
  return !!(ok && r && same(h, r.hash));
}
export async function keep(env, id, key) {
  if (!KEY.test(String(key || ""))) return false;
  const salt = b64u(crypto.getRandomValues(new Uint8Array(16))), h = await scramble(env, salt, key);
  await env.DB.prepare(TABLE).run();
  await env.DB.prepare("INSERT INTO passwords (account, salt, hash, made) VALUES (?,?,?,?) ON CONFLICT(account) DO UPDATE SET salt = excluded.salt, hash = excluded.hash, made = excluded.made").bind(id, salt, h, new Date().toISOString().slice(0, 10)).run();
  return true;
}
export const FRESH = OLD / 48; // half an hour: how long after signing in a first password can be set without asking again
