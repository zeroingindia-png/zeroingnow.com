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
  const price = it.price != null ? `<div class="pr">${it.price_max ? "From " : ""}${rupees(it.price)}<small>${esc(it.price_note)}</small></div>` : (it.price_note ? `<div class="pr"><small>${esc(it.price_note)}</small></div>` : "");
  return `<a class="item${best ? " best" : ""}" href="${esc(it.url)}" target="_blank" rel="noopener">
    <div class="row1"><span class="b">${esc(it.brand)}</span><span class="lab${it.zeroing ? " z" : ""}">${it.zeroing ? "Zeroing brand" : "Worth knowing · not a partner"}</span></div>
    <div class="n">${esc(it.name)}</div><div class="w">${esc(it.why)}</div>${price}<span class="go">Visit the shop ↗</span></a>`;
}
function showPicks() {
  const budget = Number($("budget").value) || 0, sort = $("sort").value;
  let list = CAT.filter((it) => (!F.cat || it.category === F.cat) && (!F.for || it.tags.includes(F.for)) &&
    [...F.tags].every((t) => it.tags.includes(t)) && (!budget || (it.price != null && it.price < budget)));
  const by = { best: (a, b) => score(b) - score(a) || (a.price ?? 1e9) - (b.price ?? 1e9),
    low: (a, b) => (a.price ?? 1e9) - (b.price ?? 1e9), high: (a, b) => (b.price ?? -1) - (a.price ?? -1),
    brand: (a, b) => a.brand.localeCompare(b.brand) || a.name.localeCompare(b.name) }[sort];
  let relaxed = "";
  if (!list.length) {   // never a dead end: drop the strictest filter first and say so
    const tries = [["budget", () => true], ["values", null], ["who it's for", null]];
    const base = (useTags, useFor, useBudget) => CAT.filter((it) => (!F.cat || it.category === F.cat) && (!useFor || !F.for || it.tags.includes(F.for)) &&
      (!useTags || [...F.tags].every((t) => it.tags.includes(t))) && (!useBudget || !budget || (it.price != null && it.price < budget)));
    const steps = [[true, true, false, "budget"], [false, true, false, "budget and values"], [false, false, false, "budget, values and who it's for"]];
    for (const [t, f, bu, label] of steps) { const l = base(t, f, bu); if (l.length) { list = l; relaxed = label; break; } }
    if (!list.length && F.cat) { list = CAT.slice(); relaxed = "everything, since we have nothing in " + F.cat.toLowerCase() + " yet"; }
  }
  list.sort(by);
  const z = list.filter((i) => i.zeroing), o = list.filter((i) => !i.zeroing);
  // one best pick per brand, so a shopper sees range, not five versions of one thing
  const seen = new Set(), best = [];
  for (const it of z) if (!seen.has(it.brand) && best.length < 3) { seen.add(it.brand); best.push(it); }
  const rest = z.filter((i) => !best.includes(i));
  let h = "";
  if (relaxed) h += `<p class="note" style="margin-top:16px">Nothing matched every filter, so these are the closest picks. We relaxed: ${esc(relaxed)}.</p>`;
  if (best.length) h += `<div class="grp"><h3 class="gt">${relaxed ? "Closest picks" : "Best picks"}</h3>${best.map((i) => card(i, true)).join("")}</div>`;
  if (rest.length) h += `<div class="grp"><h3 class="gt">More from Zeroing brands (${rest.length})</h3>${rest.map((i) => card(i)).join("")}</div>`;
  if (o.length) h += `<div class="grp"><h3 class="gt">Also worth knowing (${o.length})</h3>${o.map((i) => card(i)).join("")}<p class="note"><a href="https://zeroingnow.com/brands-we-admire" target="_blank" rel="noopener">Why we admire these brands, with sources ↗</a></p></div>`;
  $("picks").innerHTML = h || `<p class="empty">Nothing matches all of that yet. Remove a filter, or raise the budget.</p>`;
  $("count").innerHTML = list.length ? `<b>${CAT.length}</b> options → <b>${best.length}</b> best pick${best.length === 1 ? "" : "s"}` : "";
  const nf = F.tags.size + (budget ? 1 : 0) + (sort !== "best" ? 1 : 0);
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
$("budget").addEventListener("change", showPicks); $("sort").addEventListener("change", showPicks);
fetch("catalog.json").then((r) => r.json()).then((d) => { CAT = d.items; showPicks(); }).catch(() => { $("picks").innerHTML = `<p class="empty">Could not load the list. Check your connection.</p>`; });


if (!ENGINE) $("consent").closest("label").classList.add("hidden");   // nothing can be shared until the engine is live
// ---------- app shell: tabs, sheets, first-open choice (Apple patterns) ----------
const TABS = ["find", "check", "more"];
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
  $("budget").value = ""; $("sort").value = "best"; showPicks();
});
document.querySelectorAll("[data-pick]").forEach((b) => b.addEventListener("click", () => { store.set("boot:hello", 1); sheet("sheet-hello", false); go(b.dataset.pick); }));
addEventListener("scroll", () => $("topbar").classList.toggle("scrolled", scrollY > 4), { passive: true });
document.querySelector(".mark").addEventListener("click", (e) => { e.preventDefault(); go("find"); });
const start = (location.hash || "").slice(1);
go(TABS.includes(start) ? start : (store.get("boot:tab") || "find"), false);
if (!store.get("boot:hello") && !TABS.includes(start)) setTimeout(() => sheet("sheet-hello", true), 350);

if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
