// The creator desk end to end on the real worker and SQLite, and the list reader on real-looking files.
import assert from "node:assert/strict"; import { readFileSync } from "node:fs"; import { DatabaseSync } from "node:sqlite"; import vm from "node:vm";
import worker from "../worker/src/index.js";
const db = new DatabaseSync(":memory:"); db.exec(readFileSync(new URL("../worker/schema.sql", import.meta.url), "utf8"));
const DB = { prepare(sql) { const s = db.prepare(sql); let a = []; const o = { bind: (...x) => { a = x; return o; }, first: async () => s.get(...a) ?? null, all: async () => ({ results: s.all(...a) }), run: async () => ({ meta: { changes: s.run(...a).changes } }) }; return o; } };
let home = "<html><head></head><body>Haldi</body></html>"; globalThis.fetch = async () => new Response(home, { headers: { "content-type": "text/html" } });
const post = async (p, b) => (await worker.fetch(new Request("https://e.dev" + p, { method: "POST", headers: { "content-type": "application/json", "cf-connecting-ip": "1.1.1.1" }, body: JSON.stringify(b) }), { DB }, {})).json();
const make = (kind, x = {}) => post("/api/account/create", { kind, agree: true, email: "a@b.in", phone: "9876543210", ...x });
const cr = (await make("creator")).token, br = (await make("brand", { name: "Haldi Works", site: "haldi.example.in" })).token, sh = (await make("shopper")).token;
const me = { token: cr, handle: "https://www.instagram.com/Asha.Makes/?hl=en", cats: ["Skincare", "Nonsense"], langs: ["Hindi"], city: "Jaipur", band: "1,000 to 10,000", takes: "paid", rate: 5000, about: "Call me 98765 43210", agree: true };
assert.equal((await post("/api/creators/join", { ...me, token: "" })).need, "account"); assert.match((await post("/api/creators/join", { ...me, agree: false })).error, /Tick/); assert.match((await post("/api/creators/join", { ...me, handle: "https://instagram.com/p/xyz" })).error, /handle/);
let r = await post("/api/creators/join", me); assert.equal(r.status, "pending"); assert.match(r.code, /^BOOT-[A-Z2-9]{6}$/);
// nobody sees a creator who hasn't been checked; shoppers can't open the list; no contact details anywhere
assert.equal((await post("/api/creators/list", { token: br })).creators.length, 0); assert.equal((await post("/api/creators/list", { token: sh })).need, "brand");
assert.equal((await post("/api/creators/review", { token: br, handle: "asha.makes", status: "live", code: r.code })).error, "Not found");
db.exec("UPDATE accounts SET staff=1 WHERE kind='shopper'"); await post("/api/creators/review", { token: sh, handle: "asha.makes", platform: "instagram", status: "live", code: "wrong" }); assert.equal((await post("/api/creators/list", { token: br })).creators.length, 0);
await post("/api/creators/review", { token: sh, handle: "asha.makes", platform: "instagram", status: "live", code: r.code });
let l = await post("/api/creators/list", { token: br, cat: "Skincare", city: "jaipur" }); assert.equal(l.creators.length, 1); assert.deepEqual(l.creators[0].cats, ["Skincare"]); assert.ok(!/98765|a@b\.in/.test(JSON.stringify(l)));
// a brief needs a proven website and a stated fee
const until = new Date(Date.now() + 5 * 864e5).toISOString().slice(0, 10), bf = { token: br, key: "k".repeat(24), title: "Two reels on turmeric", need: "Show how the gel is used, filmed in daylight, true claims only.", pay: "paid", amount: 5000, until, cat: "Skincare" };
assert.equal((await post("/api/creators/brief", bf)).need, "verify");
const v = await post("/api/verify/start", { host: "haldi.example.in", key: bf.key }); home = `<html><head><meta name="boot-verify" content="${v.code}"></head></html>`; assert.ok((await post("/api/verify/check", { host: "haldi.example.in", key: bf.key })).verified);
assert.match((await post("/api/creators/brief", { ...bf, amount: 0 })).error, /what you pay/); assert.match((await post("/api/creators/brief", { ...bf, until: "2020-01-01" })).error, /last date/);
assert.ok((await post("/api/creators/brief", bf)).saved); const b1 = (await post("/api/creators/briefs", {})).briefs[0]; assert.equal(b1.site, "haldi.example.in");
assert.equal((await post("/api/creators/interested", { token: sh, id: b1.id })).need, "creator"); assert.ok((await post("/api/creators/interested", { token: cr, id: b1.id })).sent);
assert.equal((await post("/api/creators/mine", { token: br })).briefs[0].interested[0].handle, "asha.makes");
// a new handle must be checked again; deleting the account removes everything
assert.equal((await post("/api/creators/join", { ...me, handle: "@someone.else" })).status, "pending");
await post("/api/account/delete", { token: cr }); for (const t of ["creators", "interest"]) assert.equal(db.prepare("SELECT COUNT(*) n FROM " + t).get().n, 0);
// the list reader
const w = { }; vm.runInNewContext(readFileSync(new URL("../app/creator-list.js", import.meta.url), "utf8"), { window: w, TextDecoder, Response, Blob, DecompressionStream, console }); const L = w.CreatorList;
let t = L.text('Timestamp,Your Instagram or YouTube handle,Your city,How many followers do you have?,"Your rate for one reel, in rupees",What do you make?,Phone\n1/2/26,@Riya_cooks,Pune,12.5k,"4,000",Food,9876543210\n1/2/26,https://instagram.com/dev.travels?igsh=1,Leh,1.2 lakh,,Travel,\n'); assert.equal(t.rows.length, 2); assert.equal(t.rows[0].handle, "riya_cooks"); assert.equal(t.rows[0].followers, 12500); assert.equal(t.rows[0].rate, 4000); assert.equal(t.rows[1].followers, 120000); assert.equal(t.rows[1].handle, "dev.travels");
t = L.text("12/11/26, 9:41 pm - Messages are end-to-end encrypted.\n12/11/26, 9:42 pm - +91 98765 43210: Hi! I'm @meera.makes from Jaipur, 8k followers, ₹3000\n[13/11/26, 8:02:11 AM] Kabir: my page https://www.instagram.com/kabir_clay/\nmail me kabir@gmail.com"); assert.equal(t.kind, "a WhatsApp chat"); assert.deepEqual([...t.rows].map((x) => x.handle), ["meera.makes", "kabir_clay"]); assert.equal(t.rows[0].phone, "+91 98765 43210"); assert.equal(t.rows[0].followers, 8000);
assert.deepEqual([...L.text("@one_a\n@two.b, Delhi\nthree_c").rows].map((x) => x.handle), ["one_a", "two.b", "three_c"]);
const f = L.fit({ city: "Pune", followers: 12500, cats: "Food" }, { cat: "Food", city: "Delhi", min: 1000, max: 50000, budget: 5000 }); assert.equal(f.yes.length, 2); assert.equal(f.no[0], "Delhi"); assert.equal(f.ask[0], "rate");
assert.ok(L.toCsv([{ handle: "x", note: "=cmd()", mark: "new" }]).includes("'=cmd()"), "a spreadsheet formula can't run");
console.log("creators: ok");
