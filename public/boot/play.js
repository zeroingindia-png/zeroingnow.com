// The playful part of the shop screen: a craft photograph, "which would you bring home?" (learns taste, on this phone only),
// and one guess a day about where something is made.
(() => {
  const P = window.BootPrices, C = window.BootCore, $ = (i) => document.getElementById(i); if (!P || !C) return;
  const { esc, inr } = P, day = Math.floor((Date.now() + 5.5 * 3600e3) / 864e5), get = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, set = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* full */ } };
  const track = (e, p) => { try { window.posthog && window.posthog.capture(e, p); } catch { /* fine */ } };
  const h = $("hero"); if (h) h.style.setProperty("--ph", `url("hero/h${day % 6}.webp")`);
  const img = (it) => P.picture(it.url), items = () => (window.BootCatalog?.() || []).filter((i) => img(i) && !P.get(i.url)?.gone);
  const pic = (it) => `<img src="${esc(img(it))}" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer">`;

  // ---- this or that ----
  const T = get("boot:taste", { n: 0, tags: {}, cats: {}, brands: {}, prices: [], liked: [] }), ROUND = 5; let left = ROUND, pair = [];
  const DULL = new Set(["made-in-india", "for-me", "gift", "unisex"]);
  function next() { const all = items(); if (all.length < 40) return null; const k = T.n + day * 13, a = all.map((i) => [C.mix(i.url, k), i]).sort((x, y) => x[0] - y[0]).map((x) => x[1]), one = a.find((i) => !T.liked.includes(i.url)) || a[0]; return [one, a.find((i) => i.brand !== one.brand && i.category === one.category && i !== one) || a[1]]; }
  const top = (o, n) => Object.entries(o).filter(([, v]) => v > 1).sort((a, b) => b[1] - a[1]).slice(0, n).map((x) => x[0]);
  const forYou = () => { const w = (i) => (i.tags || []).reduce((s, t) => s + (DULL.has(t) ? 0 : T.tags[t] || 0), 0) + 1.5 * (T.cats[i.category] || 0) + (T.brands[i.brand] || 0); const seen = {}; return items().filter((i) => !T.liked.includes(i.url)).map((i) => [w(i) + C.mix(i.url, day) / 4294967296, i]).sort((a, b) => b[0] - a[0]).map((x) => x[1]).filter((i) => (seen[i.brand] = (seen[i.brand] || 0) + 1) < 2).slice(0, 8); };
  const mini = (i) => `<a class="pt" href="${i.gid ? "guides/" + esc(i.gid) + ".html" : esc(i.url)}">${pic(i)}<b>${esc(i.name)}</b><span>${esc(i.brand)}${i.price ? " · " + inr(i.price) : ""}</span></a>`;
  function game(msg) {
    const box = $("play"); if (!box) return; if (left > 0) { pair = next() || []; if (!pair.length) { box.innerHTML = ""; return; } }
    if (left <= 0 || (T.n >= ROUND && left === ROUND && !msg)) {
      const likes = [...top(T.tags, 4).filter((t) => !DULL.has(t)).map((t) => t.replace(/-/g, " ")), ...top(T.cats, 1).map((c) => c.toLowerCase())].slice(0, 3);
      box.innerHTML = `<h2>${left <= 0 ? "Your taste, so far" : "For you"}</h2><p>${likes.length ? `You lean towards <b data-noi18n>${esc(likes.join(", "))}</b>.` : "A mixed bag. Good."}</p><div class="pr8">${forYou().map(mini).join("")}</div><button type="button" class="btn line" data-again>Play five more</button>`; return; }
    box.innerHTML = `<h2>Which would you bring home?</h2><p>Tap one. Five taps, and Boot learns your taste.</p><div class="vs">${pair.map((i, n) => `<button type="button" data-pick="${n}">${pic(i)}<b>${esc(i.name)}</b><span>${esc(i.brand)}</span></button>`).join("")}</div><div class="vsb"><i>${Array.from({ length: ROUND }, (_, n) => `<u class="${n < ROUND - left ? "on" : ""}"></u>`).join("")}</i><button type="button" data-skip>Neither</button></div>`;
  }
  document.addEventListener("click", (e) => {
    const k = e.target.closest("#play [data-pick]"); if (k) { const it = pair[+k.dataset.pick]; k.classList.add("yes"); for (const t of it.tags || []) T.tags[t] = (T.tags[t] || 0) + 1; T.cats[it.category] = (T.cats[it.category] || 0) + 1; T.brands[it.brand] = (T.brands[it.brand] || 0) + 1; T.liked = [it.url, ...T.liked].slice(0, 60); T.n++; left--; set("boot:taste", T); if (left === 0) track("taste_round", {}); setTimeout(() => game("go"), matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 280); }
    if (e.target.closest("#play [data-skip]")) { T.n++; set("boot:taste", T); game("go"); }
    if (e.target.closest("#play [data-again]")) { left = ROUND; game("go"); }
  });

  // ---- one guess a day ----
  // skip anyone whose name, craft or story gives the place away ("Runway Nagaland", "Chamba embroidery")
  const tells = (b) => { const t = [b.name, b.craft, b.makes, b.story].join(" ").toLowerCase(); return b.place.toLowerCase().split(/[, ]+/).some((w) => w.length > 3 && t.includes(w.slice(0, 5))) || /naga|kutch|bihar|odia|odisha|bengal|kerala|tamil|kashmir|assam|himachal|punjab|goa\b|kullu|banaras|lucknow|chikan|maheshwar|mithila|ladakh/.test(t); };
  let Q = null; const S = get("boot:guess", { last: 0, run: 0, right: 0 });
  function guess() {
    const box = $("guess"); if (!box || !Q) return; const done = S.last === day;
    box.innerHTML = `${Q.who ? `<h2>Who are we talking about?</h2><p class="gq" lang="en">${esc(Q.b.only)}<span>${esc(Q.b.category)}</span></p>` : `<h2>Where is it made?</h2><p class="gq">${esc(Q.b.name)}<span>${esc(Q.b.craft || Q.b.makes)}</span></p>`}<div class="ga">${Q.o.map((p) => `<button type="button" data-g="${esc(p)}"${done ? " disabled" : ""} class="${done ? (p === Q.a ? "ok" : p === S.said ? "no" : "") : ""}">${esc(p)}</button>`).join("")}</div>
${done ? `<p class="gr" role="status"><b>${S.said === Q.a ? "You knew." : "It's " + esc(Q.a) + "."}</b> ${esc(Q.b.story || "")}</p><p><a href="brands/${esc(Q.b.id)}.html">Meet them</a> · ${S.run > 1 ? `${S.run} days in a row` : "Back tomorrow with another"}</p>` : ""}`;
  }
  document.addEventListener("click", (e) => { const g = e.target.closest("#guess [data-g]"); if (!g || S.last === day) return; S.run = S.last === day - 1 ? S.run + 1 : 1; S.last = day; S.said = g.dataset.g; if (S.said === Q.a) S.right++; set("boot:guess", S); track("guess_played", { right: S.said === Q.a }); guess(); });
  fetch("brands/brands.json").then((r) => r.json()).then((d) => { const z = d.brands.filter((b) => b.z100 && b.place.includes(",") && !tells(b)), pl = [...new Set(z.map((b) => b.place))]; if (z.length < 10) return;
    if (day % 2) { const w = d.brands.filter((x) => x.z100 && x.only && !x.only.toLowerCase().includes(x.name.toLowerCase().split(" ")[0])), m = w[(day * 7) % w.length], kin = w.filter((x) => x !== m && x.category === m.category), other = (kin.length > 1 ? kin : w.filter((x) => x !== m)).sort((x, y) => C.mix(x.id, day) - C.mix(y.id, day)); // every other day: one line, three makers
      Q = { who: true, b: m, a: m.name, o: [m, other[0], other[1]].map((x) => x.name).sort((x, y) => C.mix(x, day + 3) - C.mix(y, day + 3)) }; guess(); return; }
    const b = z[(day * 11) % z.length], state = (p) => p.split(", ").pop(), o = pl.filter((p) => state(p) !== state(b.place)).sort((x, y) => C.mix(x, day) - C.mix(y, day)), pick = [o[0], o.find((p) => state(p) !== state(o[0]))]; Q = { b, a: b.place, o: [b.place, ...pick].sort((x, y) => C.mix(x, day + 3) - C.mix(y, day + 3)) }; guess(); }).catch(() => {});
  let drawn = false; const start = () => { if (!drawn && items().length > 40) { drawn = true; game(); } };
  addEventListener("boot:prices", start); addEventListener("boot:catalog", start); start();
})();
// ---- check and brand screens: three real things to open, and what the seven checks mean ----
(() => {
  const $ = (i) => document.getElementById(i), P = window.BootPrices, C = window.BootCore; if (!P || !C) return; const { esc, inr } = P;
  const samples = () => { const box = $("samp"); if (!box || box.children.length) return; const day = Math.floor((Date.now() + 5.5 * 3600e3) / 864e5), seen = new Set(), a = (window.BootCatalog?.() || []).filter((i) => i.gid && P.picture(i.url) && !P.get(i.url)?.gone).map((i) => [C.mix(i.url, day + 7), i]).sort((x, y) => x[0] - y[0]).map((x) => x[1]).filter((i) => !seen.has(i.category) && seen.add(i.category)).slice(0, 6); if (a.length < 3) return;
    box.innerHTML = a.map((i) => `<a class="pt" href="guides/${esc(i.gid)}.html"><img src="${esc(P.picture(i.url))}" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer"><b>${esc(i.name)}</b><span>${esc(i.brand)}${i.price ? " · " + inr(i.price) : ""}</span></a>`).join(""); $("samples").hidden = false; };
  addEventListener("boot:prices", samples); addEventListener("boot:catalog", samples); samples();
  const S = { Origin: "Who made it, and in which town?", Honesty: "Is each big claim backed by something?", Craft: "How is it made, and by whose hands?", Design: "Does it say why it is shaped this way?", Culture: "Is the tradition it borrows from named?", Sustainability: "What is it made of, and what happens after?", Price: "The full price, the size and the delivery: can you see them all?" };
  const sv = $("sv"); if (sv) { const show = (k) => { sv.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.s7 === k)); $("svt").textContent = S[k]; };
    sv.innerHTML = Object.keys(S).map((k) => `<button type="button" data-s7="${k}" aria-pressed="false">${k}</button>`).join(""); sv.addEventListener("click", (e) => { const b = e.target.closest("[data-s7]"); if (b) show(b.dataset.s7); }); show("Origin"); }
  document.addEventListener("click", (e) => { const b = e.target.closest("[data-bm2]"); if (!b) return; document.querySelector(`#bmode [data-bm="${b.dataset.bm2}"]`)?.click(); $("bmode").scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth", block: "start" }); });
})();
// ---- search by speaking, in Hindi or English (the browser's own speech service; Boot gets only the words) ----
(() => {
  const R = window.SpeechRecognition || window.webkitSpeechRecognition, b = document.getElementById("mic"), q = document.getElementById("q"); if (!R || !b || !q) return; b.hidden = false; let r = null; const ph = q.placeholder, stop = () => { b.classList.remove("on"); b.setAttribute("aria-pressed", "false"); q.placeholder = ph; r = null; };
  b.addEventListener("click", () => { if (r) { r.stop(); return; } r = new R(); r.lang = window.BootI18n?.lang() === "hi" ? "hi-IN" : "en-IN"; r.interimResults = true; r.maxAlternatives = 1;
    r.onresult = (e) => { q.value = [...e.results].map((x) => x[0].transcript).join(" ").replace(/[.।?]+$/, ""); q.dispatchEvent(new Event("input", { bubbles: true })); };
    r.onerror = (e) => { stop(); q.placeholder = e.error === "not-allowed" ? "Allow the microphone, or type here" : "Didn't catch that. Try again, or type here"; }; r.onend = () => { if (r) stop(); };
    b.classList.add("on"); b.setAttribute("aria-pressed", "true"); q.placeholder = "Listening…"; try { r.start(); } catch { stop(); } });
})();
// a picture that won't load never leaves a broken square
document.addEventListener("error", (e) => { const i = e.target; if (i.tagName === "IMG" && i.closest(".ph,.vs,.pt")) { i.style.visibility = "hidden"; } }, true);
