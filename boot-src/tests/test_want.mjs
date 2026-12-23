// "I'd buy this here": counts taps by thing and country on the real worker and SQLite, and keeps nothing about the person.
import assert from "node:assert/strict"; import { readFileSync } from "node:fs"; import { DatabaseSync } from "node:sqlite";
import worker from "../worker/src/index.js";
const db = new DatabaseSync(":memory:"); db.exec(readFileSync(new URL("../worker/schema.sql", import.meta.url), "utf8").replace(/CREATE TABLE IF NOT EXISTS wants[^;]*;/, "")); // the table makes itself on the first tap
const DB = { prepare(sql) { const s = db.prepare(sql); let a = []; const o = { bind: (...x) => { a = x; return o; }, first: async () => s.get(...a) ?? null, all: async () => ({ results: s.all(...a) }), run: async () => ({ meta: { changes: s.run(...a).changes } }) }; return o; } };
const list = JSON.parse(readFileSync(new URL("../app/catalog.json", import.meta.url), "utf8")); let up = true;
globalThis.fetch = async () => (up ? new Response(JSON.stringify(list), { headers: { "content-type": "application/json" } }) : new Response("", { status: 503 }));
const call = async (p, b, ip = "1.1.1.1", method = "POST") => { const r = await worker.fetch(new Request("https://e.dev" + p, { method, headers: { "content-type": "application/json", "cf-connecting-ip": ip }, ...(method === "POST" ? { body: JSON.stringify(b) } : {}) }), { DB }, {}); return { status: r.status, ...(await r.json()) }; };
const id = "kumbhi-kagaz-water-hyacinth-journal", W = "/api/want";
up = false; assert.match((await call(W, { item: id, to: "SG" })).error, /isn't answering/); up = true;
assert.deepEqual(await call(W, { item: id, to: "SG" }), { status: 200, counted: true, n: 1 });
for (const bad of [{}, { item: "" }, { item: "no-such-thing-here" }, { item: "../x" }, { item: "a'; DROP TABLE wants;--" }, { item: "constructor" }, { item: "x".repeat(5000) }, { item: { a: 1 } }]) assert.equal((await call(W, bad)).status, 400);
assert.equal((await call(W, null, "1.1.1.1", "GET")).status, 405);
assert.equal((await call(W, { item: id, to: "ZZ<script>" })).n, 2); assert.ok(db.prepare("SELECT 1 FROM wants WHERE country='XX'").get());
assert.equal((await call("/api/wants", null, "1.1.1.1", "GET")).wants.length, 0, "small numbers stay hidden");
for (let i = 0; i < 6; i++) await call(W, { item: id, to: "SG" }); // the same connection cannot run the number up
assert.equal(db.prepare("SELECT SUM(n) n FROM wants").get().n, 4);
for (let i = 2; i < 6; i++) await call(W, { item: id, to: "MY" }, "2.2.2." + i);
assert.deepEqual((await call("/api/wants", null, "1.1.1.1", "GET")).wants, [{ item: id, n: 8 }]);
assert.deepEqual(db.prepare("PRAGMA table_info(wants)").all().map((c) => c.name), ["item", "country", "n", "last"], "nothing about the person is kept");
console.log("wants: ok");
