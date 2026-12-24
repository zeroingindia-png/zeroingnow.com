// The real worker over a real SQLite database on localhost, for browser tests of sign-in.
import http from "node:http"; import { readFileSync } from "node:fs"; import { DatabaseSync } from "node:sqlite";
import worker from "../worker/src/index.js";
const db = new DatabaseSync(":memory:"); db.exec(readFileSync(new URL("../worker/schema.sql", import.meta.url), "utf8"));
const DB = { prepare(sql) { const s = db.prepare(sql); let a = []; const o = { bind: (...x) => { a = x; return o; }, first: async () => s.get(...a) ?? null, all: async () => ({ results: s.all(...a) }), run: async () => ({ meta: { changes: s.run(...a).changes } }) }; return o; } };
const page = readFileSync(new URL("./fixtures/page.html", import.meta.url), "utf8");
globalThis.fetch = async () => new Response(page, { headers: { "content-type": "text/html" } });
const box = {}; let on = true;
http.createServer(async (q, s) => { let b = ""; for await (const c of q) b += c;
  if (q.url === "/test/box") return s.end(JSON.stringify(box)); if (q.url === "/test/off") { on = false; return s.end("ok"); } if (q.url === "/test/on") { on = true; return s.end("ok"); } // test only: what the email would say
  const r = await worker.fetch(new Request("http://localhost:8795" + q.url, { method: q.method, headers: { "content-type": "application/json" }, ...(q.method === "POST" ? { body: b } : {}) }), { DB, TEST_MAIL: on ? (to, c) => { box[to] = c; } : null }, {});
  s.writeHead(r.status, Object.fromEntries(r.headers)); s.end(Buffer.from(await r.arrayBuffer())); }).listen(8795);
