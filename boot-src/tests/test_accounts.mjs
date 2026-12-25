// Accounts end to end against the real worker code and a real SQLite database, with one-time codes by email.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import worker from "../worker/src/index.js";

const db = new DatabaseSync(":memory:"); db.exec(readFileSync(new URL("../worker/schema.sql", import.meta.url), "utf8"));
const DB = { prepare(sql) { const s = db.prepare(sql); let a = []; const o = { bind: (...x) => { a = x; return o; }, first: async () => s.get(...a) ?? null, all: async () => ({ results: s.all(...a) }), run: async () => ({ meta: { changes: s.run(...a).changes } }) }; return o; } };
const ORIGIN = "https://zeroingnow.com", box = {}, env = { DB, TEST_MAIL: (to, c) => { box[to] = c; } };
const PAGE = '<html lang="en"><head><title>Haldi gel</title></head><body><h1>Haldi gel</h1><p>' + "Made in India by Haldi Works, 12 MG Road, Pune. Net quantity 50 g. ".repeat(6) + "</p></body></html>";
globalThis.fetch = async (u) => (String(u).includes("blocked") ? new Response("no", { status: 403 }) : new Response(PAGE, { headers: { "content-type": "text/html" } }));
const post = async (path, body, ip = "1.1.1.1") => { const r = await worker.fetch(new Request("https://e.dev" + path, { method: "POST", headers: { "content-type": "application/json", "cf-connecting-ip": ip }, body: JSON.stringify(body) }), env, {}); return { status: r.status, ...(await r.json()) }; };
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

// one-time codes
const C = { email: "Asha@Example.in ", phone: "098765 43210" }, clear = () => db.exec("UPDATE otps SET created = created - 41000"), join = async (email, more = {}, ip = "2.2.2.2") => { assert.ok((await post("/api/account/code", { email }, ip)).sent); const p = (await post("/api/account/enter", { email, code: box[email.trim().toLowerCase()] }, ip)).proof; return post("/api/account/create", { email, phone: "9876543210", kind: "shopper", agree: true, proof: p, ...more }, ip); };
assert.match((await post("/api/account/code", { email: "a@b" })).error, /email/);
assert.deepEqual(await post("/api/account/code", C), { status: 200, sent: true, minutes: 10 }); assert.match(box["asha@example.in"], /^\d{6}$/);
assert.ok((await post("/api/account/code", C)).wait, "no second code straight away");
const wrong = box["asha@example.in"] === "000000" ? "000001" : "000000";
for (let i = 0; i < 4; i++) assert.match((await post("/api/account/enter", { ...C, code: wrong })).error, /not the code/);
assert.ok((await post("/api/account/enter", { ...C, code: wrong })).again); assert.ok((await post("/api/account/enter", { ...C, code: box["asha@example.in"] })).again, "five wrong tries close the code, even for the right one");
clear(); await post("/api/account/code", C); db.exec("UPDATE otps SET created = created - 601000"); assert.ok((await post("/api/account/enter", { ...C, code: box["asha@example.in"] })).again, "ten minutes and it's over");
await post("/api/account/code", C); r = await post("/api/account/enter", { ...C, code: box["asha@example.in"] }); assert.ok(r.isnew && r.proof && !r.token); const proof = r.proof;
assert.ok((await post("/api/account/enter", { ...C, code: box["asha@example.in"] })).again, "a code works once"); assert.ok((await post("/api/account/enter", { ...C, code: "" })).error, "an empty code never matches a used one");
assert.match((await post("/api/account/create", { ...C, kind: "shopper", proof })).error, /18 or older/);
assert.match((await post("/api/account/create", { kind: "brand", agree: true, name: "X", proof })).error, /website/);
assert.match((await post("/api/account/create", { kind: "shopper", agree: true, email: "a@b.in", phone: "12345" })).error, /phone/);
assert.ok((await post("/api/account/create", { ...C, kind: "shopper", agree: true })).again, "no account without the code"); assert.ok((await post("/api/account/create", { ...C, email: "someone@else.in", kind: "shopper", agree: true, proof })).again, "a proof is for one email only");
const made = await post("/api/account/create", { ...C, kind: "shopper", agree: true, name: "<b>Asha</b>", proof });
assert.equal(made.account.email, "asha@example.in"); assert.equal(made.account.phone, "+919876543210"); assert.equal(made.account.proven, true); assert.ok(made.token && !("code" in made)); assert.equal(made.account.name, "bAsha/b");
assert.ok((await post("/api/account/create", { ...C, kind: "shopper", agree: true, proof })).again, "a proof works once");
assert.equal((await post("/api/product", { url, device, token: made.token, ai: false })).status, 200, "an account lifts the limit");
r = await post("/api/check", { url, token: made.token }); assert.equal(r.need, "brand", "a shopper account can't run brand tools");
// the same email on another phone: straight in, same account
await post("/api/account/code", C); r = await post("/api/account/enter", { ...C, code: box["asha@example.in"] }); assert.ok(r.token && r.account.name === "bAsha/b"); const second = r.token, lastCode = box["asha@example.in"];
assert.ok((await post("/api/account/me", { token: made.token })).account, "a proven account keeps its other phones signed in");
// a new email is proven before it replaces the old one
r = await post("/api/account/update", { token: second, email: "new@example.in" }); assert.equal(r.need, "code"); await post("/api/account/code", { email: "new@example.in" }); r = await post("/api/account/enter", { email: "new@example.in", code: box["new@example.in"], change: true }); r = await post("/api/account/update", { token: second, email: "new@example.in", proof: r.proof }); assert.equal(r.account.email, "new@example.in"); assert.ok(r.account.proven);
// become a brand, then brand tools open
r = await post("/api/account/update", { token: made.token, kind: "brand", name: "Haldi Works", site: "https://www.haldi.example.in/shop" }); assert.equal(r.account.site, "haldi.example.in");
assert.equal((await post("/api/check", { url, token: made.token })).status, 200);
// nothing readable is stored: no token, no code, no proof
const dump = JSON.stringify(["accounts", "sessions", "otps", "freeuse"].map((t) => db.prepare("SELECT * FROM " + t).all()));
for (const secret of [made.token, second, proof, `"${lastCode}"`, device]) assert.ok(!dump.includes(secret));
// AI apps connected over MCP keep working without a Boot account
r = await post("/mcp", { jsonrpc: "2.0", id: 1, method: "tools/call", params: { name: "check_site", arguments: { url } } }, "5.5.5.5"); assert.equal(r.result.isError, false);
// delete removes everything and signs out
assert.equal((await post("/api/account/delete", { token: made.token })).deleted, true);
assert.equal((await post("/api/account/me", { token: made.token })).account, null);
for (const t of ["accounts", "sessions"]) assert.equal(db.prepare("SELECT COUNT(*) n FROM " + t).get().n, 0);
console.log("accounts: ok");

{ // contact details are unreadable in the database when the engine has its key, and old plain rows still open
  const { seal, unseal } = await import("../worker/src/accounts.js"), e = { PII_KEY: "test-key" }, s = await seal(e, "asha@example.in"); assert.ok(s.startsWith("e1.") && !s.includes("asha")); assert.equal(await unseal(e, s), "asha@example.in"); assert.notEqual(await seal(e, "asha@example.in"), s); assert.equal(await unseal({ PII_KEY: "wrong" }, s), ""); assert.equal(await unseal(e, "old@example.in"), "old@example.in"); assert.equal(await seal({}, "a@b.in"), "a@b.in"); console.log("contact details sealed: ok"); }
{ // signing out everywhere ends every session of that account, and nobody else's
  const mk = async (n) => (await join(`${n}@example.in`, {}, "5.5.5." + n.length)).token, a = await mk("all"), o = await mk("other"); assert.ok(a && o, "accounts made");
  await post("/api/account/logout", { token: a, all: true }); assert.equal((await post("/api/account/me", { token: a })).account, null); assert.ok((await post("/api/account/me", { token: o })).account); console.log("sign out everywhere: ok"); }

{ // before the sender is connected: an account can be made but not proven; once it is, proving the email ends every session opened before
  const e0 = env.TEST_MAIL; env.TEST_MAIL = null; assert.equal((await post("/api/account/me", {})).codes, false); assert.ok((await post("/api/account/code", { email: "early@example.in" })).off);
  const early = await post("/api/account/create", { email: "early@example.in", phone: "9876543210", kind: "shopper", agree: true, name: "Early" }, "6.6.6.6"); assert.ok(early.token && early.account.proven === false);
  db.exec("UPDATE accounts SET eh = NULL WHERE name = 'Early'"); // made by an older version
  env.TEST_MAIL = e0; await post("/api/account/code", { email: "early@example.in" }, "6.6.6.6"); const back = await post("/api/account/enter", { email: "early@example.in", code: box["early@example.in"] }, "6.6.6.6"); assert.equal(back.account.name, "Early"); assert.ok(back.account.proven);
  assert.equal((await post("/api/account/me", { token: early.token })).account, null); assert.ok((await post("/api/account/me", { token: back.token })).account); console.log("codes off, then on: ok"); }
{ let n = 0; for (let i = 0; i < 12; i++) { clear(); if ((await post("/api/account/code", { email: "flood@example.in" }, "8.8.8.8")).sent) n++; } assert.equal(n, 8, "eight codes a day for one email from one place"); console.log("code limits: ok"); }
{ const e = { ...env, TEST_MAIL: null, PII_KEY: "p", RESEND_KEY: "k" }, real = globalThis.fetch; let sent; globalThis.fetch = async (u, o) => { sent = [String(u), JSON.parse(o.body)]; return new Response("{}"); };
  const r2 = await (await worker.fetch(new Request("https://e.dev/api/account/code", { method: "POST", headers: { "cf-connecting-ip": "4.4.4.4" }, body: JSON.stringify({ email: "x@example.in" }) }), e, {})).json(); assert.ok(r2.sent); assert.equal(sent[0], "https://api.resend.com/emails"); assert.match(sent[1].subject, /^\d{6} is your sign-in code$/); assert.ok(!/https?:/.test(sent[1].text)); globalThis.fetch = async () => new Response("no", { status: 500 });
  assert.match((await (await worker.fetch(new Request("https://e.dev/api/account/code", { method: "POST", headers: { "cf-connecting-ip": "4.4.4.4" }, body: JSON.stringify({ email: "y@example.in" }) }), e, {})).json()).error, /Our mail is slow right now/); globalThis.fetch = real; console.log("email sender: ok"); }

{ const { canMail } = await import("../worker/src/accounts.js"); assert.equal(canMail({ BREVO_KEY: "b" }), false, "no codes before emails can be scrambled"); assert.equal(canMail({ BREVO_KEY: "b", PII_KEY: "p" }), true); console.log("codes need the key: ok"); }

{ // Continue with Google: only a note signed by Google, for us, for this attempt, once
  const { google, me } = await import("../worker/src/accounts.js"), real = globalThis.fetch, ID = "123-abc.apps.googleusercontent.com", e = { ...env, PII_KEY: "p", GOOGLE_ID: ID }, b64 = (x) => Buffer.from(x).toString("base64url");
  const mk = () => crypto.subtle.generateKey({ name: "RSASSA-PKCS1-v1_5", modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: "SHA-256" }, true, ["sign", "verify"]), good = await mk(), bad = await mk(), jwk = await crypto.subtle.exportKey("jwk", good.publicKey);
  globalThis.fetch = async (u) => { assert.equal(String(u), "https://www.googleapis.com/oauth2/v3/certs"); return new Response(JSON.stringify({ keys: [{ ...jwk, kid: "k1" }] })); };
  const N = "nonce-nonce-nonce-1", t = Math.floor(Date.now() / 1000), claims = (x = {}) => ({ iss: "https://accounts.google.com", aud: ID, exp: t + 3000, iat: t, nonce: N, email: "ravi@gmail.com", email_verified: true, given_name: "Ravi", ...x });
  const note = async (c, k = good, alg = "RS256") => { const h = b64(JSON.stringify({ alg, kid: "k1" })) + "." + b64(JSON.stringify(c)); return h + "." + b64(Buffer.from(await crypto.subtle.sign("RSASSA-PKCS1-v1_5", k.privateKey, new TextEncoder().encode(h)))); };
  const req = new Request("https://e.dev/", { headers: { "cf-connecting-ip": "9.1.1.1" } }), go = async (c, k, alg, n = N) => google(e, req, { note: await note(c, k, alg), nonce: n });
  for (const [why, r] of [["someone else's key", await go(claims(), bad)], ["another app", await go(claims({ aud: "x.apps.googleusercontent.com" }))], ["another issuer", await go(claims({ iss: "https://evil.example" }))], ["old", await go(claims({ exp: t - 5 }))], ["another attempt", await go(claims(), good, "RS256", "nonce-nonce-nonce-2")], ["not verified", await go(claims({ email_verified: false }))], ["no algorithm", await go(claims(), good, "none")], ["junk", await google(e, req, { note: "a.b.c", nonce: N })]]) assert.ok(r.error && !r.token && !r.proof, why);
  const own = await go(claims({ email: "ravi@firm.in" })); assert.ok(own.error && !own.proof, "an address Google does not run needs a code"); assert.ok((await go(claims({ email: "ravi@firm.in", hd: "firm.in", iat: t - 1 }))).proof);
  const n1 = await note(claims({ iat: t - 2 })), first = await google(e, req, { note: n1, nonce: N }); assert.ok(first.isnew && first.proof && first.email === "ravi@gmail.com" && first.name === "Ravi"); assert.ok((await google(e, req, { note: n1, nonce: N })).error, "a note works once");
  const { create } = await import("../worker/src/accounts.js"), made = await create(e, req, { app: "zeroing", kind: "shopper", email: "ravi@gmail.com", proof: (await go(claims({ iat: t - 3 }))).proof, agree: true }); assert.ok(made.token && made.account.proven); const back = await go(claims({ iat: t - 4 })); assert.ok(back.token, "comes straight in the next time");
  assert.equal((await me(e, {})).google, ID); assert.equal((await me({ ...e, GOOGLE_ID: "" }, {})).google, ""); assert.ok((await google({ ...e, GOOGLE_ID: "" }, req, { note: n1, nonce: N })).error); globalThis.fetch = real; console.log("google: ok"); }
