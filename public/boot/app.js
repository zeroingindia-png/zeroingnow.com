const ENGINE = (window.BOOT_ENGINE || "").replace(/\/$/, "");
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const store = {
  get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
  del(k) { try { localStorage.removeItem(k); } catch {} },
};

async function api(path, body) {
  const r = await fetch(ENGINE + path, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
  const d = await r.json().catch(() => ({ error: "The engine did not answer. Try again in a minute." }));
  if (d.error) throw new Error(d.error);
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
  } catch (err) {
    $("err").textContent = err.message; $("err").classList.remove("hidden");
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
function score(it) {
  let s = 0;
  if (F.cat && it.category === F.cat) s += 3;
  if (F.for && it.tags.includes(F.for)) s += 2;
  for (const t of F.tags) if (it.tags.includes(t)) s += 2;
  if (it.price != null) s += 0.5;           // a clear price helps a shopper decide
  return s;
}
function card(it, best) {
  const price = it.price != null ? `<div class="pr">${it.price_max ? "From " : ""}${rupees(it.price)}${it.mrp && it.mrp > it.price ? ` <s>${rupees(it.mrp)}</s>` : ""}<small>${esc(it.price_note)}</small></div>` : (it.price_note ? `<div class="pr"><small>${esc(it.price_note)}</small></div>` : "");
  return `<div class="item${best ? " best" : ""}"><a class="hit" href="${esc(it.url)}" target="_blank" rel="noopener" aria-label="${esc(it.brand + ": " + it.name)}, opens the brand's shop"></a>
    <div class="row1"><span class="b">${esc(it.brand)}</span><span class="lab${it.zeroing ? " z" : ""}">${it.zeroing ? "Zeroing brand" : "Worth knowing · not a partner"}</span></div>
    <div class="n">${esc(it.name)}</div><div class="w">${esc(it.why)}</div>${price}<span class="go">Visit the shop ↗</span><button type="button" class="ck" data-check="${esc(it.url)}">Check it</button>${it.seen ? `<div class="note" style="margin-top:6px">Price as shown on ${esc(it.seen)}</div>` : ""}</div>`;
}
// Many items, a little at a time; brands interleaved so a shopper sees range, not one shop.
let SHOWN = 24;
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
  const hay = norm([it.brand, it.name, it.category, it.why, it.price_note, ...(it.tags || [])].join(" "));
  return norm(q).split(/\s+/).filter(Boolean).every((w) => hay.includes(w));
}
function showPicks() {
  const budget = Number($("budget").value) || 0, sort = $("sort").value, q = $("q").value.trim(), brand = $("brand").value;
  const pool = CAT.filter((it) => matches(it, q) && (!brand || it.brand === brand));
  let list = pool.filter((it) => (!F.cat || it.category === F.cat) && (!F.for || it.tags.includes(F.for)) &&
    [...F.tags].every((t) => it.tags.includes(t)) && (!budget || (it.price != null && it.price < budget)));
  const by = { best: (a, b) => score(b) - score(a) || (a.price ?? 1e9) - (b.price ?? 1e9),
    low: (a, b) => (a.price ?? 1e9) - (b.price ?? 1e9), high: (a, b) => (b.price ?? -1) - (a.price ?? -1),
    brand: (a, b) => a.brand.localeCompare(b.brand) || a.name.localeCompare(b.name) }[sort];
  let relaxed = "";
  if (!list.length) {   // never a dead end: drop the strictest filter first and say so
    const base = (useTags, useFor, useBudget) => pool.filter((it) => (!F.cat || it.category === F.cat) && (!useFor || !F.for || it.tags.includes(F.for)) &&
      (!useTags || [...F.tags].every((t) => it.tags.includes(t))) && (!useBudget || !budget || (it.price != null && it.price < budget)));
    const steps = [[true, true, false, "budget"], [false, true, false, "budget and values"], [false, false, false, "budget, values and who it's for"]];
    for (const [t, f, bu, label] of steps) { const l = base(t, f, bu); if (l.length) { list = l; relaxed = label; break; } }
    if (!list.length && F.cat && !q) { list = pool.slice(); relaxed = "everything, since we have nothing in " + F.cat.toLowerCase() + " yet"; }
  }
  list.sort(by);
  const z = list.filter((i) => i.zeroing);
  let o = list.filter((i) => !i.zeroing);
  if (sort === "best") o = interleave(o);
  // one best pick per brand, so a shopper sees range, not five versions of one thing
  const seen = new Set(), best = [];
  for (const it of z) if (!seen.has(it.brand) && best.length < 3) { seen.add(it.brand); best.push(it); }
  const rest = z.filter((i) => !best.includes(i));
  let h = "";
  if (relaxed) h += `<p class="note" style="margin-top:16px">Nothing matched every filter, so these are the closest picks. We relaxed: ${esc(relaxed)}.</p>`;
  if (best.length) h += `<div class="grp"><h3 class="gt">${relaxed ? "Closest picks" : "Best picks"}</h3>${best.map((i) => card(i, true)).join("")}</div>`;
  if (rest.length) h += `<div class="grp"><h3 class="gt">More from Zeroing brands (${rest.length})</h3>${rest.map((i) => card(i)).join("")}</div>`;
  if (o.length) h += `<div class="grp"><h3 class="gt">Also worth knowing (${o.length})</h3>${o.slice(0, SHOWN).map((i) => card(i)).join("")}${o.length > SHOWN ? `<button class="btn line more-btn" type="button" id="more">Show ${Math.min(24, o.length - SHOWN)} more of ${o.length - SHOWN}</button>` : ""}<p class="note"><a href="https://zeroingnow.com/brands-we-admire" target="_blank" rel="noopener">Why we admire these brands, with sources ↗</a></p></div>`;
  $("picks").innerHTML = h || `<p class="empty">Nothing matches${q ? ` "${esc(q)}"` : " all of that"} yet. Try another word, remove a filter, or raise the budget.</p>`;
  const brands = new Set(CAT.map((i) => i.brand)).size;
  $("count").innerHTML = list.length ? `<b>${CAT.length}</b> products from <b>${brands}</b> brands → <b>${list.length}</b> match${list.length === 1 ? "" : "es"}` : "";
  const nf = F.tags.size + (budget ? 1 : 0) + (sort !== "best" ? 1 : 0) + (brand ? 1 : 0);
  $("fn").textContent = nf; $("fn").classList.toggle("hidden", !nf);
  $("showN").textContent = list.length ? `Show ${list.length} pick${list.length === 1 ? "" : "s"}` : "Nothing matches yet";
}
document.querySelectorAll(".seg").forEach((g) => g.addEventListener("click", (e) => {
  const b = e.target.closest("button"); if (!b) return;
  const k = g.dataset.k;
  if (g.classList.contains("multi")) {
    const on = b.getAttribute("aria-pressed") !== "true"; b.setAttribute("aria-pressed", on);
    on ? F.tags.add(b.dataset.v) : F.tags.delete(b.dataset.v);
  } else {
    g.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === b)); F[k] = b.dataset.v;
  }
  showPicks();
}));
const fresh = () => { SHOWN = 24; showPicks(); };
$("budget").addEventListener("change", fresh); $("sort").addEventListener("change", fresh); $("brand").addEventListener("change", fresh);
let qt; $("q").addEventListener("input", () => { clearTimeout(qt); qt = setTimeout(fresh, 180); });
$("picks").addEventListener("click", (e) => {
  if (e.target.id === "more") { SHOWN += 24; showPicks(); return; }
  const c = e.target.closest("[data-check]");
  if (c) { e.preventDefault(); go("product"); checkProduct(c.dataset.check); }
});
fetch("catalog.json").then((r) => r.json()).then((d) => {
  CAT = d.items;
  const names = [...new Set(CAT.map((i) => i.brand))].sort((a, b) => a.localeCompare(b));
  $("brand").insertAdjacentHTML("beforeend", names.map((n) => `<option>${esc(n)}</option>`).join(""));
  showPicks();
}).catch(() => { $("picks").innerHTML = `<p class="empty">Could not load the list. Check your connection.</p>`; });


// ---------- check a product against the Zeroing standard ----------
const ST = { meets: "Meets", partly: "Partly", fails: "Falls short", missing: "Not shown", cant_tell: "Can't tell" };
let lastProduct = null;
const show = (id, on) => $(id).classList.toggle("hidden", !on);
function linkFrom(raw) {
  const m = String(raw || "").match(/https?:\/\/\S+/i);
  return m ? m[0].replace(/[),.]+$/, "") : String(raw || "").trim();
}
async function checkProduct(raw) {
  show("perr", false);
  const url = linkFrom(raw);
  if (!/^https?:\/\/[^\s/]+\.[^\s]+/i.test(url)) { $("perr").textContent = "That doesn't look like a link. Copy the product page's address and paste it here."; show("perr", true); $("purl").focus(); return; }
  $("purl").value = url;
  if (!ENGINE) { $("perr").textContent = "The checking engine is not connected on this copy of Boot."; show("perr", true); return; }
  show("presult", false); show("pload", true); $("pgo").disabled = true;
  const stages = ["Reading the page…", "Looking for where it's made and by whom…", "Checking claims, the label and the price…", "An AI model is reading it too…"];
  let i = 0; $("ploadt").textContent = stages[0];
  const tick = setInterval(() => { i = Math.min(i + 1, stages.length - 1); $("ploadt").textContent = stages[i]; }, 1400);
  try {
    const r = await api("/api/product", { url });
    lastProduct = r;
    renderProduct(r);
    fileIt("product", (r.product.name || r.url) + " · " + r.verdict.label, r);
  } catch (e) {
    $("perr").textContent = e.message; show("perr", true);
  } finally { clearInterval(tick); show("pload", false); $("pgo").disabled = false; }
}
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
function renderProduct(r) {
  const p = r.product;
  const what = [p.name || r.url, p.brand, p.price ? "₹" + p.price.toLocaleString("en-IN") : ""].filter(Boolean).map(esc).join(" · ");
  const counts = r.guidelines.reduce((o, g) => ((o[g.status] = (o[g.status] || 0) + 1), o), {});
  $("pverdict").className = "verdict " + r.verdict.key;
  $("pverdict").innerHTML = `<p class="what">${what}</p><b>${esc(r.verdict.label)}</b><p class="fix">${esc(r.verdict.line)}</p>
    <div class="meter" role="list" aria-label="The seven checks">${r.guidelines.map((g) => `<button type="button" role="listitem" class="${g.status}" data-gl="${g.key}" aria-label="${esc(g.name)}: ${ST[g.status]}" title="${esc(g.name)}: ${ST[g.status]}"></button>`).join("")}</div>
    <p class="legend">${["meets", "partly", "fails"].filter((k) => counts[k]).map((k) => `<span class="${k}">${counts[k]} ${ST[k].toLowerCase()}</span>`).join("")}${(counts.missing || 0) + (counts.cant_tell || 0) ? `<span>${(counts.missing || 0) + (counts.cant_tell || 0)} not on the page</span>` : ""}</p>`;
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
  $("plabel").innerHTML = lab.items.map((i) => `<div class="chk">${i.found ? ok : no}<b>${esc(i.name)}<span class="sr"> ${i.found ? "shown" : "not shown on the page"}</span></b>${i.found ? `<p>${esc(i.quote)}</p>` : "<p>Not shown on the page.</p>"}</div>`).join("");
  $("plic").innerHTML = "<h3>Licence and registration numbers</h3>" + (lab.licences.length ? lab.licences.map((l) => `<div class="chk">${ok}<b>${esc(l.name)}: ${esc(l.value)}</b><p><a href="${esc(l.check_at)}" target="_blank" rel="noopener">Check it on the official site</a></p></div>`).join("") : '<p class="fix">No licence or registration number found on the page. Food needs an FSSAI number; cosmetics a manufacturing licence; Ayurvedic products an AYUSH licence.</p>');
  const yn = (b) => (b ? "Yes" : "Not shown");
  $("pprice").innerHTML = [["Price", pr.price ? "₹" + pr.price.toLocaleString("en-IN") : "Not shown"], ["MRP", pr.mrp ? "₹" + pr.mrp.toLocaleString("en-IN") : "Not shown"], ["Discount", pr.discount_pct ? pr.discount_pct + "%" : "None shown"],
    ["Inclusive of all taxes", yn(pr.taxes_included)], ["30-day lowest price", yn(pr.prior_price_shown)], ["Cash on delivery", yn(pr.cod)], ["Returns", pr.returns || "Not shown"], ["Delivery", pr.shipping_note || "Not shown"]]
    .map(([k, v]) => `<dt>${k}</dt><dd>${esc(v)}</dd>`).join("");
  const ai = r.ai;
  $("pai").innerHTML = !ai ? '<p class="fix">The AI reading is off on this copy of Boot.</p>' : ai.error ? `<p class="fix">${esc(ai.error)}</p>` :
    (ai.summary ? `<p class="ai-sum">${esc(ai.summary)}</p>` : "") + ai.facts.map((x) => `<div class="chk">${ok}<b>${esc(x.label)}: ${esc(x.value)}</b><p>“${esc(x.quote)}”</p></div>`).join("") + (ai.dropped ? `<p class="note">${ai.dropped} line${ai.dropped > 1 ? "s" : ""} dropped: not found word for word on the page.</p>` : "");
  pview("std");
  $("pask").innerHTML = r.questions.map((q) => `<li>${esc(q.ask)}</li>`).join("") || "<li>Nothing left to ask from this page.</li>";
  $("pcopy").closest(".btns").classList.toggle("hidden", !r.questions.length);
  $("plimits").innerHTML = r.limits.map((l) => `<li>${esc(l)}</li>`).join("");
  show("presult", true);
  $("pverdict").scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
  $("pverdict").focus({ preventScroll: true });
}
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
  $("ppaste").addEventListener("click", async () => { try { const t = await navigator.clipboard.readText(); if (t) { $("purl").value = linkFrom(t); checkProduct(t); } } catch { $("purl").focus(); } });
}
$("pagain").addEventListener("click", () => { show("presult", false); $("purl").value = ""; scrollTo({ top: 0, behavior: "smooth" }); $("purl").focus(); });
$("pcopy").addEventListener("click", async () => {
  if (!lastProduct) return;
  const t = `Hi, before I buy ${lastProduct.product.name || "this"}, could you tell me:\n` + lastProduct.questions.map((q, i) => `${i + 1}. ${q.ask}`).join("\n");
  try { await navigator.clipboard.writeText(t); $("pcopy").textContent = "Copied. Paste it in a message to the brand"; } catch { $("pcopy").textContent = "Couldn't copy; select the questions above"; }
  setTimeout(() => { $("pcopy").textContent = "Copy these questions"; }, 2500);
});
$("pshare").addEventListener("click", async () => {
  if (!lastProduct) return;
  const r = lastProduct;
  const text = `${r.product.name || "This product"}: ${r.verdict.label}.\n` + r.guidelines.map((g) => `${g.name}: ${ST[g.status]}`).join(" · ") + "\nChecked with Boot by Zeroing: https://zeroingnow.com/boot/#product";
  if (navigator.share) { try { await navigator.share({ title: "Boot product check", text, url: r.url }); } catch { /* closed */ } return; }
  location.href = "https://wa.me/?text=" + encodeURIComponent(text + "\n" + r.url);
});

// ---------- My files: every check and answer, kept on this device ----------
const FILES_KEY = "boot:files";
const files = () => store.get(FILES_KEY) || [];
function fileIt(kind, title, data) {
  const all = files(); all.unshift({ id: Date.now(), kind, title: String(title).slice(0, 120), at: new Date().toISOString(), data });
  store.set(FILES_KEY, all.slice(0, 60)); drawFiles();
}
function drawFiles() {
  const all = files();
  $("files").innerHTML = all.length ? all.map((f) => `<div class="frow"><div><b>${esc(f.title)}</b><br><span>${f.kind === "product" ? "Product check" : f.kind === "ask" ? "Answer · " + esc(f.data.skill || "") : "Check"} · ${new Date(f.at).toLocaleDateString("en-IN")}</span></div><button type="button" data-open="${f.id}">Open</button></div>`).join("")
    : '<p class="fix">Nothing yet. Check a product or ask Boot something, and it lands here.</p>';
}
$("files").addEventListener("click", (e) => {
  const b = e.target.closest("[data-open]"); if (!b) return;
  const f = files().find((x) => String(x.id) === b.dataset.open); if (!f) return;
  if (f.kind === "product") { go("product"); lastProduct = f.data; renderProduct(f.data); }
  if (f.kind === "ask") { go("check"); $("atask").value = f.data.task || ""; showAnswer(f.data); }
});
$("fexport").addEventListener("click", () => {
  const blob = new Blob([JSON.stringify({ exported: new Date().toISOString(), from: "Boot by Zeroing", files: files() }, null, 2)], { type: "application/json" });
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "boot-my-files.json"; a.click();
});
$("fclear").addEventListener("click", () => { if (files().length) { store.set(FILES_KEY, []); drawFiles(); } });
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
  } catch (err) { $("aerr").textContent = err.message; $("aerr").classList.remove("hidden"); }
  finally { $("ago").disabled = false; $("aload").classList.add("hidden"); }
});

if (!ENGINE) $("consent").closest("label").classList.add("hidden");   // nothing can be shared until the engine is live
// ---------- app shell: tabs, sheets, first-open choice (Apple patterns) ----------
const TABS = ["find", "check", "product", "more"];
function go(tab, push = true) {
  if (!TABS.includes(tab)) tab = "find";
  for (const t of TABS) $("v-" + t).classList.toggle("on", t === tab);
  document.querySelectorAll(".tabs [data-tab]").forEach((b) => b.setAttribute("aria-selected", b.dataset.tab === tab));
  $("who").textContent = tab === "check" ? "I'm shopping" : "I run a brand";
  store.set("boot:tab", tab);
  if (push) history.replaceState(null, "", "#" + tab);
  scrollTo({ top: 0 });
}
document.querySelectorAll(".tabs [data-tab]").forEach((b) => b.addEventListener("click", () => go(b.dataset.tab)));
$("who").addEventListener("click", () => go(document.querySelector("#v-check.on") ? "find" : "check"));
function sheet(id, on) {
  $(id).classList.toggle("on", on); $("scrim").classList.toggle("on", on);
  document.body.style.overflow = on ? "hidden" : "";
  if (on && id !== "sheet-hello") $(id).querySelector("button")?.focus({ preventScroll: true });
}
$("openFilters").addEventListener("click", () => sheet("sheet-filters", true));
document.querySelectorAll("[data-close]").forEach((b) => b.addEventListener("click", () => sheet("sheet-filters", false)));
$("scrim").addEventListener("click", () => { sheet("sheet-filters", false); if ($("sheet-hello").classList.contains("on")) { sheet("sheet-hello", false); store.set("boot:hello", 1); } });
addEventListener("keydown", (e) => { if (e.key === "Escape") { sheet("sheet-filters", false); } });
$("clearFilters").addEventListener("click", () => {
  F.tags.clear(); document.querySelectorAll('[data-k="tags"] button').forEach((b) => b.setAttribute("aria-pressed", "false"));
  $("budget").value = ""; $("sort").value = "best"; $("brand").value = ""; SHOWN = 24; showPicks();
});
document.querySelectorAll("[data-pick]").forEach((b) => b.addEventListener("click", () => { store.set("boot:hello", 1); sheet("sheet-hello", false); go(b.dataset.pick); }));
addEventListener("scroll", () => $("topbar").classList.toggle("scrolled", scrollY > 4), { passive: true });
document.querySelector(".mark").addEventListener("click", (e) => { e.preventDefault(); go("find"); });
const start = (location.hash || "").slice(1);
// Shared from another app (Android share sheet) or opened with ?url=: go straight to the product check.
const shared = new URLSearchParams(location.search);
const sharedLink = [shared.get("url"), shared.get("text"), shared.get("title")].filter(Boolean).join(" ");
if (sharedLink) {
  store.set("boot:hello", 1);
  history.replaceState(null, "", location.pathname + "#product");
  go("product", false);
  checkProduct(sharedLink);
} else {
  go(TABS.includes(start) ? start : (store.get("boot:tab") || "find"), false);
  if (!store.get("boot:hello") && !TABS.includes(start)) setTimeout(() => sheet("sheet-hello", true), 350);
}

if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
