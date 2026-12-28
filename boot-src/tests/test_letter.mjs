// The Wednesday letter: asked for, confirmed, sent once, stopped for good. On the real worker and SQLite.
import assert from "node:assert/strict"; import { readFileSync } from "node:fs"; import { DatabaseSync } from "node:sqlite";
import worker from "../worker/src/index.js"; import { post } from "../worker/src/letter.js";
const db = new DatabaseSync(":memory:"); db.exec(readFileSync(new URL("../worker/schema.sql", import.meta.url), "utf8"));
const DB = { prepare(sql) { const s = db.prepare(sql); let a = []; const o = { bind: (...x) => { a = x; return o; }, first: async () => s.get(...a) ?? null, all: async () => ({ results: s.all(...a) }), run: async () => ({ meta: { changes: s.run(...a).changes } }) }; return o; } };
const out = [], env = { DB, PII_KEY: "k", TEST_MAIL: () => {}, TEST_POST: (to, m) => { out.push([to, m]); }, TEST_LETTER: { date: "2026-12-30", approved: false, subject: "S", text: "t {{stop}}", html: "<p>{{stop}}</p>" } };
const call = async (path, b, ip = "1.1.1.1", e = env) => { const r = await worker.fetch(new Request("https://e.dev/api/letter" + path, { method: "POST", headers: { "content-type": "application/json", "cf-connecting-ip": ip }, body: JSON.stringify(b || {}) }), e); return { status: r.status, ...(await r.json()) }; };
const count = () => db.prepare("SELECT COUNT(*) n FROM readers").get().n, link = (k, s) => new RegExp(`\\?${k}=([\\w.-]+)`).exec(s)[1], T = (d, h) => Date.parse(`${d}T${h}:00+05:30`);
for (const bad of [{}, { email: "x", agree: true }, { email: "a@example.com" }, { email: "a@example.com", agree: "yes" }, { email: { a: 1 }, agree: true }]) assert.equal((await call("", bad, "9.9.9.9")).status, 400);
assert.equal((await call("", { email: "a@example.com", agree: true }, "8", { DB })).off, true, "says so when mail is off, and the site falls back");
assert.ok((await call("", { email: "A@example.com", agree: true })).asked); assert.equal(out.length, 1); assert.equal(count(), 1);
assert.ok(!JSON.stringify(db.prepare("SELECT * FROM readers").all()).includes("example.com"), "the address is never readable in the table");
const y = link("yes", out[0][1].text); assert.equal(await post({ ...env, TEST_LETTER: { ...env.TEST_LETTER, approved: true } }, T("2026-12-30", "10:00")), 0, "nobody gets a letter before saying yes");
for (const t of ["", "x", y + "a", y.replace(/.$/, (c) => (c === "A" ? "B" : "A"))]) assert.equal((await call("/yes", { t })).status, 400);
assert.equal((await call("/stop", { t: y })).status, 400, "a yes link can't stop, and the other way round"); assert.ok((await call("/yes", { t: y })).on); assert.ok((await call("/yes", { t: y })).on);
const same = await call("", { email: "a@example.com", agree: true }); assert.ok(same.asked); assert.equal(out.length, 1, "already on the list: same answer, no mail");
assert.equal(await post(env, T("2026-12-30", "10:00")), 0, "not approved, not sent"); env.TEST_LETTER.approved = true;
for (const [d, h] of [["2026-12-29", "10:00"], ["2026-12-30", "07:00"], ["2026-12-30", "20:00"], ["2027-01-02", "10:00"], ["2027-01-06", "10:00"]]) assert.equal(await post(env, T(d, h)), 0, d + h);
const boom = { ...env, TEST_POST: () => { throw new Error("mail 429"); } }; assert.equal(await post(boom, T("2026-12-30", "09:20")), 0);
assert.equal(await post(env, T("2026-12-30", "10:00")), 1, "a failed one goes again"); assert.equal(await post(env, T("2026-12-30", "11:00")), 0, "once each"); assert.equal(await post(env, T("2026-12-31", "11:00")), 0);
const m = out.at(-1)[1], s = link("stop", m.text); assert.ok(!m.html.includes("{{") && m.html.includes("?stop=" + s)); assert.ok(m.headers["List-Unsubscribe"].includes("?t=" + s));
env.TEST_LETTER.date = "2027-01-06"; assert.equal(await post(env, T("2027-01-06", "10:00")), 1, "and again next week");
const one = await worker.fetch(new Request("https://e.dev/api/letter/stop?t=" + s, { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" }, body: "List-Unsubscribe=One-Click" }), env); assert.equal(one.status, 200, "the mail app's own Unsubscribe button"); assert.equal(count(), 0, "deleted, not marked");
assert.equal((await call("/yes", { t: y })).status, 400); let n = out.length; for (let i = 0; i < 5; i++) await call("", { email: "b@example.com", agree: true }, "7.7.7." + i); assert.equal(out.length - n, 3, "three asks a day for one address");
for (let i = 0; i < 90; i++) { await call("", { email: `r${i}@example.com`, agree: true }, "6.6." + i + ".1"); await call("/yes", { t: link("yes", out.at(-1)[1].text) }, "5.5." + i + ".1"); }
env.TEST_LETTER.date = "2027-01-13"; const got = []; for (const h of ["09:20", "10:20", "11:20", "12:20"]) got.push(await post(env, T("2027-01-13", h))); got.push(await post(env, T("2027-01-14", "09:20"))); assert.deepEqual(got, [20, 20, 10, 0, 20], "fifty a day while there is one mail company, the rest the next morning");
console.log("letter: ok");
