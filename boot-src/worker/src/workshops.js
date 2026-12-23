// The maker desk: brands post what they need made, workshops answer with their terms. Introductions only: no payments, no cut.
// A workshop is listed after it shows its website is its own (at once) or messages from its Instagram (a person checks).
// Email and phone never leave the accounts table: both sides meet through a public website or handle.
import { who } from "./accounts.js";
import { handleOf, pick, say, SIGN, tidy, today } from "./creators.js";

export const CRAFTS = ["Block print", "Handloom", "Skincare and soap"];
const LICENSED = "Skincare and soap"; // cosmetics may only be made under a State licence (Cosmetics Rules 2020)
const int = (v, lo, hi) => { const n = Math.round(Number(v)); return v !== "" && v != null && Number.isFinite(n) && n >= lo && n <= hi ? n : null; };
const hostOf = (raw) => { try { const h = new URL(/^https?:/i.test(raw) ? raw : "https://" + raw).hostname.replace(/^www\./, "").toLowerCase(); return /^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(h) && !/(^|\.)(instagram|facebook|youtube|whatsapp|indiamart|amazon|flipkart)\./.test(h) ? h : ""; } catch { return ""; } };
const card = (w) => ({ name: w.name, link: w.link, kind: w.kind, crafts: JSON.parse(w.crafts || "[]"), city: w.city || "", moq: w.moq || "", lead: w.lead, sample: w.sample, licence: w.licence || "", about: w.about || "" });
const job = (o) => ({ id: o.id, brand: o.brand, site: o.site, title: o.title, need: o.need, craft: o.craft, qty: o.qty, budget: o.budget || null, by: o.by_date || "", named: !!o.named, until: o.until });
const PRIVATE = "Leave out phone numbers, emails and strong language. They can reach you through your website or handle.";

export async function join(env, b, proven) {
  const a = await who(env, b.token); if (!a) return SIGN;
  const name = say(b.name, 80), crafts = pick(b.crafts, CRAFTS, 3), about = say(b.about, 400), moq = say(b.moq, 80), licence = tidy(b.licence, 80), lead = int(b.lead, 1, 365), sample = int(b.sample, 0, 1e6);
  const kind = b.kind === "site" ? "site" : "instagram", link = kind === "site" ? hostOf(String(b.link || "").trim()) : handleOf(b.link);
  if (name.text.length < 3 || !crafts.length || tidy(b.city, 60).length < 2) return { error: "Give your workshop's name, what you make and your city." };
  if (!link) return { error: kind === "site" ? "Give your own website, e.g. yourworkshop.in" : "Give your Instagram handle, e.g. @yourworkshop" };
  if (moq.text.length < 1 || lead === null || sample === null) return { error: "Give your smallest order, how many days it takes and what a sample costs." };
  if (crafts.includes(LICENSED) && !/\d/.test(licence)) return { error: "To make cosmetics for others you need a manufacturing licence. Add its number.", need: "licence" };
  if (b.agree !== true) return { error: "Tick the box to agree that brands can see this." };
  if ([name, about, moq].some((x) => x.status === "held")) return { error: PRIVATE };
  if (kind === "site" && !(await proven(link))) return { error: "First prove the website is yours. It takes one line on your homepage.", need: "verify", host: link };
  const old = await env.DB.prepare("SELECT code, link, kind, licence, status FROM workshops WHERE account=?").bind(a.id).first();
  const same = old && old.link === link && old.kind === kind, code = old?.code || "BOOT-" + [...crypto.getRandomValues(new Uint8Array(6))].map((x) => "ABCDEFGHJKMNPQRSTUVWXYZ23456789"[x % 31]).join("");
  const status = kind === "site" ? (same && old.status === "refused" ? "refused" : "live") : same ? old.status : "pending";
  await env.DB.prepare("INSERT INTO workshops (account, name, kind, link, crafts, city, moq, lead, sample, licence, about, code, status, created) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?) ON CONFLICT(account) DO UPDATE SET name=excluded.name, kind=excluded.kind, link=excluded.link, crafts=excluded.crafts, city=excluded.city, moq=excluded.moq, lead=excluded.lead, sample=excluded.sample, licence=excluded.licence, about=excluded.about, status=excluded.status")
    .bind(a.id, name.text, kind, link, JSON.stringify(crafts), tidy(b.city, 60), moq.text, lead, sample, licence, about.text || "", code, status, new Date().toISOString()).run();
  return { saved: true, code, status };
}
export async function mine(env, b) {
  const a = await who(env, b.token); if (!a) return SIGN;
  const w = await env.DB.prepare("SELECT * FROM workshops WHERE account=?").bind(a.id).first(), out = [];
  for (const o of (await env.DB.prepare("SELECT * FROM jobs WHERE account=? ORDER BY id DESC LIMIT 20").bind(a.id).all()).results)
    out.push({ ...job(o), status: o.until < today() && o.status === "open" ? "ended" : o.status, answers: (await env.DB.prepare("SELECT w.*, q.moq qmoq, q.lead qlead, q.sample qsample, q.price, q.note FROM quotes q JOIN workshops w ON w.account = q.workshop WHERE q.job=? AND w.status='live' ORDER BY q.created LIMIT 100").bind(o.id).all()).results.map((r) => ({ ...card(r), moq: r.qmoq, lead: r.qlead, sample: r.qsample, price: r.price || null, note: r.note || "" })) });
  return { workshop: w ? { ...card(w), code: w.code, status: w.status } : null, jobs: out, answered: (await env.DB.prepare("SELECT job FROM quotes WHERE workshop=?").bind(a.id).all()).results.map((r) => r.job) };
}
export async function leave(env, b) {
  const a = await who(env, b.token); if (!a) return SIGN;
  for (const q of ["DELETE FROM quotes WHERE workshop=?", "DELETE FROM workshops WHERE account=?"]) await env.DB.prepare(q).bind(a.id).run();
  return { removed: true };
}
// Listed workshops are public: being found is the point, and nothing here is private
export async function list(env, b) {
  const rows = (await env.DB.prepare("SELECT * FROM workshops WHERE status='live' ORDER BY created DESC LIMIT 400").all()).results.map(card);
  return { workshops: rows.filter((w) => !b.craft || w.crafts.includes(b.craft)) };
}
export async function add(env, b, proven) {
  const a = await who(env, b.token); if (!a) return SIGN; if (a.kind !== "brand") return { error: "Only brands can post here.", need: "brand" };
  if (!(await proven(a.site))) return { error: "First prove the website is yours. It takes one line on your homepage.", need: "verify", host: a.site };
  const t = say(b.title, 90), n = say(b.need, 1200), qty = say(b.qty, 80), craft = pick(b.craft, CRAFTS, 1)[0], budget = int(b.budget, 1, 1e7), day = (s) => (/^\d{4}-\d{2}-\d{2}$/.test(String(s || "")) && !Number.isNaN(Date.parse(s)) ? String(s) : ""), until = day(b.until), by = day(b.by);
  if (!craft || t.text.length < 8 || n.text.length < 40) return { error: "Choose the craft, give a title, and describe the piece in at least a couple of sentences." };
  if (!/\d/.test(qty.text)) return { error: "Say how many you need, e.g. 200 metres or 150 pieces." };
  if ([t, n, qty].some((x) => x.status === "held")) return { error: PRIVATE };
  if (b.paid !== true) return { error: "Samples are paid here. Tick the box to agree." };
  if (typeof b.named !== "boolean") return { error: "Say whether you'll name the maker, so they know before they answer." };
  if (!until || until < today() || until > new Date(Date.now() + 60 * 864e5).toISOString().slice(0, 10)) return { error: "Choose a last date within the next 60 days." };
  if (by && by <= today()) return { error: "The date you need it by has passed. Choose a later one." };
  if ((await env.DB.prepare("SELECT COUNT(*) n FROM jobs WHERE account=? AND status='open' AND until >= ?").bind(a.id, today()).first()).n >= 5) return { error: "You have 5 open requests. Close one first." };
  await env.DB.prepare("INSERT INTO jobs (account, brand, site, title, need, craft, qty, budget, by_date, named, until, created) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)").bind(a.id, a.name, a.site, t.text, n.text, craft, qty.text, budget, by, b.named ? 1 : 0, until, new Date().toISOString()).run();
  return { saved: true };
}
export async function close(env, b) {
  const a = await who(env, b.token); if (!a) return SIGN;
  await env.DB.prepare("UPDATE jobs SET status='closed' WHERE id=? AND account=?").bind(Number(b.id) || 0, a.id).run(); return { closed: true };
}
export const jobs = async (env) => ({ jobs: (await env.DB.prepare("SELECT * FROM jobs WHERE status='open' AND until >= ? ORDER BY id DESC LIMIT 100").bind(today()).all()).results.map(job) });
export async function answer(env, b) {
  const a = await who(env, b.token); if (!a) return SIGN;
  const w = await env.DB.prepare("SELECT status, crafts FROM workshops WHERE account=?").bind(a.id).first();
  if (!w) return { error: "Add your workshop first.", need: "workshop" };
  if (w.status !== "live") return { error: "We're still checking that the account is yours. You can answer after that.", need: "check" };
  const o = await env.DB.prepare("SELECT id, craft, account FROM jobs WHERE id=? AND status='open' AND until >= ?").bind(Number(b.id) || 0, today()).first();
  if (!o) return { error: "That request has closed." }; if (o.account === a.id) return { error: "This is your own request." };
  if (!JSON.parse(w.crafts || "[]").includes(o.craft)) return { error: `This one is for ${o.craft.toLowerCase()}. Add it to your workshop if you make it.` };
  const moq = say(b.moq, 80), lead = int(b.lead, 1, 365), sample = int(b.sample, 1, 1e6), price = int(b.price, 1, 1e7), n = say(b.note, 400);
  if (!moq.text || lead === null || sample === null) return { error: "Give your smallest order, the days you need and the price of a sample." };
  if (n.status === "held" || moq.status === "held") return { error: PRIVATE };
  await env.DB.prepare("INSERT INTO quotes (job, workshop, moq, lead, sample, price, note, created) VALUES (?,?,?,?,?,?,?,?) ON CONFLICT(job, workshop) DO UPDATE SET moq=excluded.moq, lead=excluded.lead, sample=excluded.sample, price=excluded.price, note=excluded.note").bind(o.id, a.id, moq.text, lead, sample, price, n.text || "", new Date().toISOString()).run();
  return { sent: true };
}
// Zeroing's own check: only an account marked staff in the database
export async function review(env, b) {
  const a = await who(env, b.token); if (!a?.staff) return { error: "Not found" };
  if (b.code && ["live", "refused"].includes(b.status)) await env.DB.prepare("UPDATE workshops SET status=? WHERE code=?").bind(b.status, String(b.code)).run();
  return { pending: (await env.DB.prepare("SELECT * FROM workshops WHERE status='pending' ORDER BY created LIMIT 100").all()).results.map((w) => ({ ...card(w), code: w.code })) };
}
