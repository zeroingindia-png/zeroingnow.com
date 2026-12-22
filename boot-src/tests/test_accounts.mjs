// Accounts end to end against the real worker code and a real SQLite database, with a software passkey.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { webcrypto as wc } from "node:crypto";
import worker from "../worker/src/index.js";

const db = new DatabaseSync(":memory:"); db.exec(readFileSync(new URL("../worker/schema.sql", import.meta.url), "utf8"));
const DB = { prepare(sql) { const s = db.prepare(sql); let a = []; const o = { bind: (...x) => { a = x; return o; }, first: async () => s.get(...a) ?? null, all: async () => ({ results: s.all(...a) }), run: async () => ({ meta: { changes: s.run(...a).changes } }) }; return o; } };
const ORIGIN = "https://zeroingnow.com", env = { DB };
const PAGE = '<html lang="en"><head><title>Haldi gel</title></head><body><h1>Haldi gel</h1><p>' + "Made in India by Haldi Works, 12 MG Road, Pune. Net quantity 50 g. ".repeat(6) + "</p></body></html>";
globalThis.fetch = async (u) => (String(u).includes("blocked") ? new Response("no", { status: 403 }) : new Response(PAGE, { headers: { "content-type": "text/html" } }));
const post = async (path, body, ip = "1.1.1.1") => { const r = await worker.fetch(new Request("https://e.dev" + path, { method: "POST", headers: { "content-type": "application/json", "cf-connecting-ip": ip }, body: JSON.stringify(body) }), env, {}); return { status: r.status, ...(await r.json()) }; };
const u8 = (x) => new Uint8Array(x), b64 = (x) => Buffer.from(x).toString("base64url"), sha = async (x) => u8(await wc.subtle.digest("SHA-256", x));
const device = "device-" + "x".repeat(20), url = "https://haldi.example.in/p/gel";

// four free checks, a blocked shop doesn't cost one, the third asks for an account
assert.equal((await post("/api/account/me", { device })).free_left, 4);
assert.equal((await post("/api/product", { url, device, ai: false })).status, 200);
assert.equal((await post("/api/product", { url: "https://blocked.example.in/x", device, ai: false })).fallback, "screenshot");
assert.equal((await post("/api/account/me", { device })).free_left, 3);
for (let i = 0; i < 3; i++) assert.equal((await post("/api/product", { url, device, ai: false })).status, 200);
let r = await post("/api/product", { url, device, ai: false }); assert.equal(r.status, 401); assert.equal(r.need, "account");
// another person on the same shared connection still has their own four
assert.equal((await post("/api/product", { url, device: "other-" + "y".repeat(20), ai: false })).status, 200);
// no device id: four per connection
for (const want of [200, 200, 200, 200, 401]) assert.equal((await post("/api/product", { url, ai: false }, "9.9.9.9")).status, want);
// inventing device ids doesn't give unlimited checks
{ let stopped = 0; for (let i = 0; i < 125; i++) if ((await post("/api/product", { url, device: "fake-" + i + "z".repeat(20), ai: false }, "7.7.7.7")).status === 401) stopped++; assert.ok(stopped >= 5 && stopped <= 6, "guest ceiling " + stopped); }
// brand tools need a brand account
r = await post("/api/check", { url, device }); assert.equal(r.status, 401); assert.equal(r.need, "brand");

// a software passkey
const kp = await wc.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"]), cid = b64(wc.getRandomValues(new Uint8Array(32)));
const parts = async (type, challenge, origin = ORIGIN, rp = "zeroingnow.com") => ({ cd: Buffer.from(JSON.stringify({ type, challenge, origin })), ad: Buffer.concat([await sha(Buffer.from(rp)), Buffer.from([5, 0, 0, 0, 0])]) });
const der = (raw) => { const int = (x) => { let i = 0; while (i < 31 && x[i] === 0) i++; x = x.slice(i); if (x[0] & 0x80) x = Buffer.concat([Buffer.from([0]), x]); return Buffer.concat([Buffer.from([2, x.length]), x]); }; const b = Buffer.concat([int(Buffer.from(raw.slice(0, 32))), int(Buffer.from(raw.slice(32)))]); return Buffer.concat([Buffer.from([0x30, b.length]), b]); };
const reg = async (ch, o) => { const { cd, ad } = await parts("webauthn.create", ch, o); return { id: cid, alg: -7, publicKey: b64(await wc.subtle.exportKey("spki", kp.publicKey)), clientDataJSON: b64(cd), authenticatorData: b64(ad) }; };
const sign = async (ch, key = kp.privateKey, o, rp) => { const { cd, ad } = await parts("webauthn.get", ch, o, rp); const sig = u8(await wc.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, key, Buffer.concat([ad, await sha(cd)]))); return { id: cid, clientDataJSON: b64(cd), authenticatorData: b64(ad), signature: b64(der(sig)) }; };
const C = { email: "Asha@Example.in ", phone: "098765 43210" };
const ch = async () => (await post("/api/account/challenge", {})).challenge;

assert.match((await post("/api/account/create", { kind: "shopper", cred: await reg(await ch()) })).error, /18 or older/);
assert.match((await post("/api/account/create", { kind: "brand", agree: true, name: "X" })).error, /website/);
assert.match((await post("/api/account/create", { ...C, kind: "shopper", agree: true, cred: await reg(await ch(), "https://evil.example") })).error, /didn't come from Boot/);
assert.match((await post("/api/account/create", { ...C, kind: "shopper", agree: true, cred: await reg("made-up") })).error, /too long/);
const made = await post("/api/account/create", { ...C, kind: "shopper", agree: true, name: "<b>Asha</b>", cred: await reg(await ch()) });
assert.equal(made.account.email, "asha@example.in"); assert.equal(made.account.phone, "+919876543210");
assert.match((await post("/api/account/create", { kind: "shopper", agree: true })).error, /email/); assert.match((await post("/api/account/create", { kind: "shopper", agree: true, email: "a@b.in", phone: "12345" })).error, /phone/);
assert.match((await post("/api/account/create", { kind: "shopper", agree: true, email: "a@b", phone: "9876543210" })).error, /email/);
assert.ok(made.token && /^([A-Z2-9]{5}-){3}[A-Z2-9]{5}$/.test(made.code)); assert.equal(made.account.name, "bAsha/b");
assert.equal((await post("/api/product", { url, device, token: made.token, ai: false })).status, 200, "an account lifts the limit");
r = await post("/api/check", { url, token: made.token }); assert.equal(r.need, "brand", "a shopper account can't run brand tools");

// sign in: right key works once, replay and wrong keys fail
const good = await sign(await ch()); assert.ok((await post("/api/account/login", { cred: good })).token);
assert.match((await post("/api/account/login", { cred: good })).error, /too long/, "a used sign-in can't be replayed");
const bad = await wc.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"]);
assert.match((await post("/api/account/login", { cred: await sign(await ch(), bad.privateKey) })).error, /didn't check out/);
assert.match((await post("/api/account/login", { cred: await sign(await ch(), kp.privateKey, ORIGIN, "evil.example") })).error, /didn't come from Boot/);
// recovery code
assert.ok((await post("/api/account/login", { code: made.code.toLowerCase() })).token); assert.ok((await post("/api/account/login", { code: "AAAAA-AAAAA-AAAAA-AAAAA" })).error);
// become a brand, then brand tools open
r = await post("/api/account/update", { token: made.token, kind: "brand", name: "Haldi Works", site: "https://www.haldi.example.in/shop" }); assert.equal(r.account.site, "haldi.example.in");
assert.equal((await post("/api/check", { url, token: made.token })).status, 200);
// nothing readable is stored: no token, no code
const dump = JSON.stringify(["accounts", "sessions", "passkeys", "freeuse"].map((t) => db.prepare("SELECT * FROM " + t).all()));
for (const secret of [made.token, made.code, made.code.replace(/-/g, ""), device]) assert.ok(!dump.includes(secret));
// AI apps connected over MCP keep working without a Boot account
r = await post("/mcp", { jsonrpc: "2.0", id: 1, method: "tools/call", params: { name: "check_site", arguments: { url } } }, "5.5.5.5"); assert.equal(r.result.isError, false);
// delete removes everything and signs out
assert.equal((await post("/api/account/delete", { token: made.token })).deleted, true);
assert.equal((await post("/api/account/me", { token: made.token })).account, null);
for (const t of ["accounts", "sessions", "passkeys"]) assert.equal(db.prepare("SELECT COUNT(*) n FROM " + t).get().n, 0);
console.log("accounts: ok");

{ // contact details are unreadable in the database when the engine has its key, and old plain rows still open
  const { seal, unseal } = await import("../worker/src/accounts.js"), e = { PII_KEY: "test-key" }, s = await seal(e, "asha@example.in"); assert.ok(s.startsWith("e1.") && !s.includes("asha")); assert.equal(await unseal(e, s), "asha@example.in"); assert.notEqual(await seal(e, "asha@example.in"), s); assert.equal(await unseal({ PII_KEY: "wrong" }, s), ""); assert.equal(await unseal(e, "old@example.in"), "old@example.in"); assert.equal(await seal({}, "a@b.in"), "a@b.in"); console.log("contact details sealed: ok"); }
{ // signing out everywhere ends every session of that account, and nobody else's
  const mk = async (n) => (await post("/api/account/create", { kind: "shopper", agree: true, email: `${n}@example.in`, phone: "9876543210" }, "5.5.5." + n.length)).token, a = await mk("all"), o = await mk("other"); assert.ok(a && o, "accounts made");
  await post("/api/account/logout", { token: a, all: true }); assert.equal((await post("/api/account/me", { token: a })).account, null); assert.ok((await post("/api/account/me", { token: o })).account); console.log("sign out everywhere: ok"); }
