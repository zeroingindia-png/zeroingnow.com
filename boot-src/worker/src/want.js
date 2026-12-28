// "I'd buy this here": one tap in the Zeroing app, kept only as a number for each thing and country.
// No name, no address, no device. It tells us which makers to start with.
import { tooMany } from "./guard.js";
const TO = new Set(["IN", "SG", "MY", "PH", "TH", "VN", "ID", "XX"]), LIST = "https://zeroingnow.com/boot/shelf.json"; // names and addresses only: the whole list is a megabyte (scripts/stamp.mjs writes it)
let shelf = null, urls = null, read = 0;
const keyOf = (u) => { try { const x = new URL(u); return x.hostname.replace(/^www\./, "") + x.pathname.replace(/\/$/, ""); } catch { return ""; } };
async function fill() {
  if (!shelf || Date.now() - read > 36e5) {
    const r = await fetch(LIST, { cf: { cacheEverything: true, cacheTtlByStatus: { "200-299": 1800, "300-599": 0 } }, signal: AbortSignal.timeout(12000) });
    if (!r.ok) throw new Error("Boot's list isn't answering right now. Try again in a minute.");
    const l = await r.json(); if (!Array.isArray(l.ids) || !l.ids.length) throw new Error("Boot's list isn't answering right now. Try again in a minute."); shelf = new Set(l.ids); urls = new Set(l.urls); read = Date.now();
  }
}
export async function onShelf(id) { await fill(); return shelf.has(id); }
export async function shelfUrls() { await fill(); return urls; }
const TABLE = "CREATE TABLE IF NOT EXISTS wants (item TEXT NOT NULL, country TEXT NOT NULL, n INTEGER NOT NULL DEFAULT 0, last TEXT, PRIMARY KEY (item, country))";
export async function want(env, req, b) {
  const item = String(b.item || ""), to = TO.has(b.to) ? b.to : "XX";
  if (!/^[a-z0-9-]{3,90}$/.test(item) || !(await onShelf(item))) return { error: "That thing isn't on our shelves." };
  await env.DB.prepare(TABLE).run();
  const total = async () => (await env.DB.prepare("SELECT SUM(n) n FROM wants WHERE item=?").bind(item).first())?.n || 0;
  // one connection can count a few times for one thing (a family, an office), and only so many times in a day
  if ((await tooMany(env, req, "want", 80)) || (await tooMany(env, req, "want:" + item, 4))) return { counted: false, n: await total() };
  await env.DB.prepare("INSERT INTO wants (item, country, n, last) VALUES (?,?,1,?) ON CONFLICT(item, country) DO UPDATE SET n = n + 1, last = excluded.last").bind(item, to, new Date().toISOString().slice(0, 10)).run();
  return { counted: true, n: await total() };
}
// What people asked for most. Small numbers stay hidden, so nobody can work out who asked.
export async function wants(env) {
  const r = await env.DB.prepare("SELECT item, SUM(n) n FROM wants GROUP BY item HAVING SUM(n) >= 5 ORDER BY n DESC LIMIT 100").all().catch(() => ({ results: [] }));
  return { wants: r.results, note: "Things at least five people asked to buy here." };
}
