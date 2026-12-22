// Mixes: products played one at a time. Mixes made for each shopper, plus lists people make and share. Taste and lists stay on the phone.
(() => {
  const P = window.BootPrices, C = window.BootCore, rail = document.getElementById("mixes"); if (!P || !C || !rail) return;
  const { esc, inr } = P, get = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, set = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* full */ } }, track = (e, p) => { try { window.posthog?.capture(e, p); } catch { /* fine */ } }, T = (s) => window.BootI18n?.t(s) || s;
  const day = Math.floor((Date.now() + 5.5 * 3600e3) / 864e5), week = Math.floor((day + 3) / 7), pic = (i) => P.picture(i.url) || C.small(i.image || "", 500), price = (i) => P.get(i.url)?.price ?? i.price; // a new week starts on Monday
  let place = {}, all = []; const say = (i) => [i.name, i.why, i.brand].join(" ");
  const pool = () => (all.length ? all : (all = (window.BootCatalog?.() || []).filter((i) => i.gid && !i.gone && !P.get(i.url)?.gone && pic(i))));
  // twelve things, a different maker each time while there are enough makers
  function pick(ok, seed, weigh = () => 0) { const l = pool().filter(ok).map((i) => [weigh(i) + C.mix(i.url + seed, week) / 4294967296, i]).sort((a, b) => b[0] - a[0]).map((x) => x[1]), n = {}; return l.map((i) => [(n[i.brand] = (n[i.brand] || 0) + 1), i]).sort((a, b) => a[0] - b[0]).map((x) => x[1]).slice(0, 12); }
  function mixes() {
    const t = get("boot:taste", { n: 0, tags: {}, cats: {}, brands: {} }), me = get("boot:me", {}), fol = new Set(P.follows.all()), taste = (i) => (t.cats?.[i.category] || 0) * .5 + (t.brands?.[i.brand] || 0) * .3 + (fol.has(i.brand) ? .8 : 0);
    const states = [...new Set(Object.values(place).map((p) => p.split(", ").pop()).filter(Boolean))].filter((s) => pool().filter((i) => (place[i.brand] || "").endsWith(s)).length >= 8).sort(), st = states.includes(me.state) ? me.state : states[week % Math.max(1, states.length)];
    return [["week", t.n || fol.size ? "Your weekly mix" : "This week's mix", t.n || fol.size ? "From what you've liked" : "New every Monday", pick(() => true, "w", taste)],
      ["drops", "Just got cheaper", "Prices that fell this month", pick((i) => { const g = P.get(i.url); return g?.drop && P.recent(g.drop, 30); }, "d")],
      ["morning", "Slow mornings", "Coffee, tea and chocolate", pick((i) => i.category === "Food" && /coffee|tea|chai|chocolate|cacao|roast|brew/i.test(say(i)), "m")],
      ["hand", "Made by hand", "Woven, printed, thrown, carved", pick((i) => /hand[- ]?(woven|made|block|printed|painted|crafted|thrown|spun|loom|embroid)|handloom|block print/i.test(say(i)), "h")],
      ["state", st ? `Made in ${st}` : "", "One state, many makers", st ? pick((i) => (place[i.brand] || "").endsWith(st), "s") : []],
      ["small", "Under ₹500", "Small things, well made", pick((i) => price(i) && price(i) <= 500, "u")],
      ["gift", "The gift shelf", "₹500 to ₹2,000", pick((i) => i.tags.includes("gift") && price(i) >= 500 && price(i) <= 2000, "g")],
      ["home", "A softer home", "Brass, linen, clay and light", pick((i) => i.category === "Home", "o")],
      ["skin", "Skin, simply", "Gels, oils and cleansers", pick((i) => i.category === "Skincare" || i.category === "Hair and body", "k")],
      ["told", "They tell you everything", "The best-explained pages on Boot", pick((i) => i.gold && i.gold[2] !== "N", "t", (i) => i.gold[0] / i.gold[1] * 6)]]
      .filter((m) => m[3].length >= 6).map(([id, name, sub, items]) => ({ id, name, sub, items }));
  }
  const cover = (m, tag = "button") => `<${tag} type="button" class="mx" data-mix="${esc(m.id)}"><span class="cv">${m.items.slice(0, 4).map((i) => `<img src="${esc(pic(i))}" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer">`).join("")}</span><b>${esc(m.name)}</b><small>${esc(m.sub || `${m.items.length} things`)}</small></${tag}>`;
  let M = []; const lists = () => get("boot:lists", []), full = (l) => ({ id: "l:" + l.id, name: l.name, sub: "", items: l.items.map((g) => pool().find((i) => i.gid === g)).filter(Boolean), mine: true });
  function draw() { if (pool().length < 40) return; M = mixes(); rail.innerHTML = `<h2>Mixes made for you</h2><p>Play through things from Indian makers, one at a time.</p><div class="mxr">${M.map((m) => cover(m)).join("")}</div>`; mine(); }
  // lists, on the shopper's own page
  function mine() { const box = document.getElementById("mylists"); if (!box) return; const l = lists().map(full); box.innerHTML = `<div class="mh"><h2>My lists</h2>${l.length ? '<button type="button" data-newlist>New list</button>' : ""}</div>${l.length ? `<div class="mxr">${l.map((m) => cover({ ...m, sub: m.items.length === 1 ? "1 thing" : `${m.items.length} things` })).join("")}</div>` : '<p class="note">Make a list for a wedding, a new home or a friend, then share it. <button type="button" class="lnk" data-newlist>Start one</button></p>'}`; }

  // ---- the player ----
  const dlg = document.createElement("dialog"); dlg.className = "pl"; dlg.setAttribute("aria-label", "Mix"); document.body.append(dlg); let m = null, n = 0, adding = false;
  function show(focus) {
    const i = m.items[n], on = P.saves.has(i.url); if (!i) return;
    dlg.innerHTML = `<header><button type="button" data-x aria-label="Close">${ico("M6 6l12 12M18 6L6 18")}</button><p><b>${esc(m.name)}</b><span>${n + 1} of ${m.items.length}</span></p><button type="button" data-share aria-label="Share this mix">${ico("M12 15V4M8 7.500l4-3.500 4 3.500M5 12.500V19h14v-6.500")}</button></header><div class="bar"><i style="width:${(n + 1) / m.items.length * 100}%"></i></div>
<div class="now"><img src="${esc(pic(i))}" alt="${esc(i.name)}" referrerpolicy="no-referrer"><div class="nt"><h2 tabindex="-1" data-noi18n>${esc(i.name)}</h2><p><span data-noi18n>${esc(i.brand)}${place[i.brand] ? ", " + esc(place[i.brand].split(", ").pop()) : ""}</span></p><p class="np">${price(i) != null ? `${i.from ? "from " : ""}${inr(price(i))}` : ""} ${C.medal(i.gold)}</p></div>
<div class="ctl"><button type="button" data-prev aria-label="Back"${n ? "" : " disabled"}>${ico("M15 5l-7 7 7 7")}</button><button type="button" class="hrt" data-love aria-pressed="${on}" aria-label="${on ? "Saved" : "Save"}">${ico("M12 20s-7.500-4.600-7.500-10A4.300 4.300 0 0 1 12 7.300 4.300 4.300 0 0 1 19.500 10c0 5.400-7.500 10-7.500 10z")}</button><button type="button" data-next aria-label="Next">${ico("M9 5l7 7-7 7")}</button></div>
${adding ? `<div class="addl"><p>Add to a list</p>${lists().map((l) => `<button type="button" data-to="${l.id}"${l.items.includes(i.gid) ? " disabled" : ""}>${esc(l.name)}${l.items.includes(i.gid) ? " ✓" : ""}</button>`).join("")}<form data-nl><input maxlength="40" aria-label="New list name" placeholder="New list: Diya's wedding"><button>Add</button></form></div>` : ""}
<div class="nb"><a class="btn" href="${esc(i.url)}" target="_blank" rel="noopener">Buy from ${esc(i.brand)} ↗</a><div><button type="button" data-add>${adding ? "Done" : "Add to a list"}</button><a href="guides/${esc(i.gid)}.html">About it</a>${m.mine ? '<button type="button" data-drop>Take off this list</button>' : ""}</div></div></div>
<ol class="trk">${m.items.map((x, k) => `<li><button type="button" data-go="${k}"${k === n ? ' aria-current="true"' : ""}><img src="${esc(pic(x))}" alt="" loading="lazy" referrerpolicy="no-referrer"><span data-noi18n><b>${esc(x.name)}</b>${esc(x.brand)}</span><em>${price(x) != null ? inr(price(x)) : ""}</em></button></li>`).join("")}</ol>${m.mine ? '<p class="dl"><button type="button" class="lnk" data-dellist>Delete this list</button></p>' : ""}`;
    if (focus) dlg.querySelector("h2").focus({ preventScroll: true }); const nx = m.items[n + 1]; if (nx) new Image().src = pic(nx);
  }
  const ico = (d) => `<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d.replace(/(\.\d)00/g, "$1")}"/></svg>`;
  const open = (mix, from = 0) => { if (!mix?.items.length) return; m = mix; n = from; adding = false; show(); if (!dlg.open) dlg.showModal(); dlg.scrollTop = 0; track("mix_open", { mix: mix.mine ? "own" : mix.id }); };
  const step = (d) => { const k = n + d; if (k < 0) return; if (k >= m.items.length) { track("mix_done", { mix: m.mine ? "own" : m.id }); n = 0; } else n = k; adding = false; show(true); dlg.scrollTo({ top: 0 }); };
  const save = (l) => { set("boot:lists", l); mine(); };
  dlg.addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; const i = m.items[n], d = b.dataset;
    if ("x" in d) dlg.close(); else if ("prev" in d) step(-1); else if ("next" in d) step(1); else if (d.go) { n = +d.go; adding = false; show(true); dlg.scrollTo({ top: 0, behavior: "smooth" }); }
    else if ("love" in d) { if (P.saves.toggle(i)) { const t = get("boot:taste", { n: 0, tags: {}, cats: {}, brands: {}, prices: [], liked: [] }); t.n++; t.cats[i.category] = (t.cats[i.category] || 0) + 1; t.brands[i.brand] = (t.brands[i.brand] || 0) + 1; for (const x of i.tags) t.tags[x] = (t.tags[x] || 0) + 1; set("boot:taste", t); } show(); dlg.querySelector("[data-love]").focus(); }
    else if ("add" in d) { adding = !adding; show(); dlg.querySelector(adding ? ".addl input" : "[data-add]").focus(); } else if (d.to) { save(lists().map((l) => (l.id === d.to ? { ...l, items: [...l.items, i.gid].slice(0, 60) } : l))); show(); }
    else if ("drop" in d) { const id = m.id.slice(2); save(lists().map((l) => (l.id === id ? { ...l, items: l.items.filter((g) => g !== i.gid) } : l))); m.items = m.items.filter((x) => x !== i); if (!m.items.length) return dlg.close(); n = Math.min(n, m.items.length - 1); show(); }
    else if ("dellist" in d) { if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = "Tap again to delete it"; return; } save(lists().filter((l) => l.id !== m.id.slice(2))); dlg.close(); }
    else if ("share" in d) share(); });
  dlg.addEventListener("submit", (e) => { e.preventDefault(); const v = e.target.querySelector("input").value.trim(); if (!v) return; save([{ id: Date.now().toString(36), name: v, items: [m.items[n].gid] }, ...lists()].slice(0, 40)); show(); });
  dlg.addEventListener("keydown", (e) => { if (e.target.tagName === "INPUT") return; if (e.key === "ArrowRight") step(1); if (e.key === "ArrowLeft") step(-1); });
  let x0 = null, y0 = 0; dlg.addEventListener("touchstart", (e) => { x0 = e.target.closest(".now") ? e.touches[0].clientX : null; y0 = e.touches[0].clientY; }, { passive: true });
  dlg.addEventListener("touchend", (e) => { if (x0 == null) return; const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null; if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.6) step(dx < 0 ? 1 : -1); }, { passive: true });
  function share() { const u = "https://zeroingnow.com/boot/?list=" + encodeURIComponent(m.name.slice(0, 40)) + "&of=" + m.items.slice(0, 20).map((i) => i.gid).join("."), t = `${m.name}: ${m.items.length} things from Indian makers`; track("mix_share", { mix: m.mine ? "own" : m.id }); if (navigator.share) navigator.share({ title: m.name, text: t, url: u }).catch(() => {}); else window.open("https://wa.me/?text=" + encodeURIComponent(t + "\n" + u), "_blank", "noopener"); }
  document.addEventListener("click", (e) => { const b = e.target.closest("[data-mix]"); if (b) { const id = b.dataset.mix, l = lists().find((x) => "l:" + x.id === id), mix = l ? full(l) : M.find((x) => x.id === id); if (mix && !mix.items.length) { b.querySelector("small").textContent = "Empty. Add things from any mix"; return; } open(mix); }
    if (e.target.closest("[data-newlist]")) { const box = document.getElementById("mylists"); box.insertAdjacentHTML("beforeend", '<form class="nlf"><label for="nln">Name your list</label><input id="nln" maxlength="40" placeholder="Diya\'s wedding"><button class="btn">Make it, then add things</button></form>'); e.target.closest("[data-newlist]").remove(); document.getElementById("nln").focus(); } });
  document.addEventListener("submit", (e) => { if (!e.target.classList.contains("nlf")) return; e.preventDefault(); const v = document.getElementById("nln").value.trim(); if (!v) return; save([{ id: Date.now().toString(36), name: v, items: [] }, ...lists()].slice(0, 40)); document.querySelector('.tabs [data-tab="find"]').click(); rail.scrollIntoView(); });
  // someone opened a shared list
  const q = new URLSearchParams(location.search), of = q.get("of"); let shared = !!of; const tryShared = () => { if (!shared || pool().length < 40) return; shared = false; const items = of.split(".").slice(0, 60).map((g) => pool().find((i) => i.gid === g)).filter(Boolean); if (items.length) open({ id: "shared", name: (q.get("list") || "A list for you").slice(0, 40), items }); };
  const go = () => { all = []; draw(); tryShared(); }; ["boot:prices", "boot:catalog"].forEach((x) => addEventListener(x, go)); addEventListener("boot:me", mine);
  fetch("brands/brands.json").then((r) => r.json()).then((d) => { place = Object.fromEntries(d.brands.map((b) => [b.name, b.place])); go(); }).catch(() => { /* the state mix is a bonus */ });
  window.BootMixes = { mixes, open }; go();
})();
