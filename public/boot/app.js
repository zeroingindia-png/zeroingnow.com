const ENGINE = (window.BOOT_ENGINE || "").replace(/\/$/, "");
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const web = (u) => (/^https?:\/\//i.test(u || "") ? u : "#"); // a link from anywhere else is only ever a web address
const store = {
  get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
  del(k) { try { localStorage.removeItem(k); } catch {} },
};

// ---------- coarse, anonymous counts (PostHog, EU, no cookies) ----------
// Only the event names and small fixed values below are ever sent: never a pasted link, a product name or typed text.
window.__bootEvents = [];
const NOCOUNT = () => store.get("boot:nocount") === 1;
const CONSENT = () => { try { return localStorage.getItem("z:consent") === "yes"; } catch { return false; } };
function track(event, props = {}) {
  const clean = {};
  for (const [k, v] of Object.entries(props)) if (typeof v === "boolean" || typeof v === "number" || (typeof v === "string" && v.length <= 40 && !/[\/:@]/.test(v))) clean[k] = v;
  window.__bootEvents.push({ event, props: clean });
  if (NOCOUNT()) return;
  try { window.posthog && window.posthog.capture && window.posthog.capture(event, clean); } catch {}
}
function loadAnalytics() {
  if (NOCOUNT() || window.BOOT_NO_ANALYTICS || !/^https:/.test(location.protocol)) return;
  !function(t,e){var o,n,p,r;e.__SV||(window.posthog=e,e._i=[],e.init=function(i,s,a){function g(t,e){var o=e.split(".");2==o.length&&(t=t[o[0]],e=o[1]),t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}}(p=t.createElement("script")).type="text/javascript",p.crossOrigin="anonymous",p.async=!0,p.src=s.api_host.replace(".i.posthog.com","-assets.i.posthog.com")+"/static/array.js",(r=t.getElementsByTagName("script")[0]).parentNode.insertBefore(p,r);var u=e;for(void 0!==a?u=e[a]=[]:a="posthog",u.people=u.people||[],u.toString=function(t){var e="posthog";return"posthog"!==a&&(e+="."+a),t||(e+=" (stub)"),e},u.people.toString=function(){return u.toString(1)+".people (stub)"},o="init capture register register_once unregister identify alias reset opt_in_capturing opt_out_capturing".split(" "),n=0;n<o.length;n++)g(u,o[n]);e._i.push([i,s,a])},e.__SV=1)}(document,window.posthog||[]);
  const bare = location.origin + location.pathname;   // no ?url= from a share, no #hash
  window.posthog.init("phc_oZqJvbNp6U9eteNHGcXc5b6xcu9NYzqtTNdRsxyW6eSz", {
    api_host: "https://eu.i.posthog.com", ...(CONSENT() ? { persistence: "localStorage+cookie" } : { persistence: "memory", cookieless_mode: "always" }),
    autocapture: false, capture_pageview: false, capture_pageleave: false, disable_session_recording: true,
    disable_surveys: true, enable_heatmaps: false, capture_dead_clicks: false, rageclick: false,
    mask_all_text: true, mask_all_element_attributes: true, respect_dnt: true,
    before_send: (e) => {
      if (!e || !e.properties) return e;
      const p = e.properties;
      p.$current_url = bare; p.$pathname = location.pathname;
      if (p.$referrer) { try { p.$referrer = new URL(p.$referrer).origin; } catch { delete p.$referrer; } }
      delete p.$initial_current_url; delete p.$initial_referrer; delete p.$set_once; delete p.$set;
      return e;
    },
  });
}

// ---------- what this device has learned about how it's used (stays here) ----------
const prefs = () => store.get("boot:prefs") || { tabs: {}, cats: {}, budgets: {}, tips: {}, checks: 0 };
function bump(kind, key) { const p = prefs(); p[kind] = p[kind] || {}; p[kind][key] = (p[kind][key] || 0) + 1; store.set("boot:prefs", p); }
const topOf = (o) => Object.entries(o || {}).sort((a, b) => b[1] - a[1])[0] || [null, 0];

async function api(path, body, again = true) {
  const A = window.BootAccount;
  const stop = new AbortController(), bell = setTimeout(() => stop.abort(), 45000); // nobody is left waiting for an answer that isn't coming
  const r = await fetch(ENGINE + path, { method: "POST", signal: stop.signal, headers: { "content-type": "application/json" }, body: JSON.stringify({ ...body, ...(A ? A.ids() : {}) }) }).catch(() => { const e = new Error(stop.signal.aborted ? "The shop took too long to answer. Try again, or use a screenshot." : "Couldn't reach Boot. Check your connection and try again."); if (stop.signal.aborted && path === "/api/product") e.fallback = "screenshot"; throw e; }).finally(() => clearTimeout(bell));
  const d = await r.json().catch(() => ({ error: "The engine did not answer. Try again in a minute." }));
  if (d.need && A && again && await A.need(d.need, d.error)) return api(path, body, false); // signed in: carry on with what they asked for
  if (A && path === "/api/product") A.refresh();
  if (d.error) { const e = new Error(d.error); e.fallback = d.fallback || ""; throw e; }
  return d;
}

const TYPES = [["clinical", /clinic|dermat/i], ["regulator", /fda|cdsco|fssai/i], ["organic", /organic/i], ["certificate", /iso|gmp/i],
  ["natural", /natural|chemical|toxi/i], ["health", /cure|heal|treat|prevent/i],
  ["green", /eco|sustain|plastic|carbon|biodeg/i], ["craft", /hand|artisan/i], ["urgency", /left|hurry|ends|limited|last/i], ["superlative", /no\.?\s?1|number one|first|best|only/i],
  ["mrp", /was|mrp/i], ["guarantee", /guarant|money|result/i]];
const typeOf = (p) => (TYPES.find(([, re]) => re.test(p)) || ["other"])[0];

function brief(f, r) {
  const a = r.audit.findings.slice(0, 6).map((x) => `- [${x.severity}] ${x.finding}`).join("\n") || "- none";
  const c = r.claims.slice(0, 8).map((x) => `- "${x.phrase}"`).join("\n") || "- none";
  const k = (r.kw?.ideas || []).slice(0, 15).join(", ") || "not collected";
  return `Act as the Boot by Zeroing core team for my small Indian brand (researcher, standards editor, search lead, design lead, marketing and rules lead, archivist).
Where we sell now: ${r.url}${r.offline ? " (please read this site and check its title, description, headings, alt text and any claims that need proof)" : r.noSite ? " (no own website; review this page or channel and advise)" : ""}
What we sell: ${f.category || "see website"} · Buyers: ${f.city_tier || "not said"} · 90-day goal: ${f.goal}
Boot's quick check found:
Website basics:
${a}
Claims that need proof:
${c}
Shopper searches around "${f.seed || "-"}": ${k}

Read my website or shop page first. Then research my category in India and 3-5 competitors from public pages, and give me a one-page plan: what is true today (with links), the three best moves ranked by impact for the effort, what to fix before promoting, one line per competitor, a 30-day rhythm, and what you could not verify. Every number needs a source link and year. Follow ASCI and CCPA rules. No invented reviews, certifications or numbers. Plain words.`;
}

function render(f, r) {
  $("results").classList.remove("hidden");
  $("checked").textContent = `${r.url} · checked ${new Date(r.checked).toLocaleString("en-IN")}`;
  $("audit").innerHTML = r.offline ? `<p class="fix">The quick scan is resting today. Open your plan below: Claude or ChatGPT will read your site and do this check for you.</p>` : r.noSite ? `<p class="fix">${r.url === "no website yet" ? "No website yet, so we skipped this. Many brands start on Instagram or WhatsApp; your plan will cover whether and when a site is worth it." : "We don't read Instagram or marketplace pages, so we skipped this. Your plan in Claude or ChatGPT will review that page for you."}</p>` : r.audit.findings.length ? r.audit.findings.map((x) =>
    `<div class="f"><span class="sev ${x.severity}">${x.severity}</span>${esc(x.finding)}<div class="fix">${esc(x.fix)}</div></div>`).join("")
    : `<p class="fix">No basic problems found on this page.</p>`;
  $("claims").innerHTML = r.claims.length ? r.claims.map((x) =>
    `<div class="f"><strong>${esc(x.phrase)}</strong><div class="ctx">${esc(x.context)}</div><div class="fix">Proof needed: ${esc(x.proof_needed)}</div></div>`).join("")
    : `<p class="fix">No risky claim words found on this page.</p>`;
  const kw = r.kw;
  $("kw").innerHTML = kw && kw.ideas?.length
    ? `<div class="chips">${kw.ideas.slice(0, 40).map((i) => `<span>${esc(i)}</span>`).join("")}</div><p class="note">These are real searches, not how many. <a href="${esc(kw.check_demand)}" target="_blank" rel="noopener">Compare demand in Google Trends</a>.</p>`
    : (f.seed ? `<p class="fix">See what India searches for "${esc(f.seed)}": <a href="https://trends.google.com/trends/explore?geo=IN&date=today%205-y&q=${encodeURIComponent(f.seed)}" target="_blank" rel="noopener">Google Trends, India</a>. Your plan will add the full keyword list.</p>` : `<p class="fix">Add a search word above to see what shoppers type.</p>`);
  const b = brief(f, r);
  $("toClaude").href = "https://claude.ai/new?q=" + encodeURIComponent(b);
  $("toGPT").href = "https://chatgpt.com/?q=" + encodeURIComponent(b);
  $("copy").onclick = async () => { try { await navigator.clipboard.writeText(b); $("copy").textContent = "Copied"; } catch { prompt("Copy the brief:", b); } };
  $("results").scrollIntoView({ behavior: "smooth" });
}

$("form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const f = Object.fromEntries(new FormData(e.target));
  f.goal = $("goal").value;
  $("err").classList.add("hidden");
  const raw = f.site.trim();
  const offline = !ENGINE;   // without the engine, Claude or ChatGPT reads the site instead
  const noSite = offline || !raw || /instagram\.com|wa\.me|whatsapp|amazon\.|flipkart\.|meesho\.|myntra\.|nykaa\.|etsy\.|^@/i.test(raw);
  $("go").disabled = true; $("go").textContent = "Checking…";
  try {
    const empty = { url: raw || "no website yet", checked: new Date().toISOString(), audit: { findings: [] }, claims: [], channel: raw || "none" };
    const [r, kw] = await Promise.all([noSite ? Promise.resolve(empty) : api("/api/check", { url: raw }), f.seed && !offline ? api("/api/keywords", { seed: f.seed, expand: true }).catch(() => null) : null]);
    r.offline = offline && !!raw && !/instagram\.com|wa\.me|whatsapp|amazon\.|flipkart\.|meesho\.|myntra\.|nykaa\.|etsy\.|^@/i.test(raw);
    r.noSite = noSite;
    r.kw = kw;
    store.set("boot:last", { f, r });
    render(f, r);
    if ($("consent").checked && !offline) {
      const s = await api("/api/share", { consent: true, site: r.url, category: f.category, city_tier: f.city_tier, goal: f.goal,
        high: r.audit.findings.filter((x) => x.severity === "high").length, medium: r.audit.findings.filter((x) => x.severity === "medium").length,
        claim_types: [...new Set(r.claims.map((x) => typeOf(x.phrase)))], seed: f.seed }).catch(() => null);
      if (s?.saved) { store.set("boot:shared", { id: s.id, delete_token: s.delete_token }); $("shared").textContent = "Thank you. Your anonymous summary was shared; you can delete it under Privacy."; $("forget").classList.remove("hidden"); }
    }
    track("site_check", { result: "ok", own_site: !noSite });
  } catch (err) {
    $("err").textContent = err.message; $("err").classList.remove("hidden");
    track("site_check", { result: "error" });
  } finally { $("go").disabled = false; $("go").textContent = "Run the check"; }
});

$("forget").addEventListener("click", async () => {
  const s = store.get("boot:shared");
  if (!s) return;
  try { const d = await api("/api/forget", s); store.del("boot:shared"); $("forget").classList.add("hidden"); $("forgot").textContent = d.deleted ? "Deleted." : "Nothing to delete; it may already be gone."; }
  catch (e) { $("forgot").textContent = e.message; }
});
if (store.get("boot:shared")) $("forget").classList.remove("hidden");

const SOURCES = [["Government open data", "https://www.data.gov.in/search?title={q}"], ["Statistics ministry (MoSPI)", "https://www.mospi.gov.in/search/node?keys={q}"],
  ["Government press releases (PIB)", "https://www.google.com/search?q=site%3Apib.gov.in+{q}"], ["Industry reports (IBEF)", "https://www.ibef.org/search?q={q}"],
  ["RBI publications", "https://www.google.com/search?q=site%3Arbi.org.in+{q}"], ["Google Trends, India, 5 years", "https://trends.google.com/trends/explore?geo=IN&date=today%205-y&q={q}"],
  ["Google Scholar", "https://scholar.google.com/scholar?q={q}+India"], ["Company filings at SEBI", "https://www.google.com/search?q=site%3Asebi.gov.in+DRHP+{q}"],
  ["ASCI ad rulings", "https://www.google.com/search?q=site%3Aascionline.in+{q}"], ["Reddit India discussions", "https://www.reddit.com/search/?q={q}+india"]];
function links() {
  const q = encodeURIComponent($("topic").value.trim() || "small business India");
  $("links").innerHTML = SOURCES.map(([n, u]) => `<li><a href="${u.replace("{q}", q)}" target="_blank" rel="noopener">${esc(n)}</a></li>`).join("");
}
$("topic").addEventListener("input", links); links();

const last = store.get("boot:last");
if (last) { for (const k of ["site", "category", "city_tier", "goal", "seed"]) if (last.f[k]) $(k).value = last.f[k]; }

// ---------- shopper side: many options in, a few best picks out ----------
const F = { for: "", cat: "", tags: new Set() };
let CAT = [];
const rupees = (n) => "₹" + Number(n).toLocaleString("en-IN");
const day = (d) => { const t = new Date(d); return isNaN(t) ? d : t.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }); };
function score(it) {
  let s = 0;
  if (F.cat && it.category === F.cat) s += 3;
  if (F.for && it.tags.includes(F.for)) s += 2;
  for (const t of F.tags) if (it.tags.includes(t)) s += 2;
  if (GIVING) s += (/\b(gift|hamper|set|box|combo)\b/i.test(it.name) ? 1.5 : 0) + (/^(Home|Accessories|Stationery|Art and culture|Toys and kids|Clothing)$/.test(it.category) ? 1 : 0) - (/\b(refill|protein|scrub|face ?wash|deodorant|pads?|toothpaste|shampoo)\b/i.test(it.name) ? 2 : 0); // things people wrap
  if (it.price != null) s += 0.5;           // a clear price helps a shopper decide
  return s;
}
// a thing its brand has taken down: kept in the catalogue so an old link and a saved list still know its name, never shown for sale and never counted
const live = (i) => !i.gone && !window.BootPrices?.get(i.url)?.gone;
function card(it, best) {
  if (!live(it)) return `<div class="item gone"><div class="row1"><span class="b">${esc(it.brand)}</span><span class="lab">${esc(it.category)}</span>${window.BootPrices ? window.BootPrices.saveBtn(it) : ""}</div><div class="n">${esc(it.name)}</div><p class="note">No longer in the brand's shop.</p>${it.gid ? `<div class="acts"><span class="more2"><a class="gd" href="guides/${esc(it.gid)}.html">See what's similar</a></span></div>` : ""}</div>`;
  const price = it.price != null ? `<div class="pr">${it.price_max || it.from ? "From " : ""}${rupees(it.price)}${it.mrp && it.mrp > it.price ? ` <span class="mrp">MRP ${rupees(it.mrp)}</span>` : ""}<small>${esc(it.price_note)}</small></div>` : (it.price_note ? `<div class="pr"><small>${esc(it.price_note)}</small></div>` : "");
  return `<div class="item${best ? " best" : ""}"><a class="hit" href="${esc(it.url)}" target="_blank" rel="noopener" aria-label="${esc(it.brand + ": " + it.name)}, opens the brand's shop"></a>
    ${(() => { const u = window.BootPrices?.picture(it.url); return u ? `<span class="ph"><img src="${esc(u)}" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer"></span>` : `<span class="ph"><img src="${window.BootCore?.art(it.category)}" alt="" loading="lazy" decoding="async"></span>`; })()}
    <div class="row1"><span class="b">${esc(it.brand)}${window.BootCore && window.BootCore.ownerNote(it.brand) ? `<small class="own">${esc(window.BootCore.ownerNote(it.brand))}</small>` : ""}</span><span class="lab">${esc(it.category)}</span>${window.BootPrices ? window.BootPrices.saveBtn(it) : ""}</div>
    <div class="n">${esc(it.name)}</div>${WHYQ && WHYQ.say(it) ? `<p class="yw" data-noi18n>${esc(WHYQ.say(it, document.documentElement.lang.startsWith("hi")))}${WHYQ.quote(it) ? `<q>${esc(WHYQ.quote(it))}</q>` : ""}</p>` : ""}<div class="w">${esc(it.why)}</div>${price}${it.gold && window.BootCore?.medal ? window.BootCore.medal(it.gold) : ""}${(() => { const l = window.BootPrices?.line(window.BootPrices.get(it.url)); return l ? `<p class="dropl">${esc(l)}</p>` : ""; })()}<div class="acts"><span class="go">${(window.BootPrices?.get(it.url) ? window.BootPrices.get(it.url).out : it.out) ? "Sold out for now. See it at " : "Buy from "}${esc(it.brand)} ↗</span><span class="more2"><button type="button" class="ck" data-check="${esc(it.url)}">Check it</button>${it.gid ? `<a class="gd" href="guides/${esc(it.gid)}.html">Guide</a>` : ""}</span></div>${it.seen && it.seen < NEWEST ? `<div class="note" style="margin-top:2px">Price from ${esc(day(it.seen))}</div>` : ""}</div>`;
}
// Many items, a little at a time; brands interleaved so a shopper sees range, not one shop.
let SHOWN = 12, NEWEST = "", GIVING = false, WHYQ = null;
// whole rows only: round up to the number of columns on this screen
const rows = (n) => { const w = $("picks").clientWidth || 360, c = innerWidth < 600 ? 2 : Math.max(2, Math.floor((w + 14) / 192)); return Math.ceil(n / c) * c; };
function interleave(items) {
  const by = new Map();
  for (const it of items) { if (!by.has(it.brand)) by.set(it.brand, []); by.get(it.brand).push(it); }
  const lanes = [...by.values()], out = [];
  for (let i = 0; out.length < items.length; i++) for (const l of lanes) if (l[i]) out.push(l[i]);
  return out;
}
const norm = (t) => String(t || "").toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "");
function matches(it, q) {
  if (!q) return true;
  // Tolerant search (typos, Hindi/English words) from guides-core.js; falls back to plain words if it didn't load.
  if (window.BootCore) return window.BootCore.matchScore(it, q) > 0;
  const hay = norm([it.brand, it.name, it.category, (it.tags || []).join(" "), it.why].join(" "));
  return norm(q).split(/\s+/).filter(Boolean).every((w) => hay.includes(w));
}
// Filters made from what is on the shelf (sift.js, shared with the Zeroing app). The craft notes come from the app's own files when they are there.
let NEXTF = null, SIFTED = { sig: "", F: {} }; const XTRA = { crafts: [], of: {}, time: {} }, bare = (u) => String(u).replace(/^https?:\/\/(www\.)?/, "").split("?")[0], placeOf = {}; let PLACES = 0;
const SI = window.ZSift?.({ hi: () => document.documentElement.classList.contains("hi"), h: esc, key: bare, state: (p) => String(p || "").split(", ").pop(), makerOf: (i) => ({ place: placeOf[i.brand] || "" }), stamp: () => PLACES, sends: () => "", cost: (i) => i.price, show: rupees, away: () => false, Shelves: window.Shelves, BootCore: window.BootCore, L: () => ({ items: CAT, ...XTRA }), nm: (x) => esc(document.documentElement.classList.contains("hi") ? x.hi : x.name), SORTS: [["", "Sort"], ["low", "Price, low to high"], ["high", "Price, high to low"], ["brand", "Brand, A to Z"]], ask: (a, b) => "#sift:" + encodeURIComponent(JSON.stringify({ ...a, ...b })), go: (u) => siftTo(u), count: track });
const siftTo = (u) => { const f = JSON.parse(decodeURIComponent(u.slice(6))); delete f.s; if (f.u && f.u !== SIFTED.F.u) bump("budgets", String(f.u)); SIFTED.F = Object.fromEntries(Object.entries(f).filter(([, v]) => v)); SHOWN = 24; showPicks(); findSearch(); };
document.addEventListener("click", (e) => { const a = e.target.closest?.('a[href^="#sift:"]'); if (!a) return; e.preventDefault(); siftTo(a.getAttribute("href")); });
document.addEventListener("change", (e) => { if (e.target.id !== "so") return; $("sort").value = e.target.value || "best"; fresh(); });
(window.BRANDS ??= fetch("brands/brands.json").then((r) => r.json())).then((d) => { for (const b of d.brands) placeOf[b.name] = b.place; PLACES = d.brands.length; if (CAT.length && SIFTED.F.p) showPicks(); }).catch(() => {});
if (location.hostname.endsWith("zeroingnow.com") || location.port === "8830") Promise.all(["crafts", "facts"].map((f) => fetch(`../app/${f}.json`).then((r) => r.json()))).then(([c, f]) => { XTRA.crafts = c.items; for (const [id, l] of Object.entries(f.craft)) for (const u of l) (XTRA.of[u] ||= []).push(id); XTRA.time = f.time; if (CAT.length) showPicks(); }).catch(() => {});
function showPicks() {
  if (!$("q")) return; // another site framed us, and safe.js took the page away
  const typed = $("q").value.trim(), W = window.ZWhy?.want(typed) || { on: false, rest: typed }, said = window.BootCore?.ask ? window.BootCore.ask(W.on ? W.rest : typed) : { text: W.rest, max: 0, gift: false }, q = said.text, who = F.for || (said.gift ? "gift" : "");
  GIVING = who === "gift";
  const budget = Number($("budget").value) || said.max || 0, sort = $("sort").value, brand = $("brand").value;
  const BP = window.BootPrices, moved = (it) => { const g = BP?.get(it.url); return g?.drop && BP.recent(g.drop) && !g.gone; };
  const C0 = window.BootCore, off = (it) => { const w = said.whom && C0?.forWhom(it); return w && w !== said.whom; }; // asked for men's: never show what says women's
  WHYQ = W.on ? W : null; const ALL = CAT.filter(live), pool = (F.only === "saved" ? CAT : ALL).filter((it) => (!W.on || W.fit(it)) && matches(it, q) && !off(it) && (!brand || it.brand === brand) && (F.only !== "saved" || BP?.saves.has(it.url)) && (F.only !== "drops" || moved(it)));
  let list = pool.filter((it) => (!F.cat || it.category === F.cat) && (!who || it.tags.includes(who)) &&
    [...F.tags].every((t) => it.tags.includes(t)) && (!budget || (it.price != null && it.price <= budget)));
  const rel = new Map(q && window.BootCore ? pool.map((it) => [it, Math.round(window.BootCore.matchScore(it, q)) + (said.whom && C0.forWhom(it) === said.whom ? 3 : 0)]) : said.whom ? pool.map((it) => [it, C0.forWhom(it) === said.whom ? 1 : 0]) : []); // the closest words first, then an even spread of brands
  if (W.on) for (const it of pool) rel.set(it, (rel.get(it) || 0) + Math.round(W.n(it) * 2)); // more reasons on its page, higher up
  const by = { best: (a, b) => (rel.get(b) || 0) - (rel.get(a) || 0) || score(b) - score(a) || (a.price ?? 1e9) - (b.price ?? 1e9),
    low: (a, b) => (a.price ?? 1e9) - (b.price ?? 1e9), high: (a, b) => (b.price ?? -1) - (a.price ?? -1),
    brand: (a, b) => a.brand.localeCompare(b.brand) || a.name.localeCompare(b.name) }[sort];
  for (const id of ["today", "z100", "mixes", "play", "guess", "hero"]) $(id)?.classList.toggle("off", !!(typed || F.cat || brand || F.only || SIFTED.F && Object.keys(SIFTED.F).length || budget)); // once someone is looking for something, show results first
  if (/^(https?:\/\/|www\.)\S+$/i.test(typed) || /^[a-z0-9-]+\.(in|com|co\.in|shop|store|org)\/\S+$/i.test(typed)) { $("count").textContent = ""; $("picks").innerHTML = `<div class="card"><p><b>That's a link.</b> Boot can read the page for you.</p><button class="btn" type="button" data-check="${esc(/^https?:/i.test(typed) ? typed : "https://" + typed)}">Check this product</button></div>`; return; }
  const sig = [F.cat, typed, F.only, brand].join("|"); if (sig !== SIFTED.sig) { SIFTED = { sig, F: NEXTF || {} }; } NEXTF = null; const SF = { ...SIFTED.F, s: sort === "best" ? "" : sort }, base = list; if (SI?.on(SF)) list = list.filter((i) => SI.fits(i, SF)); // filters belong to the shelf or search they were chosen on
  const fill = () => { $("bsift").innerHTML = SI && base.length > 3 ? SI.row(base, SF) : ""; }; if (showPicks.woke || typed) { showPicks.woke = true; fill(); } else { showPicks.woke = fill; (window.requestIdleCallback || setTimeout)(() => { if (showPicks.woke === fill) { showPicks.woke = true; fill(); } }, { timeout: 1500 }); } // counting every filter can wait until the first things are on the screen
  let relaxed = ""; const MK = window.BootMakers?.around({ cat: F.cat, q, brand, only: F.only }) || {};
  if (!list.length && base.length && SI?.on(SF)) { $("count").textContent = ""; $("picks").innerHTML = SI.none(SF); return; }
  if (!list.length) {   // never a dead end: drop the strictest filter first and say so
    const base = (useTags, useFor, useBudget) => pool.filter((it) => (!F.cat || it.category === F.cat) && (!useFor || !who || it.tags.includes(who)) &&
      (!useTags || [...F.tags].every((t) => it.tags.includes(t))) && (!useBudget || !budget || (it.price != null && it.price <= budget)));
    const steps = [[true, true, false, "budget"], [false, true, false, "budget and values"], [false, false, false, "budget, values and who it's for"]];
    for (const [t, f, bu, label] of steps) { const l = base(t, f, bu); if (l.length) { list = l; relaxed = label; break; } }
    if (!list.length && F.cat && !q && !MK.any) { list = pool.slice(); relaxed = "everything, since we have nothing in " + F.cat.toLowerCase() + " yet"; }
  }
  let near = "";
  if (!list.length && q && !MK.any) { // nothing for all the words: try any one of them, then good things to look at. Never a dead end.
    const w = q.split(/\s+/).filter((x) => x.length > 2), any = ALL.filter((it) => w.some((x) => matches(it, x)) && (!F.cat || it.category === F.cat));
    list = any.length ? any : ALL.filter((it) => !F.cat || it.category === F.cat); near = any.length ? "close" : "none";
  }
  list.sort(by);
  // one mixed list: brands interleaved so no shop dominates; price sorts keep strict price order
  if (sort === "best") { const g = new Map(); for (const it of list) { const k = rel.get(it) || 0; if (!g.has(k)) g.set(k, []); g.get(k).push(it); } list = [...g.values()].flatMap(interleave); }
  if (W.on && list.length && list.length < 4 && !near) { const c = list[0].category; list = [...list, ...ALL.filter((it) => W.fit(it) && it.category === c && !list.includes(it) && (!budget || it.price <= budget)).sort((a, b) => W.n(b) - W.n(a)).slice(0, 8)]; } // few of exactly that: others of the same kind, for the same reason
  NEWEST = ALL.reduce((m, i) => (i.seen > m ? i.seen : m), "");
  let h = near ? `<p class="note near">${near === "close" ? `Nothing for all of "${esc(q)}", so here is what's closest.` : `We don't have "${esc(q)}" yet. Meanwhile, some good things from Indian brands.`}</p>` : "";
  if (!near && !relaxed && (said.max || said.gift) && list.length) h = `<p class="note near">${[said.gift ? "<span>Good to give</span>" : "", said.max ? `<span>Up to ${rupees(said.max)}</span>` : ""].filter(Boolean).join(" · ")}</p>` + h;
  if (relaxed) { const low = relaxed === "budget" && budget ? Math.min(...list.filter((i) => i.price).map((i) => i.price)) : 0; // say what is true, then what is closest
    h += low && low < Infinity ? `<p class="note near"><span>Nothing under ${rupees(budget)} here yet.</span> <span>The closest starts at ${rupees(low)}.</span></p>` : `<p class="note" style="margin-top:16px">Nothing matched every filter, so these are the closest picks. We relaxed: ${esc(relaxed)}.</p>`; if (low && sort === "best") list.sort((x, y) => (x.price ?? 1e9) - (y.price ?? 1e9)); }
  if (W.on && list.length && !near) { const hi = document.documentElement.lang.startsWith("hi"); h = `<p class="note near" data-noi18n>${esc(W.head(hi))}</p>` + h; }
  $("shareq").classList.toggle("hidden", !typed || !list.length || !!near); $("tryq").classList.toggle("hidden", !!typed);
  if (list.length) h += `<div class="grp">${list.slice(0, rows(SHOWN)).map((i) => card(i)).join("")}${list.length > rows(SHOWN) ? `<button class="btn line more-btn" type="button" id="more">Show ${Math.min(rows(SHOWN + 24), list.length) - rows(SHOWN)} more of ${list.length - rows(SHOWN)}</button>` : ""}<p class="note">Prices as shown on each brand's own website${NEWEST ? ` on ${day(NEWEST)}` : ""}, unless a card gives another date. Some of these brands work with Zeroing; we earn nothing from any sale. <a href="https://zeroingnow.com/brands-we-admire" target="_blank" rel="noopener">How we choose ↗</a></p></div>`;
  if (F.cat && !q && list.length) h = `<div id="catTop"></div>` + h;
  h = (MK.top || "") + h + (MK.end || ""); if (MK.middle && $("z100")) $("z100").innerHTML = MK.middle;
  if (!list.length && F.only === "saved") h = `<p class="empty">Nothing saved yet. Tap the bookmark on anything you like, and Boot will keep an eye on its price.</p>`;
  $("picks").innerHTML = h || `<p class="empty">Nothing matches${q ? ` "${esc(q)}"` : " all of that"} yet. Try another word, remove a filter, or raise the budget.</p>`;
  if (F.cat && !q && list.length && window.BootTop) window.BootTop(F.cat, $("catTop"), ALL);
  const brands = new Set(ALL.map((i) => i.brand)).size;
  $("count").innerHTML = !list.length ? "" : F.only === "saved" ? `<b>${list.length}</b> <span>saved</span>` : list.length === ALL.length ? `<b>${window.BootMakers?.total() || brands}</b> <span>brands</span> · <b>${ALL.length.toLocaleString("en-IN")}</b> <span>products</span>` : `<b>${list.length}</b> <span>of ${ALL.length.toLocaleString("en-IN")} picks</span>`;
  drawUsual();
}
// ---------- what you are looking at, kept in the address ----------
// #find?q=sari&c=Clothing&u=3000. After the # on purpose: a browser never sends that part to a server or to the next page, so what someone searched for stays here.
const KEEP = ["q", "c", "o", "s", ...(SI?.KEYS || [])]; let typing = false;
const tabIn = () => location.hash.slice(1).split("?")[0], said$ = () => new URLSearchParams(location.hash.split("?")[1] || "");
function findHash() { const p = new URLSearchParams(), v = { q: $("q").value.trim().slice(0, 120), c: F.cat, o: F.only, s: $("sort").value === "best" ? "" : $("sort").value, ...SIFTED.F }; for (const k of KEEP) if (v[k]) p.set(k, v[k]); return "#find" + (String(p) ? "?" + p : ""); }
// a choice is a step for Back; the letters of one search are one step; a choice made inside the filter sheet takes the sheet's own step
function mark() { const h = findHash(), t = typing; typing = false; if (!$("v-find").classList.contains("on") || h === (location.hash || "#find")) return; const st = t ? { typing: 1 } : {};
  if (history.state?.over || (t && history.state?.typing)) history.replaceState(st, "", h); else history.pushState(st, "", h); }
function readFind() { const p = said$(); if (findHash() === (String(p) ? location.hash : "#find")) return; const g = (k) => (p.get(k) || "").slice(0, 200), cats = [...document.querySelectorAll('[data-k="cat"] button')]; $("q").value = g("q").slice(0, 120); F.cat = cats.some((b) => b.dataset.v === g("c")) ? g("c") : ""; F.only = ["saved", "drops"].includes(g("o")) ? g("o") : ""; $("sort").value = ["low", "high", "brand"].includes(g("s")) ? g("s") : "best"; $("brand").value = "";
  for (const b of cats) b.setAttribute("aria-pressed", b.dataset.v === F.cat); NEXTF = Object.fromEntries((SI?.KEYS || []).map((k) => [k, g(k)]).filter(([, v]) => v)); SIFTED = { sig: "", F: { ...NEXTF } }; SHOWN = history.state?.n || (String(p) ? 24 : 12); drawOnly(); if (CAT.length) showPicks(); }
// Find choices are counted coarsely, once things settle: category, sort, and only whether a search was typed.
let ft; function findSearch() { mark(); clearTimeout(ft); ft = setTimeout(() => track("find_search", { category: F.cat || "all", sort: $("sort").value, has_query: !!$("q").value.trim(), budget: SIFTED.F.u || "any" }), 1500); }
function drawUsual() {
  const p = prefs(), [cat, n] = topOf(p.cats), [bud, bn] = topOf(p.budgets);
  const show = cat && n >= 2 && !F.cat;
  $("usual").classList.toggle("hidden", !show);
  if (show) { $("usual").dataset.cat = cat; $("usual").dataset.budget = bn >= 2 ? bud : ""; $("usual").textContent = "Your usual: " + catName(cat) + (bn >= 2 ? " · under " + rupees(bud) : ""); }
}
const catName = (c) => (document.querySelector(`[data-k="cat"] [data-v="${window.CSS.escape(c)}"]`)?.textContent || c);
$("usual").addEventListener("click", () => {
  const c = $("usual").dataset.cat, bu = $("usual").dataset.budget;
  document.querySelectorAll('[data-k="cat"] button').forEach((x) => x.setAttribute("aria-pressed", x.dataset.v === c)); F.cat = c;
  if (bu) { NEXTF = { u: bu }; SIFTED.sig = ""; }
  SHOWN = 24; showPicks(); findSearch();
});
document.querySelectorAll(".seg").forEach((g) => g.addEventListener("click", (e) => {
  const b = e.target.closest("button"); if (!b) return;
  const k = g.dataset.k;
  if (k === "cat" && b.dataset.v) bump("cats", b.dataset.v);
  if (g.classList.contains("multi")) {
    const on = b.getAttribute("aria-pressed") !== "true"; b.setAttribute("aria-pressed", on);
    on ? F.tags.add(b.dataset.v) : F.tags.delete(b.dataset.v);
  } else {
    g.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === b)); F[k] = b.dataset.v;
  }
  showPicks(); findSearch();
}));
const fresh = () => { SHOWN = 24; showPicks(); findSearch(); };
$("budget").addEventListener("change", () => { if ($("budget").value) bump("budgets", $("budget").value); fresh(); }); $("sort").addEventListener("change", () => fresh());
$("brand").addEventListener("change", fresh);
$("tryq").addEventListener("click", (e) => { const b = e.target.closest("[data-try]"); if (!b) return; $("q").value = b.dataset.try; fresh(); $("count").scrollIntoView({ block: "center", behavior: "smooth" }); track("why_search", { word: b.dataset.try }); });
$("shareq").addEventListener("click", async () => { const q = $("q").value.trim(), n = $("count").querySelector("b")?.textContent || "", url = "https://zeroingnow.com/boot/" + (Object.keys(SIFTED.F).length || F.cat ? findHash() : "?q=" + encodeURIComponent(q)), text = `${q}: ${n} things made in India, with the reason beside each one.`; track("search_shared", { why: !!WHYQ });
  if (navigator.share) { try { await navigator.share({ text, url }); } catch { /* closed */ } } else window.open("https://wa.me/?text=" + encodeURIComponent(text + " " + url), "_blank", "noopener"); });
let qt; $("q").addEventListener("input", () => { clearTimeout(qt); qt = setTimeout(() => { typing = true; fresh(); }, 180); });
const only = (w) => { F.only = F.only === w ? "" : w; if (F.only) { F.cat = ""; document.querySelectorAll('[data-k="cat"] button').forEach((x) => x.setAttribute("aria-pressed", x.dataset.v === "")); } drawOnly(); fresh(); };
function drawOnly() { const n = window.BootPrices?.saves.all().length || 0; $("savedb").setAttribute("aria-pressed", F.only === "saved"); $("savedb").textContent = n ? `Saved ${n}` : "Saved"; $("sharel").classList.toggle("hidden", F.only !== "saved" || !n); $("dropsb").classList.toggle("hidden", F.only !== "drops"); }
$("savedb").addEventListener("click", () => only("saved")); $("dropsb").addEventListener("click", () => only("drops"));
$("today").addEventListener("click", (e) => { if (e.target.closest("[data-drops]")) { F.only = ""; only("drops"); $("count").scrollIntoView({ block: "center", behavior: "smooth" }); } });
$("sharel").addEventListener("click", async () => { const l = window.BootPrices.saves.all(), text = "My homegrown list:\n" + l.slice(0, 20).map((s) => `• ${s.name}, ${s.brand}: ${s.url}`).join("\n") + "\n\nMade on Boot: https://zeroingnow.com/boot/"; track("list_shared", { n: l.length });
  if (navigator.share) { try { await navigator.share({ text }); } catch { /* closed */ } } else location.href = "https://wa.me/?text=" + encodeURIComponent(text); });
// the daily record is newer than the catalogue file: show today's price, and the day it was read
function livePrices() { const P = window.BootPrices; if (!P?.loaded || !CAT.length) return; for (const it of CAT) { const g = P.get(it.url); if (g && !g.gone) { it.price = g.price; it.mrp = g.mrp; it.seen = g.seen; it.price_max = g.many ? it.price_max || g.price + 1 : null; if (/(₹|\brs\.?\s?\d)/i.test(it.price_note || "")) it.price_note = ""; /* an old price in the note would contradict today's */ } } }
addEventListener("boot:prices", () => { if (CAT.length) { livePrices(); showPicks(); } }); addEventListener("boot:saves", drawOnly); addEventListener("boot:lang", () => { if (CAT.length) showPicks(); }); addEventListener("boot:makers", () => { if (CAT.length) showPicks(); });
window.BootCatalog = () => CAT;
$("picks").addEventListener("click", (e) => {
  const sv = e.target.closest("[data-save]"); if (sv) { const it = CAT.find((x) => x.url === sv.dataset.save); if (it) { const on = window.BootPrices.saves.toggle(it); sv.setAttribute("aria-pressed", on); sv.setAttribute("aria-label", (on ? "Saved. Remove " : "Save ") + it.name); if (F.only === "saved") showPicks(); } return; }
  if (e.target.id === "more") { SHOWN += 24; showPicks(); history.replaceState({ ...history.state, n: SHOWN }, ""); return; }
  const c = e.target.closest("[data-check]");
  if (c) { e.preventDefault(); go("product"); checkSource = "find"; checkProduct(c.dataset.check); }
});
fetch("catalog.json").then((r) => r.json()).then((d) => { if (!$("q")) return; // another site framed us, and safe.js took the page away
  CAT = d.items;
  if (window.BootCore) { window.BootCore.assignIds(CAT); // then a fresh, even order each day: ties never favour whoever is first in the file
    const d0 = Math.floor(Date.now() / 864e5), at = new Map(CAT.map((i) => [i, window.BootCore.mix(i.brand + i.name, d0)])); CAT.sort((a, b) => at.get(a) - at.get(b)); }
  const names = [...new Set(CAT.filter(live).map((i) => i.brand))].sort((a, b) => a.localeCompare(b));
  $("brand").insertAdjacentHTML("beforeend", names.map((n) => `<option>${esc(n)}</option>`).join(""));
  livePrices(); drawOnly(); setTimeout(() => window.dispatchEvent(new Event("boot:catalog")), 0);
  showPicks();
}).catch(() => { $("picks").innerHTML = `<p class="empty">Could not load the list. Check your connection.</p>`; });


// ---------- check a product against the Zeroing standard ----------
const ST = { meets: "Meets", partly: "Partly", fails: "Falls short", missing: "Not shown", cant_tell: "Unclear" };
let lastProduct = null;
const show = (id, on) => $(id).classList.toggle("hidden", !on);
function linkFrom(raw) {
  const t = String(raw || ""), m = t.match(/https?:\/\/[^\s"<>\u201c\u201d]+/i), end = (u) => u.replace(/[),.!?;:*_'\]\u2019\u0964]+$/, "");
  if (m) return end(m[0]); const b = t.match(/(?:^|\s)((?:www\.)?[a-z0-9-]+(?:\.[a-z0-9-]+)*\.(?:in|com|co|org|shop|store|net)\/[^\s"<>]+)/i); // people also paste brand.in/products/soap
  return b ? "https://" + end(b[1]) : t.trim();
}
async function checkProduct(raw) {
  show("perr", false);
  const url = linkFrom(raw);
  if (!/^https?:\/\/[^\s/]+\.[^\s]+/i.test(url)) { $("perr").textContent = "That doesn't look like a link. Copy the product page's address and paste it here."; show("perr", true); $("purl").focus(); track("check_result", { verdict: "none", error: "not_a_link" }); return; }
  if (/^https?:\/\/([a-z]+\.)?(instagram|facebook|fb|youtube|youtu|pinterest|twitter|x|t|wa|whatsapp|threads)\.(com|be|me|net|watch|in)\//i.test(url)) { $("perr").textContent = "That's a post, not a product page. Open the shop from it and paste that link, or use Search with a photo and add a screenshot."; show("perr", true); return; }
  $("purl").value = url;
  if (!ENGINE) { $("perr").textContent = "The checking engine is not connected on this copy of Boot."; show("perr", true); return; }
  show("presult", false); show("recent", false); show("pload", true); $("pgo").disabled = true;
  track("check_started", { source: checkSource });
  const stages = ["Reading the page…", "Looking for where it's made and by whom…", "Checking claims, the label and the price…", "An AI model is reading it too…"];
  let i = 0; $("ploadt").textContent = stages[0];
  const tick = setInterval(() => { i = Math.min(i + 1, stages.length - 1); $("ploadt").textContent = stages[i]; }, 1400);
  try {
    const r = await api("/api/product", { url });
    lastProduct = r;
    renderProduct(r); window.dispatchEvent(new Event("boot:checked"));
    if (window.BootPrices) { await window.BootPrices.ready; const h = window.BootPrices.record(r.url); $("precord").innerHTML = h; show("precord", !!h); }
    fileIt("product", (r.product.name || r.url) + " · " + (r.gold?.says || r.verdict.label), r);
    const p = prefs(); p.checks = (p.checks || 0) + 1; store.set("boot:prefs", p); show("hint", false);
    track("check_result", { verdict: r.verdict.key, marketplace: !!r.product.marketplace, error: "none" });
  } catch (e) {
    $("perr").textContent = e.message; show("perr", true);
    if (e.fallback === "screenshot" && window.BootLens) { // never a dead end: read a screenshot of the page instead
      const b = document.createElement("button"); b.type = "button"; b.className = "btn line shot"; b.textContent = "Read a screenshot instead";
      b.addEventListener("click", () => { track("screenshot_fallback", {}); window.BootLens.open(); }); $("perr").appendChild(document.createElement("br")); $("perr").appendChild(b);
    }
    track("check_result", { verdict: "none", error: errKind(e.message) });
  } finally { clearInterval(tick); show("pload", false); $("pgo").disabled = false; checkSource = "paste"; }
}
let checkSource = "paste";
const errKind = (m) => /block|robot|captcha|doesn't let apps/i.test(m) ? "blocked" : /doesn't exist/i.test(m) ? "not_found" : /did not answer|fetch|network|load/i.test(m) ? "network" : /link|address|url/i.test(m) ? "bad_link" : /too many|wait|limit/i.test(m) ? "busy" : "other";
// ---------- "what these words mean": shown until opened twice ----------
const TIPS = {
  mrp: "MRP is the Maximum Retail Price printed by law. No shop may charge more. A discount is only real if the product actually sold at the MRP.",
  lowest30: "From 1 January 2027, Indian e-commerce rules ask shops to show the lowest price of the last 30 days next to any discount, so a 'sale' can't be invented.",
  best_before: "Food, cosmetics and other things that go off must show a best-before or expiry date. Clothes, bags and homeware don't need one.",
  licence: "Food needs an FSSAI number, cosmetics a manufacturing licence, Ayurvedic products an AYUSH licence. You can look each one up on the official site.",
};
function tip(key) {
  if ((prefs().tips || {})[key] >= 2) return "";
  return `<button type="button" class="tipb" data-tip="${key}" aria-expanded="false" aria-label="What this means">?</button>`;
}
function tipBody(key, cls = "tipp") { return `<p class="${cls} hidden" data-tipfor="${key}">${esc(TIPS[key])}</p>`; }
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-tip]"); if (!b) return;
  const k = b.dataset.tip, box = b.closest(".card, .chk, .kv")?.querySelector(`[data-tipfor="${k}"]`); if (!box) return;
  const open = b.getAttribute("aria-expanded") !== "true";
  b.setAttribute("aria-expanded", open); box.classList.toggle("hidden", !open);
  if (open) bump("tips", k);
});
// ---------- your last checks, on the home screen ----------
function drawRecent() {
  const r = files().filter((f) => f.kind === "product").slice(0, 3);
  const on = r.length && $("presult").classList.contains("hidden");
  show("recent", on);
  if (!on) return;
  $("recent").innerHTML = "<h3>Your last checks</h3>" + r.map((f) => { const d = f.data || {}; const name = (d.product?.name || f.title || "").replace(/ · .*$/, "");
    return `<button type="button" data-open="${f.id}"><b>${esc(name)}</b><span><i class="dot ${esc(d.verdict?.key || "")}"></i>${esc(d.verdict?.label || "Checked")}</span></button>`; }).join("");
}
$("recent").addEventListener("click", (e) => {
  const b = e.target.closest("[data-open]"); if (!b) return;
  const f = files().find((x) => String(x.id) === b.dataset.open); if (f) { lastProduct = f.data; renderProduct(f.data); show("recent", false); }
});
// Two flags often quote the same sentence: show it once.
function distinct(ev) {
  const out = [];
  for (const e of ev) {
    if (!e.quote) continue;
    const core = e.quote.replace(/^…|…$/g, "");
    const mid = core.slice(Math.floor(core.length / 2) - 12, Math.floor(core.length / 2) + 12);
    if (out.some((o) => o.quote.includes(mid))) continue;
    out.push(e);
    if (out.length === 2) break;
  }
  return out;
}
// After a check comes the question "so what do I buy?". Boot answers with the same kind of thing whose page tells more, in the Zeroing app.
const APP = "../app/", pageOf = (u) => { try { const x = new URL(u); return x.hostname.replace(/^www\./, "") + x.pathname.replace(/\/$/, ""); } catch { return ""; } };
// what a thing is made of: clay belongs beside clay
const MADE = [/\b(clay|terracotta|earthen|mitti|longpi)\b/, /\b(ceramic|stoneware|porcelain)\b/, /\b(soapstone|kalchatti|stone)\b/, /\b(cast iron|sheet iron|iron)\b/, /\b(steel|tri-?ply)\b/, /\bbrass\b/, /\bcopper\b/, /\b(bronze|kansa)\b/, /\b(wood|wooden|teak|mango wood|bamboo|cane)\b/, /\b(cotton|khadi|mul|muslin)\b/, /\bsilk\b/, /\blinen\b/, /\b(wool|woollen|merino|pashmina|cashmere)\b/, /\bleather\b/, /\b(jute|sabai|sikki|moonj|kauna|reed|madurkathi|hyacinth|grass)\b/, /\bdenim\b/];
// these words cover very different things, so being the same kind is not enough to call two of them close
const WIDE = new Set(["cookware", "tableware", "furniture", "toy", "set", "jewellery", "bag", "class", "trip", "snack", "make-up", "dress", "top", "breakfast", "book"]);
const madeOf = (t) => MADE.flatMap((re, i) => (re.test(String(t || "").toLowerCase()) ? [i] : []));
function nextFor(r) {
  const C = window.BootCore, el = $("pnext"); if (!el || !C || !CAT.length) return show("pnext", false);
  const p = r.product || {}, all = CAT.filter(live), here = all.find((i) => pageOf(i.url) === pageOf(r.url)), it = here || { name: p.name || "", category: "" }, kind = C.kindOf(it), told = (g) => (g ? g[0] / g[1] : 0);
  const mine = r.gold ? r.gold.met / r.gold.of : 0, words = new Set(C.tokens(it.name)), stuff = madeOf(it.name), same = (i) => stuff.length && madeOf(i.name).some((m) => stuff.includes(m)), plain = new Set(C.tokens(kind)), near = (i) => C.tokens(i.name).filter((w) => words.has(w) && !plain.has(w)).length + (same(i) ? 1 : stuff.length && madeOf(i.name).length ? -1 : 0), best = [], isClose = (i) => near(i) >= (WIDE.has(kind) ? 1 : 0), more = (i) => told(i.gold) > mine;
  const rank = (test) => { const seen = new Set([String(p.brand || "").toLowerCase()]); for (const [, i] of all.filter((i) => i !== here && !i.out && C.kindOf(i) === kind && test(i)).map((i) => [near(i) + (same(i) ? 1.5 : 0) + told(i.gold) + (p.price && i.price ? 1.2 - Math.min(1.2, Math.abs(Math.log(i.price / p.price))) : 0), i]).sort((a, b) => b[0] - a[0])) { const b = i.brand.toLowerCase(); if (seen.has(b)) continue; seen.add(b); best.push(i); if (best.length === 3) break; } return best.length; };
  // close and telling more comes first; then close, whatever its page tells; then, said plainly, the nearest we have
  const how = !kind ? "" : rank((i) => isClose(i) && more(i)) ? "more" : rank(isClose) ? "close" : rank((i) => told(i.gold) >= .5 && more(i)) ? "far" : "";
  const SAY = { more: "The same kind of thing, from makers whose pages tell you more. Not the same product. Nobody paid to be here.", close: "The same kind of thing, from other makers. Their pages don't tell you more than this one, so ask before you buy. Nobody paid to be here.", far: "We have nothing very close to this yet. These are the nearest, and their pages tell you more. Nobody paid to be here." };
  const go = (i) => `${APP}#/t/${i.gid}`, own = best.filter((i) => C.LINKED[i.brand]);
  el.innerHTML = `<h3>What to do next</h3>` + (best.length ? `<p class="note" style="margin-top:2px">${SAY[how]}</p><ul class="nx">${best.map((i) => `<li><a href="${esc(go(i))}">${C.pic(i.image, 240) || `<span class="np">${C.icon(i.category, 28)}</span>`}<span class="nt"><small>${esc(i.brand)}</small><b>${esc(i.name)}</b><span>${i.price ? (i.from ? "from " : "") + C.rupees(i.price) : ""} ${C.medal(i.gold)}</span></span></a></li>`).join("")}</ul>${own.map((i) => `<p class="own">${esc(i.brand)}: ${esc(C.LINKED[i.brand])}.</p>`).join("")}` : "")
    + (here ? `<a class="dirlink" href="${esc(go(here))}"><b>This one is in the Zeroing app</b><span>Save it, compare it, see the maker ›</span></a>` : kind ? `<a class="dirlink" href="${APP}#/find?q=${encodeURIComponent(kind)}"><b>See more in the Zeroing app</b><span>All from Indian makers ›</span></a>` : `<a class="dirlink" href="${APP}"><b>Look in the Zeroing app</b><span>Things from Indian makers ›</span></a>`);
  show("pnext", true);
}
function renderProduct(r) {
  try { // reviews for this exact page: host and path, no query string
    const u = new URL(r.url || r.product?.url || ""); const el = $("previews");
    if (el && window.BootReviews) { el.dataset.reviews = "url:" + u.host.replace(/^www\./, "") + u.pathname.replace(/\/$/, ""); window.BootReviews.mount(el); }
  } catch { /* no reviews without a page address */ }
  const p = r.product;
  if (p.brand && p.brand === p.brand.toUpperCase()) p.brand = (CAT || []).find((i) => i.brand.toUpperCase() === p.brand)?.brand || p.brand; // write a name the way we write everyone's
  { const h = new URLSearchParams({ n: p.name || "", s: p.brand || "", u: r.url || "" }); if (p.price) h.set("p", Math.round(p.price)); $("pbought").href = "bought.html#" + h; }
  const what = `${esc(p.name || r.url)}<small>${[p.brand, p.price ? "₹" + p.price.toLocaleString("en-IN") : ""].filter(Boolean).map(esc).join(" · ")}</small>`;
  const counts = r.guidelines.reduce((o, g) => ((o[g.status] = (o[g.status] || 0) + 1), o), {});
  $("pverdict").className = "verdict " + r.verdict.key;
  const nm = (k) => r.guidelines.filter((g) => k.includes(g.status)).map((g) => g.name.toLowerCase());
  const T2 = (a) => a.map((x) => (window.BootI18n ? window.BootI18n.t(x[0].toUpperCase() + x.slice(1)) : x)).join(", ");
  const says = nm(["meets", "partly"]), gaps = nm(["missing", "cant_tell"]), short = nm(["fails"]);
  const three = `<ul class="three"><li><span>The page shows</span>${says.length ? esc(T2(says.slice(0, 4))) : "very little Boot could confirm"}</li><li><span>It leaves out</span>${gaps.length ? esc(T2(gaps.slice(0, 4))) : "nothing Boot checks for"}</li>${short.length ? `<li><span>Falls short on</span>${esc(T2(short))}</li>` : ""}<li><span>Ask the brand</span>${r.questions[0] ? esc(r.questions[0].ask) : "nothing left to ask"}</li></ul>`;
  const G = r.gold, tr = (x) => (window.BootI18n ? window.BootI18n.t(x) : x);
  // one grade, in words, the same one shown on every card, guide and answer
  const gring = G ? `<div class="gold ${esc(G.level)}" role="img" aria-label="${esc(G.says)}: ${G.met} of ${G.of} questions answered">${window.BootCore.bars({ lot: 3, some: 2, little: 1 }[G.level])}<div><strong>${esc(G.says)}</strong><p>${G.met} of ${G.of} questions answered.</p><p>It is about the page, not how good the product is.</p></div></div>` : "";
  const glyph = { meets: '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>', partly: "½", fails: "!", missing: "?", cant_tell: "?" };
  const beads = `<ul class="beads" aria-label="The seven checks">${r.guidelines.map((g) => `<li><button type="button" class="${g.status}" data-gl="${g.key}" aria-label="${esc(g.name)}: ${ST[g.status]}"><i aria-hidden="true">${glyph[g.status]}</i><span>${esc(g.name === "Sustainability" ? "Green" : g.name)}</span></button></li>`).join("")}</ul>`;
  $("pverdict").innerHTML = `<p class="what">${what}</p>` + gring + `${r.verdict.key === "no_fit" ? `<p class="fix nf">${esc(r.verdict.line)}</p>` : ""}${three}<p class="bk">Seven things we look at. Tap one to read more.</p>` + beads + `${/^https:/.test(p.image || "") ? `<a class="howlink glens" href="https://lens.google.com/uploadbyurl?url=${encodeURIComponent(p.image)}" target="_blank" rel="noopener">Find this elsewhere with Google Lens ↗</a>` : ""}<a class="howlink" href="how.html">How Boot checks, and how it earns ›</a>`;
  const gbox = $("pgold"); if (gbox) { gbox.classList.toggle("hidden", !G); if (G) { const grp = [...new Set(G.checks.map((c) => c.group))];
    gbox.innerHTML = `<h3>Every question, one by one</h3><p class="note">The same questions for every brand. An answer counts if it is on this page, or one tap away on the brand\u2019s own policy, contact or about page.</p>` + grp.map((n) => { const c = G.checks.filter((x) => x.group === n), k = c.filter((x) => x.met !== null);
      return `<details class="gl"><summary><h4>${esc(n)}</h4><span class="st ${k.every((x) => x.met) ? "meets" : k.some((x) => x.met) ? "partly" : ""}">${k.filter((x) => x.met).length} of ${k.length}</span></summary><div class="body">${k.map((x) => `<div class="gc ${x.met ? "y" : "n"}"><i aria-hidden="true">${x.met ? "✓" : "–"}</i><div><b>${esc(x.name)}</b>${x.more ? `<em class="fur">Goes further</em>` : ""}<span class="sr"> ${x.met ? "shown" : "not shown"}</span>${x.met ? `<p data-noi18n>${esc(x.quote)}</p>${/^https?:/.test(x.from || "") ? `<p><a href="${esc(x.from)}" target="_blank" rel="noopener">One tap away on the brand's site ↗</a></p>` : ""}` : "<p>Boot couldn't find it.</p>"}</div></div>`).join("")}</div></details>`; }).join(""); } }
  $("plist").innerHTML = r.guidelines.map((g) => `<details class="gl" id="gl-${g.key}"${g.status === "fails" ? " open" : ""}><summary><h4>${esc(g.name)}</h4><span class="st ${g.status}">${ST[g.status]}</span></summary>
    <div class="body"><p class="rule">${esc(g.rule)}</p><p class="why">${esc(g.why)}</p>${distinct(g.evidence).map((e) => `<blockquote>${esc(e.quote || e.phrase)}</blockquote>`).join("")}${g.ask ? `<p class="ask"><b>Ask:</b> ${esc(g.ask)}</p>` : ""}</div></details>`).join("");
  // facts strip, label, price, AI reading
  const pr = r.pricing || {}, lab = r.label || { items: [], licences: [] };
  const fact = (k, v) => `<div><span>${k}</span><b>${esc(v)}</b></div>`;
  $("pfacts").innerHTML = [
    fact("Price", pr.price ? "₹" + pr.price.toLocaleString("en-IN") : "Not shown"),
    fact("MRP", pr.mrp ? "₹" + pr.mrp.toLocaleString("en-IN") + (pr.discount_pct ? ` (−${pr.discount_pct}%)` : "") : "Not shown"),
    fact("Label", `${lab.shown ?? 0} of ${lab.of ?? 7} shown`),
  ].join("");
  const ok = '<svg viewBox="0 0 24 24" class="y" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>', no = '<svg viewBox="0 0 24 24" class="n" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17"/></svg>';
  $("plabelnote").textContent = lab.note || "";
  const tipFor = (k) => k === "best_before" ? tip("best_before") : k === "mrp" ? tip("mrp") : "";
  const tipIn = (k) => k === "best_before" || k === "mrp" ? tipBody(k) : "";
  $("plabel").innerHTML = lab.items.map((i) => i.na ? `<div class="chk na"><span class="na-dot" aria-hidden="true">–</span><b>${esc(i.name)}${tipFor(i.key)}<span class="sr"> not needed</span></b><p>${esc(i.quote)}</p>${tipIn(i.key)}</div>` : `<div class="chk">${i.found ? ok : no}<b>${esc(i.name)}${tipFor(i.key)}<span class="sr"> ${i.found ? "shown" : "not shown on the page"}</span></b>${i.found ? `<p>${esc(i.quote)}</p>` : "<p>Not shown on the page.</p>"}${tipIn(i.key)}</div>`).join("");
  if ((lab.elsewhere || []).length) $("plabel").innerHTML += `<h3 class="gi-h">Found on the brand's other pages</h3><p class="note">Not on the product page itself, where the rules want it, but the brand does publish it.</p>` +
    lab.elsewhere.map((x) => `<div class="chk">${ok}<b>${esc(x.name)}</b><p>“${esc(x.quote)}”</p><p><a href="${esc(x.from)}" target="_blank" rel="noopener">Read it on the brand's site</a></p></div>`).join("");
  $("plic").innerHTML = `<h3>Licence and registration numbers${tip("licence")}</h3>${tipBody("licence")}` + (lab.licences.length ? lab.licences.map((l) => `<div class="chk">${ok}<b>${esc(l.name)}: ${esc(l.value)}</b><p><a href="${esc(web(l.check_at))}" target="_blank" rel="noopener">Check it on the official site</a></p></div>`).join("") : '<p class="fix">No licence or registration number found on the page. Food needs an FSSAI number; cosmetics a manufacturing licence; Ayurvedic products an AYUSH licence.</p>');
  if ((lab.gi || []).length) $("plic").innerHTML += `<h3 class="gi-h">Protected place names (GI)</h3><p class="note">Only registered makers may use these names. Seeing one is a reason to ask, not proof either way.</p>` +
    lab.gi.map((g) => `<div class="chk gi">${ok}<b>${esc(g.name)}</b><p>${esc(g.quote)}</p><p><a href="${esc(web(g.check_at))}" target="_blank" rel="noopener">Look it up in the GI registry</a></p></div>`).join("");
  const yn = (b) => (b ? "Yes" : "Not shown");
  $("pprice").innerHTML = [["Price", pr.price ? "₹" + pr.price.toLocaleString("en-IN") : "Not shown"], ["MRP", pr.mrp ? "₹" + pr.mrp.toLocaleString("en-IN") : "Not shown"], ["Discount", pr.discount_pct ? pr.discount_pct + "%" : "None shown"],
    ["Inclusive of all taxes", yn(pr.taxes_included)], ["30-day lowest price", yn(pr.prior_price_shown)], ["Cash on delivery", yn(pr.cod)], ["Returns", pr.returns || "Not shown"], ["Delivery", pr.shipping_note || "Not shown"]]
    .map(([k, v]) => { const t = k === "MRP" ? "mrp" : k === "30-day lowest price" ? "lowest30" : ""; const tb = t ? tip(t) : "";
      return `<dt>${k}${tb}</dt><dd>${esc(v)}</dd>${tb ? tipBody(t) : ""}`; }).join("");
  const ai = r.ai;
  $("pai").innerHTML = !ai ? '<p class="fix">The AI reading is off on this copy of Boot.</p>' : ai.error ? `<p class="fix">${esc(ai.error)}</p>` :
    (ai.summary ? `<p class="ai-sum">${esc(ai.summary)}</p>` : "") + ai.facts.map((x) => `<div class="chk">${ok}<b>${esc(x.label)}: ${esc(x.value)}</b><p>“${esc(x.quote)}”</p></div>`).join("") + (ai.dropped ? `<p class="note">${ai.dropped} line${ai.dropped > 1 ? "s" : ""} dropped: not found word for word on the page.</p>` : "");
  pview("std");
  $("pask").innerHTML = r.questions.map((q) => `<li>${esc(q.ask)}</li>`).join("") || "<li>Nothing left to ask from this page.</li>";
  $("pcopy").closest(".btns").classList.toggle("hidden", !r.questions.length);
  $("plimits").innerHTML = r.limits.map((l) => `<li>${esc(l)}</li>`).join("");
  nextFor(r);
  show("presult", true); show("jump", false);
  $("pverdict").scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
  $("pverdict").focus({ preventScroll: true });
}
$("pverdict").addEventListener("click", (e) => { const b = e.target.closest("[data-gl]"); if (!b) return; pview("std"); const g = $("gl-" + b.dataset.gl); if (g) { g.open = true; g.scrollIntoView({ block: "center", behavior: "smooth" }); g.querySelector("summary").focus({ preventScroll: true }); } });
function pview(v) {
  document.querySelectorAll("[data-pv]").forEach((b) => b.setAttribute("aria-selected", b.dataset.pv === v));
  document.querySelectorAll(".ppanel").forEach((d) => d.classList.toggle("on", d.id === "pv-" + v));
}
document.querySelectorAll("[data-pv]").forEach((b) => b.addEventListener("click", () => pview(b.dataset.pv)));
$("presult").addEventListener("click", (e) => {
  const b = e.target.closest("[data-gl]"); if (!b) return;
  const d = $("gl-" + b.dataset.gl); d.open = true; d.scrollIntoView({ behavior: "smooth", block: "center" });
});
$("pform").addEventListener("submit", (e) => { e.preventDefault(); checkProduct($("purl").value); });
$("purl").addEventListener("paste", () => setTimeout(() => { if (/^https?:\/\//i.test(linkFrom($("purl").value))) checkProduct($("purl").value); }, 0));
if (navigator.clipboard?.readText) {
  show("ppaste", true);
  $("ppaste").addEventListener("click", async () => { try { const t = await navigator.clipboard.readText(); if (t.trim()) { $("purl").value = linkFrom(t); return checkProduct(t); } } catch { /* the browser asks first, and some never allow it */ } $("perr").textContent = "Nothing to paste yet. Copy the product page's address first, or hold your finger on the box and choose Paste."; show("perr", true); $("purl").focus(); });
}
$("ptry").addEventListener("click", () => { const u = "https://okhai.org/products/okhai-bloom-hand-block-printed-pure-cotton-kurta"; $("purl").value = u; track("try_example", {}); checkProduct(u); });
$("hdraft").addEventListener("click", async () => {
  if (!lastProduct) return;
  const p = lastProduct.product, what = $("hwhat").value;
  const t = `Hello,\n\nI ordered ${p.name || "a product"}${p.brand ? " from " + p.brand : ""}${p.price ? " (listed at ₹" + p.price.toLocaleString("en-IN") + ")" : ""} from this page: ${lastProduct.url}\n\nThe problem: ${what}.\nOrder number: [add yours]\nOrder date: [add date]\n\nPlease acknowledge this within 48 hours and resolve it within one month, and share your grievance officer's contact, as Rule 4(5) of the Consumer Protection (E-Commerce) Rules, 2020 requires.\n\nThank you`;
  try { await navigator.clipboard.writeText(t); $("hdraft").textContent = "Copied. Add your order number and send"; track("support_draft", { what }); } catch { $("hdraft").textContent = "Couldn't copy"; }
  setTimeout(() => { $("hdraft").textContent = "Copy message"; }, 3000);
});
$("pcall").addEventListener("click", async () => {
  if (!lastProduct) return;
  const r = lastProduct, gaps = r.guidelines.filter((g) => ["missing", "cant_tell"].includes(g.status)).map((g) => g.name.toLowerCase());
  const lead = gaps.length ? `your page for ${r.product.name || "this product"} doesn't show ${gaps.slice(0, 3).join(", ")}. Could you add it?` : `a question about ${r.product.name || "this product"}:`;
  const text = `${r.product.brand ? r.product.brand + ", " : ""}${lead} ${r.questions[0] ? r.questions[0].ask + " " : ""}Checked with Boot by Zeroing.`.replace(/^./, (c) => c.toUpperCase());
  track("call_out", {});
  if (navigator.share) { try { await navigator.share({ text, url: r.url }); return; } catch { return; } }
  window.open("https://x.com/intent/post?text=" + encodeURIComponent(text) + "&url=" + encodeURIComponent(r.url), "_blank", "noopener");
});
$("smine").addEventListener("click", () => { try { window.sessionStorage.setItem("zeroing:mine", JSON.stringify({ brand: $("sbrand").value.trim(), website: $("surl").value.trim(), instagram: $("sinst").value.trim() })); } catch { /* the form opens empty */ } }); // what they typed goes with them, on this device only
$("sugg").addEventListener("submit", async (e) => {
  e.preventDefault(); const m = $("smsg");
  if ($("sbrand").value.trim().length < 2) { m.textContent = "Name the brand."; return; }
  m.textContent = "Sending…";
  try {
    const r = await (await fetch((window.BOOT_ENGINE || "") + "/api/suggest", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ brand: $("sbrand").value, url: $("surl").value, why: $("swhy").value, social: $("sinst").value, website: $("sweb").value }) })).json();
    m.textContent = r.error || r.note || "Thank you."; if (r.saved) { $("sugg").reset(); track("brand_suggested", {}); }
  } catch { m.textContent = "Couldn't send right now. Try again in a minute."; }
});
// Brands: a private fix list from their own page (EWG and Open Food Facts give makers a free tool to improve before shoppers judge).
const FIX = {
  maker: ["Name who made or marketed it, with the full address", "Add a line such as \"Manufactured by: [unit name], [full address]\". Marketplaces and the Legal Metrology rules require it."],
  origin: ["Say the country of origin", "Add \"Country of origin: India\" near the price or in product details."],
  quantity: ["Give the net quantity", "Add \"Net quantity: 100 g\" (or ml, or number of pieces) as printed on the pack."],
  mrp: ["Show the MRP as inclusive of all taxes", "Write \"MRP ₹1,200 (inclusive of all taxes)\" next to the selling price."],
  best_before: ["Show best before or expiry", "For food and skincare, add \"Best before 12 months from manufacture\" or the expiry date format used on the pack."],
  care: ["Give a customer-care contact", "Add a phone or email and your grievance officer's name, as the E-Commerce Rules require."],
  ingredients: ["List every ingredient or material", "Give the full list in order, as on the pack, not just the hero ingredients."],
  origin_g: ["Name who makes it and where", "Say the workshop, unit or artisan group and the town. Shoppers trust a name."],
  honesty: ["Back up or soften bold claims", "For words like \"organic\", \"clinically tested\" or \"chemical-free\", link the certificate or report, or remove the word."],
  craft: ["Say what it's made of and how", "Name the material in full and the process: handloom, hand block print, cold process, small batch."],
  design: ["Say who designed it", "Credit the designer or studio, and say if it's an original design."],
  culture: ["Credit the tradition", "Name the craft and region it comes from, and the community behind it."],
  sustainability: ["Show the practice, not the word", "Replace \"eco-friendly\" with the specific thing: plastic-free pack, natural dye, take-back scheme."],
  price: ["Make the price honest", "Show the MRP only if it really sold at that price. From 1 January 2027, show the lowest price of the last 30 days beside any discount."],
};
const T = (s) => (window.BootI18n ? window.BootI18n.t(s) : s);
$("fxform").addEventListener("submit", async (e) => {
  e.preventDefault(); const url = linkFrom($("fxurl").value);
  if (!/^https?:\/\/[^\s/]+\.[^\s]+/i.test(url)) { $("fxerr").textContent = "Paste the full link to one of your product pages."; show("fxerr", true); return; }
  show("fxerr", false); show("fxload", true); show("fxout", false);
  try {
    const r = await api("/api/product", { url }); const items = [];
    for (const i of (r.label?.items || [])) if (!i.na) items.push({ ok: i.found ?? i.shown ?? !!i.quote, k: i.key, name: i.name, quote: i.quote });
    for (const g of r.guidelines || []) items.push({ ok: g.status === "meets", k: g.key === "origin" ? "origin_g" : g.key, name: g.name, quote: (g.evidence || [])[0]?.quote });
    const add = items.filter((i) => !i.ok && FIX[i.k]), good = items.filter((i) => i.ok);
    $("fxout").innerHTML = `<p class="fxsum">${add.length ? `${add.length} things to add, ${good.length} already good` : "Your page covers everything Boot checks."}</p>
      <ul class="fx">${add.map((i) => `<li class="add"><b>${esc(T(FIX[i.k][0]))}</b><p>${esc(T(FIX[i.k][1]))}</p></li>`).join("")}
      ${good.map((i) => `<li class="ok"><b>${esc(T("Already good"))}: ${esc(T(i.name))}</b>${i.quote ? `<p>“${esc(String(i.quote).slice(0, 140))}”</p>` : ""}</li>`).join("")}</ul>
      <p class="note">Fix the page, then check it again. Boot reads the live page, so the public reading updates on its own.</p>`;
    if (r.gold) { const miss = r.gold.checks.filter((c) => c.met === false); $("fxout").innerHTML = `<div class="gold ${esc(r.gold.level)}">${window.BootCore.bars({ lot: 3, some: 2, little: 1 }[r.gold.level])}<div><strong>${esc(r.gold.says)}</strong><p>${r.gold.met} of ${r.gold.of} questions answered. ${miss.length ? `${miss.length} to go. Each line says what to add.` : "Nothing is missing."}</p></div></div><ol class="gfix">${miss.map((c) => `<li><b>${esc(c.name)}</b><span>${esc(c.fix)}</span></li>`).join("")}</ol>` + $("fxout").innerHTML; }
    show("fxout", true); track("fix_list", { to_add: add.length });
  } catch (err) { $("fxerr").textContent = "Couldn't read that page: " + (err.message || "try again"); show("fxerr", true); }
  show("fxload", false);
});
const badgeFor = (url) => { let key = "url:"; try { const u = new URL(url); key += u.host.replace(/^www\./, "") + u.pathname.replace(/\/$/, ""); } catch { key += "your-page"; }
  const E = window.BOOT_ENGINE || "https://zeroing-boot.zeroingindia.workers.dev";
  return `<a href="https://zeroingnow.com/boot/?url=${encodeURIComponent(url || "")}"><img src="${E}/api/badge?item=${encodeURIComponent(key)}" alt="Check this page with Boot" height="40"></a>`; };
$("badgecode").placeholder = "Paste your product link above first; the badge code appears here.";
$("fxurl").addEventListener("input", () => { const u = linkFrom($("fxurl").value); $("badgecode").value = /^https?:\/\/[^\s/]+\.[^\s]+/i.test(u) ? badgeFor(u) : ""; });
$("badgecopy").addEventListener("click", async () => { try { await navigator.clipboard.writeText($("badgecode").value); $("badgecopy").textContent = "Copied"; track("badge_copied", {}); } catch { $("badgecode").select(); } });
// Open Food Facts-style open data: the whole catalogue, free to download and reuse.
$("opendata").addEventListener("click", (e) => {
  e.preventDefault(); if (!CAT.length) return;
  const cols = ["brand", "name", "category", "price", "url", "tags", "why", "price_note"], q = (v) => `"${String(Array.isArray(v) ? v.join("; ") : v ?? "").replace(/"/g, '""')}"`;
  const csv = [cols.join(","), ...CAT.filter(live).map((it) => cols.map((c) => q(it[c])).join(","))].join("\n");
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob(["\ufeff" + csv], { type: "text/csv" })); a.download = "boot-picks.csv"; a.click();
  track("open_data", {});
});
$("apform").addEventListener("submit", async (e) => {
  e.preventDefault(); const m = $("apmsg"); m.textContent = "Sending…";
  try {
    const r = await (await fetch((window.BOOT_ENGINE || "") + "/api/appeal", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ url: linkFrom($("fxurl").value), what: $("apwhat").value, contact: $("apcontact").value, website: $("apweb").value }) })).json();
    m.textContent = r.error || r.note || "Received."; if (r.saved) { $("apform").reset(); track("appeal_sent", {}); }
  } catch { m.textContent = "Couldn't send right now. Try again in a minute."; }
});
$("pagain").addEventListener("click", () => { show("presult", false); show("jump", true); $("purl").value = ""; drawRecent(); scrollTo({ top: 0, behavior: "smooth" }); $("purl").focus(); });
$("pcopy").addEventListener("click", async () => {
  if (!lastProduct) return;
  const t = `Hi, before I buy ${lastProduct.product.name || "this"}, could you tell me:\n` + lastProduct.questions.map((q, i) => `${i + 1}. ${q.ask}`).join("\n");
  try { await navigator.clipboard.writeText(t); $("pcopy").textContent = "Copied. Paste it in a message to the brand"; track("share_used", { method: "copy_questions" }); } catch { $("pcopy").textContent = "Couldn't copy; select the questions above"; }
  setTimeout(() => { $("pcopy").textContent = "Copy these questions"; }, 2500);
});
$("pshare").addEventListener("click", async () => {
  if (!lastProduct) return;
  const r = lastProduct;
  const text = `${r.product.name || "This product"}: ${r.gold ? `the page ${r.gold.says.charAt(0).toLowerCase() + r.gold.says.slice(1)} (${r.gold.met} of ${r.gold.of} questions answered)` : r.verdict.label}.\n` + r.guidelines.map((g) => `${g.name}: ${ST[g.status]}`).join(" · ") + "\nChecked with Boot by Zeroing: https://zeroingnow.com/boot/#product";
  if (navigator.share) { try { await navigator.share({ title: "Boot product check", text, url: r.url }); track("share_used", { method: "native" }); } catch { /* closed */ } return; }
  track("share_used", { method: "whatsapp" });
  location.href = "https://wa.me/?text=" + encodeURIComponent(text + "\n" + r.url);
});

// ---------- My files: every check and answer, kept on this device ----------
const FILES_KEY = "boot:files";
const files = () => store.get(FILES_KEY) || [];
function fileIt(kind, title, data) {
  const all = files(); all.unshift({ id: Date.now(), kind, title: String(title).slice(0, 120), at: new Date().toISOString(), data });
  store.set(FILES_KEY, all.slice(0, 60)); drawFiles(); drawRecent();
}
function drawFiles() {
  const all = files(); for (const b of ["fexport", "fclear"]) $(b).hidden = !all.length;
  $("files").innerHTML = all.length ? all.map((f) => `<div class="frow"><div><b>${esc(f.title)}</b><br><span>${f.kind === "product" ? "Product check" : f.kind === "ask" ? "Answer · " + esc(f.data.skill || "") : "Check"} · ${new Date(f.at).toLocaleDateString("en-IN")}</span></div><button type="button" data-open="${f.id}">Open</button></div>`).join("")
    : '<p class="fix">Nothing yet. Check a product or ask Boot something, and it lands here.</p>';
}
$("files").addEventListener("click", (e) => {
  const b = e.target.closest("[data-open]"); if (!b) return;
  const f = files().find((x) => String(x.id) === b.dataset.open); if (!f) return;
  if (f.kind === "product") { go("product"); lastProduct = f.data; renderProduct(f.data); show("recent", false); }
  if (f.kind === "ask") { go("check"); bmode("ask"); $("atask").value = f.data.task || ""; showAnswer(f.data); }
});
$("fexport").addEventListener("click", () => {
  const blob = new Blob([JSON.stringify({ exported: new Date().toISOString(), from: "Boot by Zeroing", files: files() }, null, 2)], { type: "application/json" });
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "boot-my-files.json"; a.click();
});
$("fclear").addEventListener("click", () => { if (files().length) { store.set(FILES_KEY, []); drawFiles(); drawRecent(); } });
drawFiles();

// ---------- Ask Boot: the engine picks a skill and answers ----------
function showAnswer(r) {
  $("askill").textContent = "Skill: " + (r.skill || "").replace(/-/g, " ");
  $("atext").textContent = r.answer || "";
  $("aout").classList.remove("hidden");
}
$("aform").addEventListener("submit", async (e) => {
  e.preventDefault();
  const task = $("atask").value.trim(), url = $("aurl").value.trim();
  $("aerr").classList.add("hidden");
  if (task.length < 4) { $("aerr").textContent = "Write your question first."; $("aerr").classList.remove("hidden"); return; }
  if (!ENGINE) { $("aerr").textContent = "The engine is not connected on this copy of Boot."; $("aerr").classList.remove("hidden"); return; }
  $("ago").disabled = true; $("aload").classList.remove("hidden"); $("aout").classList.add("hidden");
  try {
    const r = await api("/api/ask", url ? { task, url } : { task });
    showAnswer(r); fileIt("ask", task, { task, url, skill: r.skill, answer: r.answer });
    track("ask_used", { skill: String(r.skill || "none").slice(0, 40), with_page: !!url });
  } catch (err) { $("aerr").textContent = err.message; $("aerr").classList.remove("hidden"); }
  finally { $("ago").disabled = false; $("aload").classList.add("hidden"); }
});

if (!ENGINE) $("consent").closest("label").classList.add("hidden");   // nothing can be shared until the engine is live
// ---------- brand side: one task at a time ----------
function bmode(m) {
  document.querySelectorAll("#bmode [data-bm]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.bm === m));
  $("bm-ask").classList.toggle("hidden", m !== "ask"); $("form").classList.toggle("hidden", m !== "full"); $("bm-fix").classList.toggle("hidden", m !== "fix");
  if (m !== "full") $("results").classList.add("hidden");
}
document.querySelectorAll("#bmode [data-bm]").forEach((b) => b.addEventListener("click", () => bmode(b.dataset.bm)));
document.querySelectorAll(".cp[data-copy]").forEach((b) => b.addEventListener("click", async () => {
  try { await navigator.clipboard.writeText(b.dataset.copy); b.textContent = "Copied"; } catch { b.textContent = "Select and copy"; }
  setTimeout(() => { b.textContent = "Copy"; }, 2000);
}));
document.querySelectorAll("[data-go]").forEach((a) => a.addEventListener("click", (e) => { e.preventDefault(); go(a.dataset.go); }));
const remLabel = () => (CONSENT() ? "Forget this device" : "Remember this device");
$("remember").textContent = remLabel();
$("remember").addEventListener("click", () => { try { localStorage.setItem("z:consent", CONSENT() ? "no" : "yes"); } catch { /* ignore */ } $("remember").textContent = remLabel(); track("consent", { choice: CONSENT() ? "yes" : "no" }); });
$("nocount").textContent = NOCOUNT() ? "Count my visits again" : "Don't count my visits";
$("nocount").addEventListener("click", () => {
  if (NOCOUNT()) { store.del("boot:nocount"); $("nocount").textContent = "Don't count my visits"; }
  else { store.set("boot:nocount", 1); try { window.posthog?.opt_out_capturing?.(); } catch {} $("nocount").textContent = "Count my visits again"; }
});
// ---------- app shell: tabs and sheets ----------
const TABS = ["find", "check", "product", "more"];
function go(tab, push = true) { if (document.querySelector(".view.on")) document.documentElement.classList.add("moved"); // the fade is for moving between tabs, not for opening Boot
  if (!TABS.includes(tab)) tab = "product";
  for (const t of TABS) $("v-" + t).classList.toggle("on", t === tab);
  document.querySelectorAll(".tabs [data-tab]").forEach((b) => b.setAttribute("aria-selected", b.dataset.tab === tab));
  store.set("boot:tab", tab); bump("tabs", tab);
  // each tab is a step, so the phone's Back button returns to the last one instead of closing Boot
  if (push && tabIn() !== tab) { const h = tab === "find" ? findHash() : "#" + tab; if (history.state?.over) history.replaceState(null, "", h); else history.pushState(null, "", h); }
  if (tab === "product") drawRecent();
  if (tab === "find") drawUsual();
  track("tab_view", { tab });
  scrollTo({ top: 0 });
}
document.querySelectorAll(".tabs [data-tab]").forEach((b) => b.addEventListener("click", () => go(b.dataset.tab)));
// Back also closes whatever is open on top: the filters, a mix, the shorts, the account sheet
const over = () => { if (!history.state?.over) history.pushState({ over: 1 }, ""); }, unover = () => { if (history.state?.over) history.back(); };
if (window.HTMLDialogElement) { const D = window.HTMLDialogElement.prototype, open = D.showModal;
  D.showModal = function () { open.call(this); over(); this.addEventListener("close", unover, { once: true }); }; }
addEventListener("popstate", () => { if (history.state?.over) return; const d = [...document.querySelectorAll("dialog[open]")].pop();
  if (d) { d.close(); return; }
  const t = tabIn() || homeTab(); if (!TABS.includes(t)) return; if (!$("v-" + t).classList.contains("on")) go(t, false); if (t === "find") readFind(); });
// a picture that can't load is asked for once more, then a drawn material takes its place
document.addEventListener("error", (e) => { const i = e.target; if (i.tagName !== "IMG") return; if (i.dataset.sw || !i.closest(".ph,.pt,.cv,.now,.trk,.vs,.nx")) { i.style.visibility = "hidden"; return; }
  const u = i.getAttribute("src"); if (!i.dataset.again && navigator.onLine) { i.dataset.again = u; i.style.visibility = "hidden"; i.onload = () => { i.style.visibility = ""; }; setTimeout(() => { i.src = u; }, 1500); return; }
  i.dataset.sw = "1"; const C = window.BootCore, it = (window.BootCatalog?.() || []).find((x) => window.BootPrices?.picture(x.url) === u || C?.small(x.image || "", 500) === u); i.src = C?.art(it?.category); }, true);
function sheet(id, on) {
  $(id).classList.toggle("on", on); $("scrim").classList.toggle("on", on);
  document.body.style.overflow = on ? "hidden" : "";
  if (on) $(id).querySelector("button")?.focus({ preventScroll: true });
  if (on) over(); else unover();
}
addEventListener("scroll", () => $("topbar").classList.toggle("scrolled", scrollY > 4), { passive: true });
document.querySelector(".mark").addEventListener("click", (e) => { e.preventDefault(); go("product"); });
// Where to open: a link's #tab wins; otherwise the tab this person uses most, once there is a habit; otherwise Check.
function homeTab() {
  const t = prefs().tabs || {}, total = Object.values(t).reduce((a, b) => a + b, 0), [best] = topOf(t);
  return total >= 5 && TABS.includes(best) ? best : "find"; // shop first: a new visitor lands on the shelves
}
const start = { product: "product", saved: "find", lens: "find" }[new URLSearchParams(location.search).get("go")] || tabIn();
addEventListener("hashchange", () => { const t = tabIn(); if (TABS.includes(t) && !$("v-" + t).classList.contains("on")) go(t); });
// Shared from another app (Android share sheet) or opened with ?url=: go straight to the product check.
const shared = new URLSearchParams(location.search);
const sharedLink = [shared.get("url"), shared.get("text"), shared.get("title")].filter(Boolean).join(" ");
{ const go = new URLSearchParams(location.search).get("go"); if (go === "product") document.querySelector('.tabs [data-tab="product"]')?.click(); if (go === "saved" || go === "lens") { document.querySelector('.tabs [data-tab="find"]')?.click(); setTimeout(() => { if (go === "saved") document.getElementById("savedb")?.click(); }, 900); if (go === "lens") addEventListener("load", () => window.BootLens?.open()); } } // the phone app's shortcuts
const appSource = sharedLink ? "share" : (/^android-app:\/\//.test(document.referrer) || (matchMedia("(display-mode: standalone)").matches && /Android/i.test(navigator.userAgent))) ? "apk" : "web";
loadAnalytics();
track("app_open", { source: appSource });
if ((prefs().checks || 0) > 0) show("hint", false);
if (sharedLink) {
  history.replaceState(null, "", location.pathname + "#product");
  go("product", false);
  checkSource = "share";
  checkProduct(sharedLink);
} else if (shared.get("q")) { // a search someone shared, or Boot used as a search engine in the browser
  $("q").value = shared.get("q").slice(0, 120); go("find", false); { const rest = new URLSearchParams(location.search); rest.delete("q"); history.replaceState(null, "", location.pathname + (String(rest) ? "?" + rest : "") + findHash()); } showPicks(); track("search_opened", {}); setTimeout(() => $("count").scrollIntoView({ block: "center" }), 400);
} else {
  const t = TABS.includes(start) ? start : homeTab(); go(t, false); if (t === "find") readFind();
}

// Keep Boot on the phone, straight from the browser: a small card on You, or at once when someone arrives with ?keep
{ let ask = null; const here = matchMedia("(display-mode: standalone)").matches || navigator.standalone || window.ZNative, ios = /iP(hone|ad|od)/.test(navigator.userAgent);
  const card = document.createElement("div"); card.className = "card keepb"; card.innerHTML = `<p><b>Keep Boot on your phone</b></p><p>${ios ? "In Safari, tap Share, then Add to Home Screen." : "It opens like an app, and you can share a product link to it from any other app."}</p>${ios ? "" : '<button class="btn" type="button">Add Boot</button>'}`;
  card.querySelector("button")?.addEventListener("click", () => { if (ask) { ask.prompt(); ask = null; } else card.querySelectorAll("p")[1].textContent = "Open your browser's menu, then choose Install or Add to Home screen."; });
  addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); ask = e; }); addEventListener("appinstalled", () => { track("installed", {}); card.remove(); });
  if (!here) { if (shared.has("keep")) $("v-find").prepend(card); else $("v-more").append(card); } }

if ("serviceWorker" in navigator && !window.ZNative) navigator.serviceWorker.register("sw.js").catch(() => {});
