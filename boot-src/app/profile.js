// The shopper's own page: who they are, what they are shopping for, and what they kept. All of it stays on this phone.
(() => {
  const P = window.BootPrices, C = window.BootCore, box = document.getElementById("me"); if (!P || !C || !box) return;
  const { esc, inr } = P, get = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, set = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } };
  const track = (e, p) => { try { window.posthog?.capture(e, p); } catch { /* fine */ } }, day = Math.floor((Date.now() + 5.5 * 3600e3) / 864e5);
  const FOR = ["Me", "Mum", "Dad", "Partner", "Friend", "Child", "Home", "Office"], CARE = { Handmade: /hand|loom|block|woven|embroider|craft|artisan/i, Natural: /natural|organic|plant|herbal|cotton|jute|bamboo|coconut|clay|neem|flower/i, "From my state": null };
  const STATES = ["Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh", "Delhi", "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jammu and Kashmir", "Jharkhand", "Karnataka", "Kerala", "Ladakh", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Puducherry", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal"];
  let me = get("boot:me", { name: "", state: "" }), plans = get("boot:plans", []), form = null, edit = false, place = {}; const opened = new Set();
  const items = () => (window.BootCatalog?.() || []).filter((i) => !i.gone && !P.get(i.url)?.gone), price = (i) => P.get(i.url)?.price ?? i.price;
  // Best fits for one plan. Says when it had to go over the budget.
  function fits(p) {
    const T = get("boot:taste", { tags: {}, brands: {} }), all = items(), home = p.who === "Home", say = (i) => [i.name, i.why, i.brand, i.category].join(" ");
    const base = all.map((i) => { let s = p.what ? C.matchScore(i, p.what) : home ? (i.category === "Home" ? 1 : 0) : (i.tags || []).includes("gift") ? 1 : 0; if (!(s > 0)) return null;
      for (const c of p.care || []) { if (CARE[c]?.test(say(i))) s += 1.5; if (c === "From my state" && me.state && (place[i.brand] || "").includes(me.state)) s += 2; }
      if (P.follows.has(i.brand)) s += .8; s += Math.min(.8, (T.brands?.[i.brand] || 0) * .2); return [s + C.mix(i.url, day) / 4294967296 * .5, i]; }).filter(Boolean).sort((a, b) => b[0] - a[0]).map((x) => x[1]);
    const inside = p.max ? base.filter((i) => price(i) != null && price(i) <= p.max) : base, over = p.max && !inside.length && base.length, list = over ? base.filter((i) => price(i) != null).sort((a, b) => price(a) - price(b)) : inside;
    const seen = new Set(), first = list.filter((i) => !seen.has(i.brand) && seen.add(i.brand)); return { list: [...first, ...list.filter((i) => !first.includes(i))].slice(0, 6), total: list.length, over };
  }
  const tile = (i) => `<a class="pt" href="guides/${esc(i.gid)}.html">${P.picture(i.url) ? `<img src="${esc(P.picture(i.url))}" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer">` : '<span class="noimg"></span>'}<b data-noi18n>${esc(i.name)}</b><span data-noi18n>${esc(i.brand)}${price(i) != null ? " · " + inr(price(i)) : ""}</span></a>`;
  const left = (d) => { if (!d) return ""; const n = Math.round((Date.parse(d) - (day * 864e5)) / 864e5); return n < 0 ? "Date passed" : n === 0 ? "Today" : n === 1 ? "Tomorrow" : `${n} days left`; };
  const title = (p) => p.what || (p.who === "Home" ? "Something for home" : p.who === "Me" ? "Something for me" : "A gift");
  const line = (p) => [p.who && p.who !== "Me" ? `for ${p.who}` : "", p.max ? `up to ${inr(p.max)}` : "", ...(p.care || []).map((c) => c.toLowerCase())].filter(Boolean).join(" · ");
  function plan(p) {
    const f = fits(p), l = left(p.by);
    return `<article class="plan${p.done ? " done" : ""}" data-plan="${p.id}"><div class="ph1"><div><h3 data-noi18n>${esc(title(p))}</h3><p>${esc(line(p))}</p></div>${l && !p.done ? `<span class="due">${l}</span>` : ""}</div>
${p.done ? "" : f.list.length ? `${f.over ? `<p class="note">Nothing under ${inr(p.max)} yet. These come closest.</p>` : ""}<div class="pr8">${f.list.map(tile).join("")}</div>` : '<p class="note">Nothing fits yet. Boot will keep looking as new things are added.</p>'}
<div class="pact">${p.done ? "" : `<button type="button" data-pa="all">See all</button><button type="button" data-pa="ask">Ask on WhatsApp</button><button type="button" data-pa="edit">Change</button>`}<button type="button" data-pa="done">${p.done ? "Bring back" : "Found it"}</button>${p.done ? '<button type="button" data-pa="del">Remove</button>' : ""}</div></article>`;
  }
  const chips = (name, list, on, multi) => `<div class="s7" role="group" aria-label="${name}">${list.map((x) => `<button type="button" data-chip="${name}" data-v="${x}" aria-pressed="${multi ? on.includes(x) : on === x}">${x}</button>`).join("")}</div>`;
  const editor = () => `<form class="pform" id="planf" novalidate><h2>What are you shopping for?</h2>
<label for="pw">In your own words</label><input id="pw" maxlength="60" autocomplete="off" placeholder="cotton saree, coffee, a housewarming gift" value="${esc(form.what || "")}">
<p class="fl">Who is it for?</p>${chips("who", FOR, form.who)}
<div class="two"><div><label for="pm">Most you'd spend (₹)</label><input id="pm" type="number" inputmode="numeric" min="0" step="50" placeholder="1500" value="${form.max || ""}"></div><div><label for="pb">Needed by</label><input id="pb" type="date" value="${esc(form.by || "")}"></div></div>
<p class="fl">What matters?</p>${chips("care", Object.keys(CARE), form.care, true)}
${form.care.includes("From my state") && !me.state ? stateBox("ps") : ""}
<div class="btns two"><button class="btn" type="submit">Find picks for me</button><button class="btn line" type="button" data-cancel>Not now</button></div></form>`;
  const stateBox = (id) => `<label for="${id}">Your state</label><select id="${id}"><option value="">Choose</option>${STATES.map((s) => `<option${s === me.state ? " selected" : ""}>${s}</option>`).join("")}</select>`;
  function draw(keepFocus) {
    const live = plans.filter((p) => !p.done), old = plans.filter((p) => p.done), saved = P.saves.all(), fol = P.follows.all(), by = new Map(items().map((i) => [P.keyOf(i.url), i])), T = get("boot:taste", { tags: {}, cats: {}, n: 0 });
    const cats = Object.entries(T.cats || {}).sort((a, b) => b[1] - a[1]).slice(0, 2).map((x) => x[0]);
    box.innerHTML = `<div class="mehead"><span class="ava" aria-hidden="true" data-noi18n>${esc((me.name || "").trim()[0]?.toUpperCase() || "✳")}</span><div><h1 id="t-more">${me.name ? `Namaste, <span data-noi18n>${esc(me.name)}</span>` : "Your page"}</h1><p>${[me.state, cats.length ? `likes ${cats.join(" and ").toLowerCase()}` : ""].filter(Boolean).map(esc).join(" · ") || "Your plans, saved things and makers, in one place."}</p></div><button type="button" class="medit" data-edit aria-expanded="${edit}">${me.name || me.state ? "Edit" : "Add your name"}</button></div>
${edit ? `<form class="pform" id="mef" novalidate><label for="mn">What should Boot call you?</label><input id="mn" maxlength="30" autocomplete="given-name" value="${esc(me.name)}">${stateBox("ms")}<button class="btn" type="submit">Save</button></form>` : ""}
${form ? editor() : `<section class="mesec"><div class="mh"><h2>My shopping plans</h2>${live.length ? '<button type="button" data-new>Add a plan</button>' : ""}</div>${live.length ? live.map(plan).join("") : `<div class="first"><p>Tell Boot what you need, for whom and by when. It keeps picks ready for you.</p><button type="button" class="btn" data-new>What are you shopping for?</button></div>`}${old.length ? `<details class="sg"><summary>Found (${old.length})</summary>${old.map(plan).join("")}</details>` : ""}</section>`}
<section class="mesec"><div class="mh"><h2>Saved</h2>${saved.length ? `<button type="button" data-savedall>See all ${saved.length}</button>` : ""}</div>${saved.length ? `<div class="pr8">${saved.slice(0, 10).map((s) => by.get(s.k)).filter(Boolean).map(tile).join("") || '<p class="note">Loading your saved things…</p>'}</div>` : '<p class="note">Tap the bookmark on anything you like. It lands here, and Boot watches its price.</p>'}</section>
<section class="mesec" id="mylists"></section>
<section class="mesec"><h2>Makers I follow</h2>${fol.length ? `<div class="s7">${fol.map((b) => `<a href="brands/${esc(C.slug(b))}.html" data-noi18n>${esc(b)}</a>`).join("")}</div>` : '<p class="note">Follow a maker to see their price drops first. <a href="brands/">Meet the makers</a></p>'}</section>
<p class="note">Your plans, name and saved things stay on this phone. ${plans.length || me.name || me.state ? '<button type="button" class="lnk" data-wipe>Clear my page</button>' : ""}</p>`;
    dispatchEvent(new Event("boot:me")); if (keepFocus) document.getElementById(keepFocus)?.focus();
  }
  const store = () => { set("boot:plans", plans); draw(); };
  const read = () => { if (!form) return; form.what = document.getElementById("pw").value.trim(); form.max = Math.max(0, +document.getElementById("pm").value || 0); form.by = document.getElementById("pb").value; const s = document.getElementById("ps"); if (s?.value) { me.state = s.value; set("boot:me", me); } };
  const start = (p) => { form = p ? { ...p, care: [...(p.care || [])] } : { what: "", who: "Me", max: 0, by: "", care: [] }; draw("pw"); document.getElementById("planf").scrollIntoView({ block: "center" }); };
  let wipe = false;
  box.addEventListener("click", (e) => {
    const t = e.target.closest("button"); if (!t) return;
    if (t.dataset.chip) { read(); if (t.dataset.chip === "who") form.who = t.dataset.v; else form.care = form.care.includes(t.dataset.v) ? form.care.filter((x) => x !== t.dataset.v) : [...form.care, t.dataset.v]; const v = t.dataset.v, c = t.dataset.chip; draw(); box.querySelector(`[data-chip="${c}"][data-v="${v}"]`)?.focus(); return; }
    if ("new" in t.dataset) return start(); if ("cancel" in t.dataset) { form = null; return draw(); } if ("edit" in t.dataset) { edit = !edit; return draw(edit ? "mn" : ""); }
    if ("savedall" in t.dataset) { document.querySelector('.tabs [data-tab="find"]').click(); const b = document.getElementById("savedb"); if (b.getAttribute("aria-pressed") !== "true") b.click(); return; }
    if ("wipe" in t.dataset) { if (!wipe) { wipe = true; t.textContent = "Tap again to clear your name and plans"; setTimeout(() => { wipe = false; }, 4000); return; } plans = []; me = { name: "", state: "" }; set("boot:me", me); return store(); }
    const p = plans.find((x) => x.id === t.closest("[data-plan]")?.dataset.plan); if (!p) return; const a = t.dataset.pa;
    if (a === "done") { p.done = !p.done; track("plan", { step: p.done ? "found" : "reopened" }); store(); } else if (a === "del") { plans = plans.filter((x) => x !== p); store(); } else if (a === "edit") start(p);
    else if (a === "ask") { const m = `I'm looking for: ${title(p)}${line(p) ? ` (${line(p)})` : ""}${p.by ? `, by ${P.day(p.by)}` : ""}. Any ideas?\n\nSo far: ${fits(p).list.slice(0, 3).map((i) => `${i.name}, ${i.brand}`).join("; ") || "nothing yet"}\nhttps://zeroingnow.com/boot/`; window.open("https://wa.me/?text=" + encodeURIComponent(m), "_blank", "noopener"); }
    else if (a === "all") { document.querySelector('.tabs [data-tab="find"]').click(); const q = document.getElementById("q"); q.value = p.what || (p.who === "Home" ? "home" : "gift"); q.dispatchEvent(new Event("input", { bubbles: true })); scrollTo(0, 0); }
  });
  box.addEventListener("submit", (e) => { e.preventDefault();
    if (e.target.id === "mef") { me = { name: document.getElementById("mn").value.trim(), state: document.getElementById("ms").value }; set("boot:me", me); edit = false; return draw(); }
    read(); const i = plans.findIndex((x) => x.id === form.id); if (i > -1) plans[i] = form; else plans = [{ ...form, id: "p" + Date.now().toString(36), at: new Date().toISOString().slice(0, 10) }, ...plans].slice(0, 30); track("plan", { step: "made", budget: !!form.max, date: !!form.by }); form = null; store(); });
  ["boot:prices", "boot:catalog", "boot:saves"].forEach((x) => addEventListener(x, () => { if (!form && !edit) draw(); }));
  document.querySelector('.tabs [data-tab="more"]')?.addEventListener("click", () => { if (!form && !edit) draw(); });
  (window.BRANDS ??= fetch("brands/brands.json").then((r) => r.json())).then((d) => { place = Object.fromEntries(d.brands.map((b) => [b.name, b.place])); if (!form && !edit) draw(); }).catch(() => { /* state match is a bonus */ });
  window.BootPlans = { fits, draw }; draw();
})();
