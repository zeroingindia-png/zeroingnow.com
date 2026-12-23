// "Tell us": keeps what people choose to send and nothing else, on the real worker and SQLite.
import assert from "node:assert/strict"; import { readFileSync } from "node:fs"; import { DatabaseSync } from "node:sqlite";
import worker from "../worker/src/index.js";
const db = new DatabaseSync(":memory:"); db.exec(readFileSync(new URL("../worker/schema.sql", import.meta.url), "utf8"));
const DB = { prepare(sql) { const s = db.prepare(sql); let a = []; const o = { bind: (...x) => { a = x; return o; }, first: async () => s.get(...a) ?? null, all: async () => ({ results: s.all(...a) }), run: async () => ({ meta: { changes: s.run(...a).changes } }) }; return o; } };
const call = async (b, ip = "1.1.1.1", method = "POST") => { const r = await worker.fetch(new Request("https://e.dev/api/tell", { method, headers: { "content-type": "application/json", "cf-connecting-ip": ip }, ...(method === "POST" ? { body: JSON.stringify(b) } : {}) }), { DB }); return { status: r.status, ...(await r.json()) }; };
assert.equal((await call(null, "1", "GET")).status, 405);
for (const bad of [{}, { text: "" }, { text: " x " }, { text: { a: 1 } }, { text: "a lamp", email: "nope" }, { text: "a lamp", email: "<b>@x.in" }]) assert.equal((await call(bad, "9.9.9.9")).status, 400);
assert.ok((await call({ kind: "missing", text: "blue pottery vase", page: "find", to: "IN" })).saved);
assert.ok((await call({ kind: "x'; DROP TABLE tells;--", text: "price is old", email: "a@example.com", page: "t/<script>", to: "ZZ" })).saved);
const r = db.prepare("SELECT * FROM tells ORDER BY id").all(); assert.equal(r.length, 2); assert.equal(r[0].email, null); assert.deepEqual([r[1].kind, r[1].page, r[1].country, r[1].email], ["idea", "", "XX", "a@example.com"]);
db.exec("UPDATE tells SET created='2020-01-01' WHERE id=1"); await call({ text: "hello there" }); assert.equal(db.prepare("SELECT COUNT(*) n FROM tells WHERE id=1").get().n, 0, "gone after a year");
let last; for (let i = 0; i < 14; i++) last = await call({ text: "again " + i }); assert.equal(last.status, 400);
assert.deepEqual(db.prepare("PRAGMA table_info(tells)").all().map((c) => c.name), ["id", "kind", "body", "email", "page", "country", "created", "done"]);
console.log("tell us: ok");
