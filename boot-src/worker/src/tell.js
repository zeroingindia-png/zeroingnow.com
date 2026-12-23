// What people tell us from the Zeroing app: something they looked for, something wrong, an idea. Only what they choose to send.
// An email is kept only when they want an answer. Everything here is deleted after a year.
import { tooMany } from "./guard.js";
const KINDS = new Set(["missing", "wrong", "idea"]), TO = new Set(["IN", "SG", "MY", "PH", "TH", "VN", "ID", "XX"]);
const TABLE = "CREATE TABLE IF NOT EXISTS tells (id INTEGER PRIMARY KEY AUTOINCREMENT, kind TEXT NOT NULL, body TEXT NOT NULL, email TEXT, page TEXT, country TEXT, created TEXT NOT NULL, done INTEGER NOT NULL DEFAULT 0)";
export async function tell(env, req, b) {
  const s = (v, n) => (typeof v === "string" ? v.replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g, " ").trim().slice(0, n) : "");
  const kind = KINDS.has(b.kind) ? b.kind : "idea", body = s(b.text, 600), email = s(b.email, 200), page = /^[\w/-]{0,120}$/.test(b.page || "") ? String(b.page || "") : "";
  if (body.length < 2) return { error: "Write a few words first." };
  if (email && !/^[^\s@<>"']+@[^\s@<>"']+\.[^\s@<>"']{2,}$/.test(email)) return { error: "Check your email address, or leave it empty." };
  if (await tooMany(env, req, "tell", 12)) return { error: "That's a lot for one day from this connection. Try again tomorrow." };
  await env.DB.prepare(TABLE).run();
  await env.DB.prepare("DELETE FROM tells WHERE created < ?").bind(new Date(Date.now() - 365 * 864e5).toISOString()).run();
  await env.DB.prepare("INSERT INTO tells (kind, body, email, page, country, created) VALUES (?,?,?,?,?,?)").bind(kind, body, email || null, page, TO.has(b.to) ? b.to : "XX", new Date().toISOString()).run();
  return { saved: true };
}
