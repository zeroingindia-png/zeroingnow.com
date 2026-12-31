// The help desk on the real worker and SQLite.
import assert from "node:assert/strict"; import { readFileSync } from "node:fs"; import { DatabaseSync } from "node:sqlite";
import worker from "../worker/src/index.js";
const db = new DatabaseSync(":memory:"); db.exec(readFileSync(new URL("../worker/schema.sql", import.meta.url), "utf8"));
const DB = { prepare(sql) { const s = db.prepare(sql); let a = []; const o = { bind: (...x) => { a = x; return o; }, first: async () => s.get(...a) ?? null, all: async () => ({ results: s.all(...a) }), run: async () => ({ meta: { changes: s.run(...a).changes } }) }; return o; } };
let ip = 1; const post = async (p, b) => (await worker.fetch(new Request("https://e.dev" + p, { method: "POST", headers: { "content-type": "application/json", "cf-connecting-ip": "9.9.9." + ip }, body: JSON.stringify(b) }), { DB }, {})).json(), H = "/api/help/";
const make = async (kind) => (await post("/api/account/create", { kind, agree: true, email: `a${Math.random()}@b.in`, phone: "9876543210", ...(kind === "brand" ? { name: "Haldi Works", site: "haldi.example.in" } : {}) })).token;
// a report needs no account and gives a code; the code opens the thread and nothing else does
const rep = { kind: "An order", about: "haldi.example.in", text: "The parcel never came and the shop has stopped answering me. I want a refund." };
const r = await post(H + "report", rep); assert.match(r.code, /^HELP-[A-HJKMNP-Z2-9]{8}$/); assert.equal((await post(H + "read", { code: r.code.toLowerCase().replace("-", " ") })).notes.length, 1);
assert.match((await post(H + "read", { code: "HELP-AAAAAAAA" })).error, /can't find/); assert.match((await post(H + "read", { code: "' OR 1=1" })).error, /can't find/);
for (const [x, re] of [[{ kind: "x" }, /Choose/], [{ text: "bad" }, /little more/], [{ text: "My card is 4111 1111 1111 1111 please refund it" }, /card number/], [{ text: "They asked for my OTP 482913 and I gave it to them" }, /OTP/]]) assert.match((await post(H + "report", { ...rep, ...x })).error, re, JSON.stringify(x));
const ph = await post(H + "report", { ...rep, text: "Please call me back on 98765 43210 about this order, or write to asha@example.in" }); assert.ok(ph.saved); assert.ok(!/98765|43210|asha@/.test(JSON.stringify(await post(H + "read", { code: ph.code }))), "contact details are masked before they are kept"); db.exec(`DELETE FROM tickets WHERE code='${ph.code}'`);
// someone in distress gets people to talk to, and their words are not kept
const n0 = db.prepare("SELECT COUNT(*) n FROM ticketnotes").get().n, c = await post(H + "report", { ...rep, text: "I lost everything in this fraud and I want to die, nothing is left" }); assert.ok(c.care); assert.deepEqual(c.lines.map((l) => l[1]), ["14416", "112"]); assert.equal(db.prepare("SELECT COUNT(*) n FROM ticketnotes").get().n, n0);
// the team replies; only staff can
const [a, b, d, e, staff] = [await make("shopper"), await make("brand"), await make("shopper"), await make("shopper"), await make("maker")]; assert.equal((await post(H + "desk", { token: a })).error, "Not found"); db.prepare("UPDATE accounts SET staff=1 WHERE kind='maker'").run();
assert.equal((await post(H + "desk", { token: staff })).open.length, 1); await post(H + "desk", { token: staff, code: r.code, text: "We've written to the shop. Please also call 1915." }); let t = await post(H + "read", { code: r.code }); assert.equal(t.status, "answered"); assert.equal(t.notes[1].side, "us");
assert.equal((await post(H + "add", { code: r.code, text: "Thank you, they have replied." })).status, "open"); assert.equal((await post(H + "add", { code: r.code, done: true })).status, "solved");
// the group: an account to post, none to read; one vote each; three flags hide
const q = { token: a, topic: "Buying", title: "Is this handloom sari real?", text: "The shop says handloom but the price is very low. What should I look for?", name: "Meera", agree: true };
assert.equal((await post(H + "ask", { ...q, token: "" })).need, "account"); assert.match((await post(H + "ask", { ...q, agree: false })).error, /kind/); assert.match((await post(H + "ask", { ...q, topic: "x" })).error, /topic/); assert.ok((await post(H + "ask", q)).saved);
let l = (await post(H + "list", {})).asks; assert.equal(l[0].name, "Meera"); assert.ok(!/account|a0\.|@b\.in|98765/.test(JSON.stringify(l))); assert.equal((await post(H + "list", { topic: "Selling" })).asks.length, 0);
await post(H + "answer", { token: d, id: l[0].id, text: "Buy from me instead, call 98765 43210" }); assert.ok(!/98765/.test(JSON.stringify(await post(H + "list", {})))); db.exec("DELETE FROM replies"); assert.ok((await post(H + "answer", { token: b, id: l[0].id, text: "Look for the Handloom Mark and small knots on the back.", name: "Asha" })).saved);
l = (await post(H + "list", {})).asks; const rid = l[0].answers[0].id; assert.equal(l[0].answers[0].role, "Brand"); assert.match((await post(H + "mark", { token: b, on: "reply", id: rid })).error, /yours/);
await post(H + "mark", { token: a, on: "reply", id: rid }); assert.ok((await post(H + "mark", { token: a, on: "reply", id: rid })).already); assert.equal((await post(H + "list", {})).asks[0].answers[0].helped, 1);
for (const x of [a, d]) await post(H + "mark", { token: x, on: "reply", id: rid, flag: true }); assert.equal((await post(H + "list", {})).asks[0].answers.length, 1); await post(H + "mark", { token: e, on: "reply", id: rid, flag: true }); assert.equal((await post(H + "list", {})).asks[0].answers.length, 0);
assert.equal((await post(H + "desk", { token: staff })).held.length, 1); await post(H + "desk", { token: staff, table: "replies", id: rid, status: "live" }); assert.equal((await post(H + "list", {})).asks[0].answers.length, 1);
// your words are yours to take back, and leave with your account
await post(H + "take", { token: b, on: "ask", id: l[0].id }); assert.equal((await post(H + "list", {})).asks.length, 1, "only the owner"); await post("/api/account/delete", { token: b }); assert.equal(db.prepare("SELECT COUNT(*) n FROM replies").get().n, 0); await post("/api/account/delete", { token: a }); for (const x of ["asks", "marks"]) assert.equal(db.prepare(`SELECT COUNT(*) n FROM ${x} WHERE account NOT IN (SELECT id FROM accounts)`).get().n, 0);
ip = 2; for (let i = 0; i < 30; i++) assert.ok((await post(H + "report", rep)).saved); assert.match((await post(H + "report", rep)).error, /one day/);
console.log("help: ok");

{ // the topic sent must be the English word the engine knows, whatever language the page is in
  const { readFileSync } = await import("node:fs"); const { KINDS } = await import("../worker/src/help.js");
  const page = readFileSync(new URL("../app/help.html", import.meta.url), "utf8"), seg = page.match(/<select id="r-k"[^>]*>([\s\S]*?)<\/select>/)[1];
  const sent = [...seg.matchAll(/<option value="([^"]+)">/g)].map((m) => m[1]);
  if (JSON.stringify(sent) !== JSON.stringify(KINDS)) throw new Error("help topics on the page and in the engine differ: " + sent); console.log("help topics match: ok");
}
