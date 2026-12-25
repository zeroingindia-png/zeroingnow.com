// The real worker over a real SQLite database on localhost, for browser tests of sign-in.
import http from "node:http"; import { readFileSync } from "node:fs"; import { DatabaseSync } from "node:sqlite";
import worker from "../worker/src/index.js";
const db = new DatabaseSync(":memory:"); db.exec(readFileSync(new URL("../worker/schema.sql", import.meta.url), "utf8"));
const DB = { prepare(sql) { const s = db.prepare(sql); let a = []; const o = { bind: (...x) => { a = x; return o; }, first: async () => s.get(...a) ?? null, all: async () => ({ results: s.all(...a) }), run: async () => ({ meta: { changes: s.run(...a).changes } }) }; return o; } };
const page = readFileSync(new URL("./fixtures/page.html", import.meta.url), "utf8");
const gk = await crypto.subtle.generateKey({ name: "RSASSA-PKCS1-v1_5", modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: "SHA-256" }, true, ["sign", "verify"]), gjwk = { ...await crypto.subtle.exportKey("jwk", gk.publicKey), kid: "k1" }, GID = "1-test.apps.googleusercontent.com"; let gon = false; // a pretend Google, for tests
const gnote = async (nonce, email) => { const b = (x) => Buffer.from(x).toString("base64url"), t = Math.floor(Date.now() / 1000), h = b(JSON.stringify({ alg: "RS256", kid: "k1" })) + "." + b(JSON.stringify({ iss: "https://accounts.google.com", aud: GID, exp: t + 3000, iat: t, nonce, email, email_verified: true, given_name: "Ravi" })); return h + "." + b(Buffer.from(await crypto.subtle.sign("RSASSA-PKCS1-v1_5", gk.privateKey, new TextEncoder().encode(h)))); };
globalThis.fetch = async (u) => /oauth2\/v3\/certs/.test(String(u)) ? new Response(JSON.stringify({ keys: [gjwk] })) : new Response(page, { headers: { "content-type": "text/html" } });
const box = {}; let on = true;
http.createServer(async (q, s) => { let b = ""; for await (const c of q) b += c;
  if (q.url.startsWith("/test/google?")) { const u = new URL(q.url, "http://x").searchParams; return s.end(await gnote(u.get("nonce"), u.get("email"))); } if (q.url === "/test/google-on") { gon = true; return s.end("ok"); }
  if (q.url === "/test/box") return s.end(JSON.stringify(box)); if (q.url === "/test/off") { on = false; return s.end("ok"); } if (q.url === "/test/staff") { db.exec("UPDATE accounts SET staff = 1"); return s.end("ok"); } if (q.url === "/test/on") { on = true; return s.end("ok"); } // test only: what the email would say
  const r = await worker.fetch(new Request("http://localhost:8795" + q.url, { method: q.method, headers: { "content-type": "application/json" }, ...(q.method === "POST" ? { body: b } : {}) }), { DB, PII_KEY: gon ? "p" : undefined, GOOGLE_ID: gon ? GID : "", TEST_MAIL: on ? (to, c) => { box[to] = c; } : null }, {});
  s.writeHead(r.status, Object.fromEntries(r.headers)); s.end(Buffer.from(await r.arrayBuffer())); }).listen(Number(process.env.PORT) || 8795);
