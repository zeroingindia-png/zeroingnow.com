// The maker desk end to end on the real worker and SQLite.
import assert from "node:assert/strict"; import { readFileSync } from "node:fs"; import { DatabaseSync } from "node:sqlite";
import worker from "../worker/src/index.js";
const db = new DatabaseSync(":memory:"); db.exec(readFileSync(new URL("../worker/schema.sql", import.meta.url), "utf8"));
const DB = { prepare(sql) { const s = db.prepare(sql); let a = []; const o = { bind: (...x) => { a = x; return o; }, first: async () => s.get(...a) ?? null, all: async () => ({ results: s.all(...a) }), run: async () => ({ meta: { changes: s.run(...a).changes } }) }; return o; } };
let home = "<html></html>"; globalThis.fetch = async () => new Response(home, { headers: { "content-type": "text/html" } });
const post = async (p, b) => (await worker.fetch(new Request("https://e.dev" + p, { method: "POST", headers: { "content-type": "application/json", "cf-connecting-ip": "1.1.1.1" }, body: JSON.stringify(b) }), { DB }, {})).json();
const make = async (kind, x = {}) => (await post("/api/account/create", { kind, agree: true, email: "a@b.in", phone: "9876543210", ...x })).token;
const prove = async (host, key) => { const v = await post("/api/verify/start", { host, key }); home = `<html><head><meta name="boot-verify" content="${v.code}"></head></html>`; assert.ok((await post("/api/verify/check", { host, key })).verified); };
const mk = await make("maker"), soap = await make("maker"), br = await make("brand", { name: "Haldi Works", site: "haldi.example.in" }), staff = await make("shopper");
const w = { token: mk, name: "Bagru Hand Block", crafts: ["Block print", "Nonsense"], kind: "instagram", link: "https://instagram.com/bagru.block/", city: "Bagru, Rajasthan", moq: "50 metres", lead: 20, sample: 400, about: "Three generations. Call 98765 43210", agree: true };
const J = "/api/workshops/join", bad = async (x, re, p = J, base = w) => assert.match((await post(p, { ...base, ...x })).error, re);
assert.equal((await post(J, { ...w, token: "" })).need, "account"); await bad({ agree: false }, /Tick/); await bad({ crafts: [] }, /what you make/); await bad({ lead: "" }, /smallest order/); await bad({ lead: 0 }, /smallest order/); await bad({ link: "" }, /handle/); await bad({ kind: "site", link: "instagram.com/x" }, /own website/);
await bad({ crafts: ["Skincare and soap"] }, /licence/);
// Instagram: waits for a person. Not listed, can't answer
let r = await post(J, w); assert.equal(r.status, "pending"); assert.equal((await post("/api/workshops/list", {})).workshops.length, 0);
// a brand must prove its website, pay for samples and say whether it names the maker
const key = "k".repeat(24), until = new Date(Date.now() + 5 * 864e5).toISOString().slice(0, 10), job = { token: br, key, craft: "Block print", title: "Block-printed cotton", need: "Two-colour print on 44 inch cotton, for summer shirts, soft finish.", qty: "200 metres", budget: 250, until, paid: true, named: true }, P = "/api/workshops/job";
assert.equal((await post(P, { ...job, token: mk })).need, "brand"); assert.equal((await post(P, job)).need, "verify"); await prove("haldi.example.in", key);
await bad({ paid: false }, /Samples are paid/, P, job); await bad({ named: undefined }, /name the maker/, P, job); await bad({ qty: "lots" }, /how many/i, P, job); await bad({ until: "2020-01-01" }, /last date/, P, job); await bad({ by: "2020-01-01" }, /has passed/, P, job); await bad({ craft: "Shoes" }, /Choose the craft/, P, job);
assert.ok((await post(P, job)).saved); const j = (await post("/api/workshops/jobs", {})).jobs[0]; assert.equal(j.named, true); assert.equal(j.site, "haldi.example.in");
const A = "/api/workshops/answer", an = { token: mk, id: j.id, moq: "50 metres", lead: 25, sample: 500, price: 240, note: "Indigo takes longer." };
assert.equal((await post(A, an)).need, "check"); assert.equal((await post(A, { ...an, token: staff })).need, "workshop");
// only staff can list; the brand then sees the terms, never the email or phone
assert.equal((await post("/api/workshops/review", { token: br, code: r.code, status: "live" })).error, "Not found");
db.prepare("UPDATE accounts SET staff=1 WHERE kind='shopper'").run(); assert.equal((await post("/api/workshops/review", { token: staff })).pending.length, 1); await post("/api/workshops/review", { token: staff, code: r.code, status: "live" });
const l = await post("/api/workshops/list", { craft: "Block print" }); assert.deepEqual(l.workshops[0].crafts, ["Block print"]); assert.equal((await post("/api/workshops/list", { craft: "Handloom" })).workshops.length, 0);
await bad({ sample: 0 }, /price of a sample/, A, an); assert.ok((await post(A, an)).sent); assert.ok((await post(A, { ...an, lead: 30 })).sent);
const m = await post("/api/workshops/mine", { token: br }); assert.equal(m.jobs[0].answers.length, 1); assert.equal(m.jobs[0].answers[0].lead, 30); assert.equal(m.jobs[0].answers[0].link, "bagru.block");
for (const x of [l, m, await post("/api/workshops/jobs", {})]) assert.ok(!/98765|a@b\.in|"code"|"account"/.test(JSON.stringify(x)), "private details stay private");
// terms are for the asking brand only
assert.ok(!/Indigo takes/.test(JSON.stringify([l, await post("/api/workshops/jobs", {}), await post("/api/workshops/mine", { token: soap })])));
// a proven website is listed at once; the wrong craft can't answer; a new handle is checked again
const s = { token: soap, key: "s".repeat(24), name: "Neem Soap Works", crafts: ["Skincare and soap"], kind: "site", link: "https://www.neem.example.in/", city: "Indore", moq: "100 bars", lead: 15, sample: 0, licence: "MP/COS/123", agree: true };
assert.equal((await post(J, s)).need, "verify"); await prove("neem.example.in", s.key); assert.equal((await post(J, s)).status, "live"); assert.match((await post(A, { ...an, token: soap })).error, /block print/);
assert.equal((await post(J, { ...w, link: "@other.block" })).status, "pending"); assert.equal((await post("/api/workshops/mine", { token: br })).jobs[0].answers.length, 0);
// closing and deleting
await post("/api/workshops/close", { token: soap, id: j.id }); assert.equal((await post("/api/workshops/jobs", {})).jobs.length, 1, "only the owner can close"); await post("/api/workshops/close", { token: br, id: j.id }); assert.equal((await post("/api/workshops/jobs", {})).jobs.length, 0);
for (const t of [mk, soap, br]) await post("/api/account/delete", { token: t }); for (const t of ["workshops", "jobs", "quotes"]) assert.equal(db.prepare("SELECT COUNT(*) n FROM " + t).get().n, 0);
console.log("workshops: ok");
