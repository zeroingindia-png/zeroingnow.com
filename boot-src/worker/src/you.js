// What a signed-in person tells the Zeroing app about what they want, and the things they keep there: saved things, bag and orders.
// Kept with their account, only when they agree, shown to nobody else, and gone when the account is deleted.
import { who } from "./accounts.js";
const TABLE = "CREATE TABLE IF NOT EXISTS yours (account TEXT PRIMARY KEY, town TEXT, shops TEXT, likes TEXT, budget INTEGER, looking TEXT, things TEXT, updated TEXT NOT NULL)";
const SHOPS = new Set(["me", "women", "men", "kids", "home"]), str = (v, n) => (typeof v === "string" ? v.replace(/[<>\u0000-\u001f\u007f]/g, " ").trim().slice(0, n) : ""), arr = (v, n) => (Array.isArray(v) ? v.slice(0, n) : []), num = (v, hi) => { const n = Math.round(Number(v)); return n > 0 && n <= hi ? n : 0; };
const gid = (v) => (/^[a-z0-9-]{1,140}$/.test(v || "") ? v : ""), day = (v) => (/^\d{4}-\d\d-\d\d$/.test(v || "") ? v : "");
const link = (v) => { try { const u = new URL(String(v)); return /^https?:$/.test(u.protocol) ? u.href.slice(0, 400) : ""; } catch { return ""; } };
const lines = (v) => arr(v, 30).map((x) => ({ g: gid(x?.g), n: num(x?.n, 5) || 1 })).filter((x) => x.g);
// only the shapes the app itself writes: anything else is dropped, never stored
export function things(t) {
  const c = t?.care || {};
  return { saved: arr(t?.saved, 120).map((s) => ({ k: str(s?.k, 300), url: link(s?.url), name: str(s?.name, 160), brand: str(s?.brand, 80), price: num(s?.price, 1e7) || null, at: day(s?.at) })).filter((s) => s.k && s.url), bag: lines(t?.bag),
    orders: arr(t?.orders, 60).map((o) => ({ b: str(o?.b, 40), d: day(o?.d), p: num(o?.p, 1e7), l: lines(o?.l) })).filter((o) => o.b && o.d && o.l.length),
    care: { on: arr(c.on, 12).filter((k) => /^[a-z]{2,12}$/.test(k)), from: str(c.from, 40), max: num(c.max, 1e6), d: /^[a-z-]{0,20}$/.test(c.d || "") ? c.d || "" : "" } };
}
const need = { error: "Sign in first.", need: "account" };
export async function load(env, b) {
  const a = await who(env, b.token); if (!a) return need; await env.DB.prepare(TABLE).run();
  const r = await env.DB.prepare("SELECT * FROM yours WHERE account = ?").bind(a.id).first(), j = (s, d) => { try { return JSON.parse(s) ?? d; } catch { return d; } };
  return { about: r ? { town: r.town || "", shops: j(r.shops, []), likes: j(r.likes, []), budget: r.budget || 0, looking: r.looking || "" } : null, things: r?.things ? j(r.things, null) : null };
}
export async function save(env, b) {
  const a = await who(env, b.token); if (!a) return need; await env.DB.prepare(TABLE).run(); const t = new Date().toISOString();
  await env.DB.prepare("INSERT OR IGNORE INTO yours (account, updated) VALUES (?, ?)").bind(a.id, t).run();
  if (b.about && typeof b.about === "object") { const x = b.about; await env.DB.prepare("UPDATE yours SET town=?, shops=?, likes=?, budget=?, looking=?, updated=? WHERE account=?").bind(str(x.town, 40), JSON.stringify(arr(x.shops, 5).filter((s) => SHOPS.has(s))), JSON.stringify(arr(x.likes, 12).filter((s) => /^[a-z-]{2,20}$/.test(s))), num(x.budget, 1e6), str(x.looking, 200), t, a.id).run(); }
  if (b.things === false) await env.DB.prepare("UPDATE yours SET things=NULL, updated=? WHERE account=?").bind(t, a.id).run();
  else if (b.things) { const s = JSON.stringify(things(b.things)); if (s.length > 60000) return { error: "That's more than one account can keep. Take a few things off your list." }; await env.DB.prepare("UPDATE yours SET things=?, updated=? WHERE account=?").bind(s, t, a.id).run(); }
  return { saved: true };
}
