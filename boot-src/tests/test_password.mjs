// A password as an extra door: the real worker, a real SQLite database. The phone sends a key made from the password, never the password.
import assert from "node:assert/strict"; import { readFileSync } from "node:fs"; import { DatabaseSync } from "node:sqlite"; import vm from "node:vm";
import worker from "../worker/src/index.js";
const db = new DatabaseSync(":memory:"); db.exec(readFileSync(new URL("../worker/schema.sql", import.meta.url), "utf8"));
const DB = { prepare(sql) { const s = db.prepare(sql); let a = []; const o = { bind: (...x) => { a = x; return o; }, first: async () => s.get(...a) ?? null, all: async () => ({ results: s.all(...a) }), run: async () => ({ meta: { changes: s.run(...a).changes } }) }; return o; } };
const box = {}, post2 = [], env = { DB, PII_KEY: "k", TEST_MAIL: (to, c) => { box[to] = c; }, TEST_POST: (to, m) => { post2.push([to, m.subject, m.text]); } };
const post = async (path, body, ip = "9.9.9.9") => { const r = await worker.fetch(new Request("https://x" + path, { method: "POST", headers: { "content-type": "application/json", "cf-connecting-ip": ip }, body: JSON.stringify(body) }), env, {}); return { status: r.status, ...(await r.json()) }; };
const w = {}; vm.runInNewContext(readFileSync(new URL("../app/pass.js", import.meta.url), "utf8"), { window: w, crypto, TextEncoder, btoa, Uint8Array, String, Set }); const Z = w.ZPass;
// the phone's half
for (const [p, e] of [["short", ""], ["password123", ""], ["12345678", ""], ["aaaaaaaaaa", ""], ["9876543210", ""], ["Asha.Rao1", "asha.rao@x.in"], ["qwertyui", ""]]) assert.ok(Z.weak(p, e), p + " is too easy"); for (const p of ["mango tree by the well", "रोज़ सुबह की चाय", "Tr4in to Kolhapur"]) assert.equal(Z.weak(p, "asha@x.in"), "", p);
const E = "asha@example.in", P = "mango tree by the well", k = await Z.key(E, P), k2 = await Z.key(" ASHA@example.in ", P), other = await Z.key("bina@example.in", P), wrong = await Z.key(E, "mango tree by the wall");
assert.equal(k, k2, "the same person, typed differently"); assert.notEqual(k, other, "the same password makes a different key for someone else"); assert.match(k, /^[\w-]{43}$/);
const join = async (e, ip) => { await post("/api/account/code", { email: e }, ip); const r = await post("/api/account/enter", { email: e, code: box[e] }, ip); return r.token ? r : post("/api/account/create", { email: e, kind: "shopper", app: "zeroing", agree: true, proof: r.proof }, ip); };
const code = async (e) => { db.exec("DELETE FROM otps"); await post("/api/account/code", { email: e }); return (await post("/api/account/enter", { email: e, code: box[e], change: true })).proof; };
const said = "That email and password don't match. Try again, or use a code by email.";
assert.equal((await post("/api/account/login", { email: E, key: k })).error, said, "no account yet"); assert.equal((await post("/api/account/password", { key: k })).need, "account");
const a = await join(E); assert.ok(a.token); assert.equal((await post("/api/account/login", { email: E, key: k })).error, said, "an account without a password says just the same");
assert.ok((await post("/api/account/password", { token: a.token, key: "mango" })).error, "only a key is taken"); let r = await post("/api/account/password", { token: a.token, key: k }); assert.equal(r.ok, true); assert.equal(r.account.pass, true); assert.match(post2.at(-1)[1], /was set/);
assert.equal((await post("/api/account/me", { token: a.token })).account.pass, true); assert.equal((await post("/api/account/login", { email: E, key: wrong })).error, said);
const b = await post("/api/account/login", { email: "Asha@Example.in", key: k }, "8.8.8.8"); assert.ok(b.token); assert.equal(b.account.email, E); assert.ok((await post("/api/account/me", { token: b.token })).account);
const dump = JSON.stringify(db.prepare("SELECT * FROM passwords").all()); assert.ok(!dump.includes(k) && !dump.includes(P) && !dump.includes(E), "the table opens nothing");
// changing it takes the old one or a code, even on a phone that just signed in; every other phone is signed out
assert.equal((await post("/api/account/password", { token: b.token, key: wrong })).need, "code"); assert.match((await post("/api/account/password", { token: b.token, key: wrong, old: other })).error, /not your password now/);
r = await post("/api/account/password", { token: b.token, key: wrong, old: k }); assert.equal(r.ok, true); assert.equal((await post("/api/account/me", { token: a.token })).account, null, "the other phone is out"); assert.ok((await post("/api/account/me", { token: b.token })).account);
assert.equal((await post("/api/account/login", { email: E, key: k })).error, said); r = await post("/api/account/password", { token: b.token, key: k, proof: await code(E) }); assert.equal(r.ok, true, "forgotten: a code does it");
// a first password on a phone that signed in long ago asks for a code
const c = await join("bina@example.in", "7.7.7.7"); db.prepare("UPDATE sessions SET expires = expires - 7200000 WHERE account != (SELECT account FROM passwords)").run(); assert.equal((await post("/api/account/password", { token: c.token, key: other })).need, "code"); assert.equal((await post("/api/account/password", { token: c.token, key: other, proof: await code(E) })).need, "code", "someone else's code does not");
// a new email drops the password; deleting the account deletes it; taking it off works
r = await post("/api/account/update", { token: b.token, email: "asha2@example.in", proof: await code("asha2@example.in") }); assert.equal(r.account.pass, false); assert.equal((await post("/api/account/login", { email: "asha2@example.in", key: k })).error, said);
await post("/api/account/password", { token: c.token, key: other, proof: await code("bina@example.in") }); r = await post("/api/account/password", { token: c.token, off: true, old: other }); assert.equal(r.account.pass, false); assert.equal(db.prepare("SELECT COUNT(*) n FROM passwords").get().n, 0);
await post("/api/account/password", { token: c.token, key: other, proof: await code("bina@example.in") }); await post("/api/account/delete", { token: c.token }); assert.equal(db.prepare("SELECT COUNT(*) n FROM passwords").get().n, 0);
// guessing stops: from one place, and from many places at one account; the code still works
await join("chitra@example.in", "6.6.6.6"); const gk = await Z.key("chitra@example.in", "guess again now"); let n = 0; for (; n < 40; n++) if ((await post("/api/account/login", { email: "chitra@example.in", key: gk }, "5.5.5.5")).slow) break; assert.ok(n <= 12, "one place: " + n);
for (n = 0; n < 200; n++) if ((await post("/api/account/login", { email: "chitra@example.in", key: gk }, "4.4." + n + ".1")).slow) break; assert.ok(n <= 60, "many places: " + n); assert.ok(await code("chitra@example.in"), "the code by email still opens the door");
console.log("password: ok");
