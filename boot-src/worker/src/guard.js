// What stands between the open internet and Boot's engine. Small on purpose, so anyone can check it.

export class Refuse extends Error { constructor(message, status = 400) { super(message); this.status = status; this.plain = true; } }

// Only the names we wrote ourselves can be called. Without this, "/api/creators/constructor" would reach JavaScript's own
// built-in functions and hand back the engine's settings.
export const pick = (table, name) => (Object.hasOwn(table, name) && typeof table[name] === "function" ? table[name] : null);

// A web address we are willing to open: public, ordinary, no login inside it, no odd ports.
const PRIVATE4 = /^(0|10|127)\.|^100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])\.|^169\.254\.|^172\.(1[6-9]|2\d|3[01])\.|^192\.(0\.0|0\.2|168|88\.99)\.|^198\.(1[89]|51\.100)\.|^203\.0\.113\.|^(22[4-9]|2[3-5]\d)\./;
export function safeUrl(raw) {
  let s = String(raw || "").trim(); if (!s) throw new Refuse("Paste a link first."); if (s.length > 2000) throw new Refuse("That link is too long.");
  if (/^[a-z][a-z0-9+.-]*:/i.test(s) && !/^https?:\/\//i.test(s) && !/^[^/:]+\.[a-z]{2,}(:\d+)?(\/|$)/i.test(s)) throw new Refuse("Only http and https web addresses are allowed.");
  if (!/^https?:\/\//i.test(s)) s = "https://" + s;
  let u; try { u = new URL(s); } catch { throw new Refuse("That doesn't look like a web address. Copy it again from the shop's page."); }
  const h = u.hostname.toLowerCase().replace(/\.+$/, ""); // "localhost." is still localhost
  if (h === "localhost" || /\.(local|internal|localhost|home|lan|corp|intranet|arpa|onion|test|invalid|example)$/.test(h) || PRIVATE4.test(h) || h.startsWith("[") || !h.includes(".")) throw new Refuse("Private or local network addresses are blocked.");
  if (u.username || u.password) throw new Refuse("Take the username and password out of that link.");
  if (u.port && !["80", "443"].includes(u.port)) throw new Refuse("Boot only opens ordinary web pages.");
  u.hostname = h; u.hash = ""; return u.toString();
}

// Read what was sent, up to a limit, and only accept a plain object. A huge or strange message is refused before it costs anything.
export async function readBody(req, max = 64_000, list = false) {
  if (req.method !== "POST" || !req.body) return {};
  if (Number(req.headers.get("content-length") || 0) > max) throw new Refuse("That's too big to send.", 413);
  const r = req.body.getReader(), parts = []; let n = 0;
  for (;;) { const { done, value } = await r.read(); if (done) break; n += value.length; if (n > max) { r.cancel().catch(() => {}); throw new Refuse("That's too big to send.", 413); } parts.push(value); }
  const all = new Uint8Array(n); let o = 0; for (const p of parts) { all.set(p, o); o += p.length; }
  let v; try { v = JSON.parse(new TextDecoder().decode(all)); } catch { return {}; }
  if (list && Array.isArray(v)) return v.slice(0, 10); // a batch: ten calls at most
  return v && typeof v === "object" && !Array.isArray(v) ? v : {};
}

// Which connection this is. On IPv6 one home or one phone line holds a whole block of addresses, so the block counts, not each address in it.
export const ipOf = (req) => { const ip = req?.headers.get("cf-connecting-ip") || "0"; if (!ip.includes(":")) return ip; const [a, b = ""] = ip.split("::"), h = a ? a.split(":") : [], t = b ? b.split(":") : []; return [...h, ...Array(Math.max(0, 8 - h.length - t.length)).fill("0"), ...t].slice(0, 4).map((x) => x.toLowerCase().replace(/^0+(?=.)/, "")).join(":"); };

// How many times one connection may do one thing in a day. The connection is scrambled with a secret when the engine has one,
// so the table cannot be turned back into addresses. True means: stop.
export async function tooMany(env, req, tag, max) {
  if (!env.DB) return false;
  try {
    const day = new Date().toISOString().slice(0, 10), raw = [ipOf(req), tag, day, env.PII_KEY || ""].join("|");
    const key = [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(raw)))].slice(0, 12).map((b) => b.toString(16).padStart(2, "0")).join("");
    const row = await env.DB.prepare("INSERT INTO ratelimit (day, ip, n) VALUES (?, ?, 1) ON CONFLICT(day, ip) DO UPDATE SET n = n + 1 RETURNING n").bind(day, key).first();
    return (row?.n || 0) > max;
  } catch { return false; }
}

// The same count for everybody together, for things that run out: the day's free AI, for one. True means: used up.
export async function overAll(env, tag, max) {
  if (!env.DB) return false;
  try { const row = await env.DB.prepare("INSERT INTO ratelimit (day, ip, n) VALUES (?, ?, 1) ON CONFLICT(day, ip) DO UPDATE SET n = n + 1 RETURNING n").bind(new Date().toISOString().slice(0, 10), "all:" + tag).first(); return (row?.n || 0) > max; } catch { return false; }
}

// Shared sites, where a link leads to someone's page and not to one thing, and nobody can prove the site is theirs.
export const social = (host) => /(^|\.)(instagram\.com|facebook\.com|fb\.com|threads\.(net|com)|youtube\.com|youtu\.be|pinterest\.(com|in)|twitter\.com|x\.com|wa\.me|whatsapp\.com|t\.me|linktr\.ee)$/.test(String(host || "").toLowerCase());
// "@name", or a link to an Instagram page: the name, or nothing
export function instaOf(raw) { const m = /^(?:@|(?:https?:\/\/)?(?:www\.|m\.)?instagram\.com\/@?)([a-z0-9._]{2,30})\/?(?:[?#].*)?$/i.exec(String(raw || "").trim()); return m && !/^(p|reel|reels|stories|explore|accounts|direct|tv)$/i.test(m[1]) ? m[1].toLowerCase() : ""; }
// New columns on a table the live database already has. Asked once each time the engine starts; a column that is there is left alone.
let grown = null, done = new Set();
export async function grow(DB, table, cols) { if (grown !== DB) { grown = DB; done = new Set(); } if (done.has(table)) return; for (const c of cols) try { await DB.prepare(`ALTER TABLE ${table} ADD COLUMN ${c}`).run(); } catch (e) { if (!/duplicate column/i.test(String(e?.message))) throw e; } done.add(table); }

export const SAFE = { "x-content-type-options": "nosniff", "referrer-policy": "no-referrer", "x-frame-options": "DENY", "content-security-policy": "default-src 'none'; frame-ancestors 'none'", "strict-transport-security": "max-age=31536000", "permissions-policy": "camera=(), microphone=(), geolocation=()" };

// What a person is told when something fails. Our own sentences pass; anything else is an inner detail and stays inside.
export function plainError(e) {
  const m = String(e?.message || ""), code = Number((m.match(/answered (\d{3})/) || [])[1] || 0), shot = { fallback: "screenshot" };
  if (/^The AI (took too long|is not connected)|^Boot's list isn't answering/.test(m) || e?.plain) return { status: e.status || 400, error: m, ...(e?.fallback ? { fallback: e.fallback } : {}) };
  if (/neurons|daily free allocation|\b4006\b/i.test(m)) return { status: 429, error: "Boot has read all the photos it can for today. It starts again at 5:30 in the morning. Until then, paste the product's link or type its name." };
  if ([401, 403, 429, 503, 520, 521, 522, 523, 524, 525, 526].includes(code)) return { status: 400, error: "This shop doesn't let apps read its pages. Take a screenshot of the product page, including the product details, and Boot will read that instead.", ...shot };
  if (code === 404 || code === 410) return { status: 400, error: "That page doesn't exist any more. Check the link, or copy it again from the shop." };
  if (code >= 500) return { status: 400, error: "The shop's website didn't respond properly. Try again in a minute, or use a screenshot.", ...shot };
  if (code) return { status: 400, error: `The page answered ${code}. Check the link, or use a screenshot.`, ...shot };
  if (/timeout|timed out|aborted/i.test(m)) return { status: 400, error: "The shop took too long to answer. Try again, or use a screenshot.", ...shot };
  if (/fetch failed|network|dns|connect|internal error|disallowed|1016|530/i.test(m)) return { status: 400, error: "Boot couldn't reach that website. Check the link and try again." };
  console.error("boot:", m.slice(0, 200)); return { status: 500, error: "Something went wrong on our side. Try again in a minute." };
}
