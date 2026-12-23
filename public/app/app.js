// Zeroing: find things made in India, turn the tag round to see who is behind them, and buy on the maker's own shop.
// Everything here runs in the browser. The list, the makers and the daily prices are Boot's public files.
// What you save stays on this phone. What you type in the search is never sent anywhere.
(() => {
  "use strict";
  if (!Object.hasOwn) Object.hasOwn = (o, k) => Object.prototype.hasOwnProperty.call(o, k); // older phones
  if (!Array.prototype.at) Object.defineProperty(Array.prototype, "at", { value(i) { return this[i < 0 ? this.length + i : i]; } });
  const B = window.BootCore, BOOT = "../boot/", HOME = "https://zeroingnow.com/", ENGINE = "https://zeroing-boot.zeroingindia.workers.dev";
  const OPENS = Date.UTC(2026, 11, 31, 18, 30); // 1 January 2027, midnight in India
  const $ = (id) => document.getElementById(id), view = $("view"), args = new URLSearchParams(location.search);
  const h = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const disk = { get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } } };
  const word = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch { /* storage off */ } } };

  // ---------- words: English, or Hindi when the visitor chose it (the same choice as on the website and in Boot) ----------
  let hi = word.get("z:lang") === "hi";
  const T = (s, v) => { let t = hi && window.ZHI && Object.hasOwn(window.ZHI, s) ? window.ZHI[s] : s; if (v) for (const [k, x] of Object.entries(v)) t = t.split(`{${k}}`).join(x); return t; };

  // ---------- where you are: decides the second price and the note about sending. Read from the phone's own clock, never looked up ----------
  const PLACES = { IN: ["India", "INR", "₹"], SG: ["Singapore", "SGD", "S$"], MY: ["Malaysia", "MYR", "RM "], PH: ["Philippines", "PHP", "₱"], TH: ["Thailand", "THB", "฿"], VN: ["Vietnam", "VND", "₫"], ID: ["Indonesia", "IDR", "Rp "], XX: ["Somewhere else", "USD", "US$"] };
  const STEPS = { INR: [500, 1000, 2500, 5000], SGD: [10, 25, 50, 100], MYR: [30, 75, 150, 300], PHP: [500, 1000, 2500, 5000], THB: [250, 500, 1000, 2500], VND: [2e5, 5e5, 1e6, 2e6], IDR: [15e4, 3e5, 75e4, 15e5], USD: [10, 25, 50, 100] }; // round budgets in each money
  const CLOCK = { "Asia/Kolkata": "IN", "Asia/Calcutta": "IN", "Asia/Singapore": "SG", "Asia/Kuala_Lumpur": "MY", "Asia/Kuching": "MY", "Asia/Manila": "PH", "Asia/Bangkok": "TH", "Asia/Ho_Chi_Minh": "VN", "Asia/Saigon": "VN", "Asia/Jakarta": "ID", "Asia/Pontianak": "ID", "Asia/Makassar": "ID", "Asia/Jayapura": "ID" };
  const guess = () => { try { return CLOCK[Intl.DateTimeFormat().resolvedOptions().timeZone] || "XX"; } catch { return "IN"; } };
  let to = word.get("zeroing:to"); if (!Object.hasOwn(PLACES, to || "")) to = guess();
  const away = () => to !== "IN", there = () => T(PLACES[to][0]);

  // ---------- counting: which things people open and buy, never who. No cookies unless they said yes ----------
  const quiet = () => { try { return localStorage.getItem("boot:nocount") === "1" || navigator.webdriver; } catch { return true; } };
  window.__zeroing = [];
  function count(event, props = {}) { window.__zeroing.push([event, props]); try { if (!quiet()) window.posthog?.capture?.("zeroing_" + event, props); } catch { /* fine */ } }
  function startCounting() {
    if (quiet() || location.protocol !== "https:" || location.hostname !== "zeroingnow.com") return;
    !function(t,e){var o,n,p,r;e.__SV||(window.posthog=e,e._i=[],e.init=function(i,s,a){function g(t,e){var o=e.split(".");2==o.length&&(t=t[o[0]],e=o[1]),t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}}(p=t.createElement("script")).type="text/javascript",p.crossOrigin="anonymous",p.async=!0,p.src=s.api_host.replace(".i.posthog.com","-assets.i.posthog.com")+"/static/array.js",(r=t.getElementsByTagName("script")[0]).parentNode.insertBefore(p,r);var u=e;for(void 0!==a?u=e[a]=[]:a="posthog",u.people=u.people||[],u.toString=function(t){var e="posthog";return"posthog"!==a&&(e+="."+a),t||(e+=" (stub)"),e},u.people.toString=function(){return u.toString(1)+".people (stub)"},o="init capture register register_once unregister identify alias reset opt_in_capturing opt_out_capturing".split(" "),n=0;n<o.length;n++)g(u,o[n]);e._i.push([i,s,a])},e.__SV=1)}(document,window.posthog||[]);
    const yes = word.get("z:consent") === "yes";
    window.posthog.init("phc_oZqJvbNp6U9eteNHGcXc5b6xcu9NYzqtTNdRsxyW6eSz", { api_host: "https://eu.i.posthog.com", ...(yes ? { persistence: "localStorage+cookie" } : { persistence: "memory", cookieless_mode: "always" }), autocapture: false, capture_pageview: false, capture_pageleave: false, disable_session_recording: true, disable_surveys: true, enable_heatmaps: false, capture_dead_clicks: false, rageclick: false, mask_all_text: true, mask_all_element_attributes: true, respect_dnt: true,
      before_send: (e) => { const p = e?.properties; if (p) { p.$current_url = HOME + "app/"; p.$pathname = "/app/"; if (p.$referrer) { try { p.$referrer = new URL(p.$referrer).origin; } catch { delete p.$referrer; } } delete p.$initial_current_url; delete p.$initial_referrer; delete p.$set_once; delete p.$set; } return e; } });
  }

  // ---------- the list ----------
  let L = null, rates = {}, broken = false;
  const grab = (u) => fetch(u).then((r) => { if (!r.ok) throw new Error(u + " " + r.status); return r.json(); });
  const key = (u) => { try { const x = new URL(u); return x.hostname.replace(/^www\./, "") + x.pathname.replace(/\/$/, ""); } catch { return ""; } };
  const state = (p) => { const s = String(p || "").split(",").pop().trim(); return s === "New Delhi" ? "Delhi" : s; };
  async function load() {
    const [c, b, own, far, slow] = await Promise.all([grab(BOOT + "catalog.json"), grab(BOOT + "brands/brands.json"), grab("own.json"), grab("abroad.json").catch(() => ({ items: {} })), grab(BOOT + "twelve.json").catch(() => ({ items: [] }))]);
    const all = B.assignIds(c.items), items = all.filter((i) => !i.gone), by = Object.create(null), from = Object.create(null), id = Object.create(null), mk = Object.create(null); // no built-in names inside: "#/t/constructor" is simply not here
    for (const m of b.brands) { by[m.name] = m; mk[m.id] = m; } for (const i of all) id[i.gid] = i; for (const i of items) (from[i.brand] ??= []).push(i);
    rates = own.rates || {}; L = { items, makers: b.brands, by, mk, from, id, own: own.items || {}, far: far.items || {}, slow: slow.items || [], read: c.updated };
  }

  // ---------- small helpers ----------
  const svg = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const I = { home: '<path d="M4 11.2 12 4l8 7.2V20h-5.4v-5.6H9.4V20H4z"/>', look: '<rect x="4" y="4" width="6.6" height="6.6" rx="1.6"/><rect x="13.400" y="4" width="6.6" height="6.6" rx="1.6"/><rect x="4" y="13.400" width="6.6" height="6.6" rx="1.6"/><rect x="13.400" y="13.400" width="6.6" height="6.6" rx="1.6"/>', hands: '<circle cx="12" cy="8" r="3.6"/><path d="M4.800 20c.6-4 3.400-6 7.200-6s6.600 2 7.200 6"/>', heart: '<path d="M12 19.700S4.200 15.200 4.200 9.500A4.200 4.200 0 0 1 12 7.300a4.200 4.200 0 0 1 7.800 2.200c0 5.700-7.800 10.200-7.800 10.200z"/>', check: '<path d="M7 3.500h10v17l-2.500-1.600-2.500 1.600-2.500-1.600L7 20.500z"/><path d="m9.500 10.500 1.800 1.800 3.400-3.600"/>', turn: '<path d="M4 12a8 8 0 0 1 13.700-5.600L20 8.700"/><path d="M20 4v4.700h-4.700"/><path d="M20 12a8 8 0 0 1-13.700 5.600L4 15.300"/><path d="M4 20v-4.700h4.700"/>', out: '<path d="M8 16 17 7M9.500 7H17v7.500"/>', share: '<path d="M12 15V4m0 0L8 8m4-4 4 4"/><path d="M5 12.500V20h14v-7.500"/>' };
  const rs = (n) => "₹" + Number(n).toLocaleString("en-IN");
  const near = (n) => { const [, cur, sign] = PLACES[to], r = rates[cur]; if (!r || n == null) return ""; const v = n * r; return sign + (v >= 10000 ? Math.round(v / 1000) * 1000 : v >= 20 ? Math.round(v) : Math.round(v * 10) / 10).toLocaleString("en"); };
  const ago = (n) => new Date(Date.now() + 198e5 - n * 864e5).toISOString().slice(0, 10);
  const steps = () => { const c = PLACES[to][1], r = rates[c]; return c === "INR" || !r ? STEPS.INR : STEPS[c].map((v) => Math.round(v / r)); };
  const day = (d) => { const t = new Date(d + "T00:00:00"); return isNaN(t) ? "" : t.toLocaleDateString(hi ? "hi-IN" : "en-GB", { day: "numeric", month: "long" }); };
  // Shops write names in many ways. Same words, calmer: no shouting, no bars.
  function nice(s) { let t = String(s || "").replace(/\s*\|\s*/g, " · ").replace(/\s+/g, " ").trim(); const caps = t.replace(/[^A-Z]/g, "").length, all = t.replace(/[^A-Za-z]/g, "").length; if (all > 6 && caps > all * .6) t = t.toLowerCase().replace(/(^|[\s(\-–&·])([a-z])/g, (m, a, b) => a + b.toUpperCase()).replace(/\b(Spf|Uv|Uva|Uvb)\b/g, (m) => m.toUpperCase()).replace(/(\d)\s?(Ml|Gm|G)\b/g, (m, n, u) => `${n} ${u.toLowerCase()}`); return t; }
  const shop = (u) => { try { const x = new URL(u); if (x.protocol !== "https:" && x.protocol !== "http:") return ""; for (const k of ["utm_source", "utm_medium", "utm_campaign"]) x.searchParams.delete(k); x.searchParams.set("utm_source", "zeroing"); x.searchParams.set("utm_medium", "app"); return x.href; } catch { return ""; } };
  const own = (it) => L.own[key(it.url)], makerOf = (it) => L.by[it.brand] || {}, today$ = () => ago(0), dayNo = () => Number(args.get("day")) || Math.floor((Date.now() + 198e5) / 864e5);
  const SWATCH = { Clothing: "loom", Accessories: "leather", Home: "clay", Stationery: "fibre", Food: "grain", Skincare: "petal", "Hair and body": "petal", "Toys and kids": "wood", "Art and culture": "stitch", "Experiences and services": "brass", Wellness: "fibre" };
  const swatch = (cat) => `${BOOT}art/g-${SWATCH[cat] || "loom"}.webp`;
  function pic(it, w, alt = "", eager = false) { const o = own(it), u = o?.img || B.small(it.image, w) || window.BootPrices?.picture(it.url) || swatch(it.category); return `<img src="${h(u)}" alt="${h(alt)}" data-cat="${h(it.category)}"${eager ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async" referrerpolicy="no-referrer">`; }

  // Today's price from the daily record when it has arrived, otherwise the one in the list
  const rec = (it) => window.BootPrices?.get(it.url) || null;
  const cost = (it) => { const r = rec(it); return r && !r.gone && r.price > 0 ? r.price : it.price; };
  function price(it) {
    const r = rec(it), n = cost(it); if (r?.gone || it.gone) return `<span class="sub">${T("No longer in their shop")}</span>`; if (n == null) return `<span class="sub">${T("Price on their page")}</span>`;
    const up = it.from || r?.many, l = away() && near(n), p = l ? T("about {p}", { p: l }) : rs(n), dn = r?.drop && r.drop.on >= ago(14) ? ` <s>${show(r.drop.from)}</s> <span class="dn">${T("down")}</span>` : "";
    return `<b class="num">${up ? T("from {p}", { p }) : p}</b>${l ? ` <span class="sub num">${rs(n)}</span>` : dn}`;
  }
  const tidy = () => { for (const e of document.querySelectorAll("[data-p]")) { const it = L?.id[e.dataset.p]; if (it) e.innerHTML = e.dataset.big ? bigPrice(it) : price(it); } };

  // Does this maker send things abroad? Only what their own page says.
  const sends = (m) => (away() && m?.id && L.far[m.id] ? L.far[m.id][0] : "");
  const quote = (a) => (a[4] === "ours" ? h(a[1]) + "." : `“${h(a[1].replace(/[.!]$/, ""))}.”`);
  const sendTag = (it) => { const s = sends(makerOf(it)); return !away() ? "" : s === "yes" ? `<span class="sub sm">${T("Sends abroad")}</span>` : s === "no" ? `<span class="sub sm">${T("Only within India")}</span>` : ""; };

  // ---------- saved: one list, shared with Boot on this phone ----------
  const marks = () => { const a = disk.get("zeroing:want", []); return Array.isArray(a) ? a : []; }, saved = () => { const a = disk.get("boot:saved", []); return Array.isArray(a) ? a.filter((s) => s && typeof s.url === "string") : []; }, isSaved = (it) => saved().some((s) => s.k === key(it.url));
  function save(it) { const k = key(it.url), a = saved(), on = !a.some((s) => s.k === k), ok = disk.set("boot:saved", on ? [{ k, url: it.url, name: it.name, brand: it.brand, price: cost(it) ?? null, at: today$() }, ...a].slice(0, 200) : a.filter((s) => s.k !== k)); if (!ok) { toast(T("This browser doesn't let us save. Try outside private mode.")); return on ? false : true; } count("save", { on, id: it.gid }); toast(on ? T("Saved on this phone") : T("Taken off your list")); return on; }
  const heart = (it) => `<button type="button" class="hrt" data-save="${it.gid}" aria-pressed="${isSaved(it)}" aria-label="${h(T("Save {n}", { n: nice(it.name) }))}">${svg(I.heart)}</button>`;

  // ---------- pieces ----------
  const card = (it) => `<li class="pc"><a href="#/t/${it.gid}"><span class="im">${pic(it, 480)}</span><h3>${h(nice(it.name).split(" · ")[0])}</h3></a><span class="sub sm">${h(it.brand)}</span><span class="p sm" data-p="${it.gid}">${price(it)}</span>${sendTag(it)}${heart(it)}</li>`;
  const ask = (a, b) => { const p = new URLSearchParams(); for (const [k, v] of Object.entries({ ...a, ...b })) if (v) p.set(k, v); const s = p.toString(); return "#/find" + (s ? "?" + s : ""); };
  const oneEach = (l) => { const n = {}; return l.map((i, k) => [(n[i.brand] = (n[i.brand] || 0) + 1), k, i]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map((x) => x[2]); };
  const stir = (l, salt = "") => [...l].sort((a, b) => B.mix(a.url + salt, dayNo()) - B.mix(b.url + salt, dayNo()));
  const reach = (l) => (away() ? [...l].sort((a, b) => ({ yes: 0, "": 1, no: 2 })[sends(makerOf(a))] - ({ yes: 0, "": 1, no: 2 })[sends(makerOf(b))]) : l);
  const rail = (title, sub, l, more) => (l.length < 4 ? "" : `<section><div class="hd"><h2>${title}</h2>${more ? `<a class="lnk" href="${h(more)}">${T("See all")}</a>` : ""}${sub ? `<p class="sub">${sub}</p>` : ""}</div><ul class="rail" tabindex="0" aria-label="${title}">${l.slice(0, 12).map(card).join("")}</ul></section>`);
  const outLink = (it, cls = "btn main") => { const u = shop(it.url); return u ? `<a class="${cls}" href="${h(u)}" target="_blank" rel="noopener" data-buy="${it.gid}">${h(T("Buy from {b}", { b: it.brand }))}${svg(I.out)}<span class="sr"> ${T("(opens their shop)")}</span></a>` : ""; };

  // What a page leaves out, the things that matter most first
  const FIRST = ["maker", "origin", "full_list", "town", "caution", "date", "quantity", "amounts", "licence", "green", "bold", "checked", "source", "how", "making", "returns", "delivery", "who_pays", "refund", "price", "contact", "grievance", "mrp", "veg", "suits", "last", "pack", "credit", "lowest30", "pay", "cancel", "where", "unit", "voices", "pressure", "faq"];
  const lacks = (it) => (it.gold?.[3] || "").split(" ").filter((k) => B.LACK[k] && k !== "pressure").sort((a, b) => FIRST.indexOf(a) - FIRST.indexOf(b)).map((k) => T(B.LACK[k]));
  const list = (a) => (a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " " + T("and") + " " + a.at(-1));

  // The tag: the picture in front, the name behind
  function tag(it, pill = "") {
    const o = own(it), m = makerOf(it), g = it.gold, L4 = lacks(it), rows = [];
    const add = (k, v, plain) => { if (v) rows.push(`<div><dt>${T(k)}</dt><dd>${plain ? v : h(v)}</dd></div>`); };
    const who = o ? o.by.replace(/, for .*$/, "") : m.founders?.length ? m.founders.join(hi ? " और " : " and ") : it.brand;
    if (o) { if (o.by !== it.brand) add("Made for", it.brand); add("Made in", o.at.replace(/ The town is not told yet\.$/, "")); add("Made of", o.made_of); add("From animals", o.animal === "none" ? T("Nothing") : o.animal === "none named" ? T("Nothing named on the page") : o.animal); add("Alcohol", o.alcohol === "none" ? T("None") : o.alcohol); add("How", o.how); add("Size", o.size); add("Care", o.care); add("Good to know", [...o.warn, ...o.good].join(" ")); if (o.pack) add("Packed in", o.pack); }
    else { if (m.founders?.length) add(m.founders.length > 1 ? "Founders of" : "Founder of", it.brand + (m.founded ? `, ${T("since {y}", { y: m.founded })}` : "")); add("From", m.place); add("Craft", m.craft || m.makes); add("What it is", [it.price_note && !/listed variant|^from /i.test(it.price_note) ? it.price_note : "", T(it.category)].filter(Boolean).join(". ")); add("Owned by", B.ownerNote(it.brand) || m.owner); if (g) add("Their page tells you", T("{a} of the {b} things a page should", { a: g[0], b: g[1] })); if (L4.length) add("It leaves out", list(L4.slice(0, 4))); }
    return `<div class="flip"><div class="tag" data-tag="${it.gid}"><div class="face f" data-turn>${pic(it, 900, nice(it.name), true)}<i class="hole"></i></div><div class="face b" inert><i class="hole"></i><p class="tn">${h(nice(it.name))}</p><p class="who">${h(who)}</p><dl class="tell">${rows.join("")}</dl></div></div>${pill}</div>`;
  }
  const turnBtn = (c, front, back) => `<button type="button" class="btn ${c}" data-turn data-front="${h(front)}" data-back="${h(back)}">${svg(I.turn)}<span>${h(front)}</span></button>`;
  function turn(el) { const t = (el.closest("[data-side]") || view).querySelector(".tag"); if (!t) return; const back = t.classList.toggle("back"); t.classList.remove("peek"); t.querySelector(".b").inert = !back; t.querySelector(".f").toggleAttribute("aria-hidden", back); for (const b of (t.closest("[data-side]") || view).querySelectorAll("button[data-turn]")) b.lastElementChild.textContent = back ? b.dataset.back : b.dataset.front; if (back) { count("turn", { id: t.dataset.tag }); say(T("The back of the tag") + ". " + t.querySelector(".who").textContent); } }

  // ---------- pages ----------
  function todays() { const pool = L.makers.filter((m) => m.z100 && m.founders?.length && (m.craft || m.makes) && L.from[m.name]?.some((i) => i.image)).sort((a, b) => B.mix(a.name, 7) - B.mix(b.name, 7)); if (!pool.length) return L.items[0]; const m = pool[dayNo() % pool.length], l = L.from[m.name].filter((i) => i.image); return l[Math.floor(dayNo() / pool.length) % l.length]; }
  const lineOf = () => { const l = L.makers.filter((m) => m.z100 && m.only && m.only.length < 62 && L.from[m.name]?.length).sort((a, b) => B.mix(a.name, 3) - B.mix(b.name, 3)); return l[(dayNo() + skip) % l.length]; }; let skip = 0;
  const lineCard = () => { const m = lineOf(); return m ? `<q>${h(m.only)}</q><div class="row"><a class="btn" href="#/m/${m.id}">${T("Who is it?")}</a><button type="button" class="lnk" data-act="line">${T("Another one")}</button></div>` : ""; };
  function drops() { const l = L.items.filter((i) => { const r = rec(i); return r?.drop && !r.gone && r.drop.on >= ago(14); }); return rail(T("The price came down"), T("Seen by Boot, which reads every price once a day."), reach(oneEach(stir(l))), ""); }
  const counts = () => { const n = {}; for (const m of L.makers) { const s = state(m.place); if (s) n[s] = (n[s] || 0) + 1; } return n; };

  const PAGE = {
    home() {
      const it = todays(), priced = L.items.filter((i) => i.image && i.price), n = counts(), big = Math.max(...Object.values(n)), low = steps()[0], sl = L.slow.length ? L.slow[dayNo() % L.slow.length] : null, t = hi ? 1 : 0;
      return { title: T("One thing. One name."), html: `<section class="today" data-side><div class="say"><h1 tabindex="-1">${T("One thing. One name.")}</h1><p class="sub">${T("Every day, one thing made in India. Turn the tag round to see who is behind it.")}</p></div>${tag(it)}<div class="ask"><div><h3><a href="#/t/${it.gid}">${h(nice(it.name))}</a></h3><p data-p="${it.gid}">${price(it)}</p></div>${turnBtn("main", T("Who is behind it?"), T("See the front"))}</div></section>
${rail(T("Small things, under {p}", { p: show(low) }), "", reach(oneEach(stir(priced.filter((i) => i.price <= low), "a"))), ask({ u: low }))}
${sl ? `<section><div class="slow"><img src="${BOOT}art/t-${h(sl.id)}.webp" alt="" loading="lazy"><div><h2>${h(sl.t[t])}</h2><p>${h(sl.n[t])}. ${h(sl.w[t])}, ${h(sl.p[t])}.</p><a class="btn" href="#/slow">${T("Twelve things money can't hurry")}</a></div></div></section>` : ""}
${rail(T("For someone you love"), "", reach(oneEach(stir(priced.filter((i) => (i.tags || []).includes("gift") && i.price > 500 && i.price <= 2500), "b"))), ask({ g: 1 }))}
<section class="line" id="line" aria-label="${T("One maker, in one line")}">${lineCard()}</section>
<div id="drops"></div>
<section><h2>${T("Go somewhere")}</h2><div class="places">${Object.entries(n).sort((a, b) => a[0].localeCompare(b[0])).map(([s, c]) => `<a href="#/from/${encodeURIComponent(s)}" style="--s:${(Math.sqrt(c / big)).toFixed(2)}">${h(T(s))}</a>`).join("")}</div></section>
${rail(T("To wear"), "", reach(oneEach(stir(priced.filter((i) => i.category === "Clothing"), "c"))), ask({ c: "Clothing" }))}
<section class="box line"><h2>${T("Seen something somewhere else?")}</h2><p>${T("Paste its link in Boot. It reads the page for you and says what the page leaves out.")}</p><a class="btn" href="${BOOT}">${T("Open Boot")}</a></section>` }; },

    find(_, F) {
      const halal = /\bhalal\b|حلال/i.test(F.q || ""), said = hear((F.q || "").replace(/\bhalal\b|حلال/gi, " ")), q = said.text, max = Number(F.u) || said.max || 0, cats = [...new Set(L.items.map((i) => i.category))].sort((a, b) => L.items.filter((i) => i.category === b).length - L.items.filter((i) => i.category === a).length);
      const fits = (i) => (!F.c || i.category === F.c) && (!F.p || state(makerOf(i).place) === F.p) && (!F.a || sends(makerOf(i)) === "yes"), gifts = (l) => l.filter(([, i]) => (i.tags || []).includes("gift"));
      const pool = L.items.filter((i) => fits(i) && !(said.whom && B.forWhom(i) && B.forWhom(i) !== said.whom)), match = (q) => { const at = B.tokens(q).map((x) => HOMEOF[x]).filter(Boolean); return pool.map((i) => { const n = q ? B.matchScore(i, q) : 1; return [n && n + (said.whom && B.forWhom(i) ? 1 : 0) + (at.includes(i.category) ? 5 : 0), i]; }).filter(([s]) => s > 0); };
      const closest = (w) => { const strong = (i, x) => { const n = B.matchScore(i, x); return n >= 7 ? n : 0; }, plain = w.filter((x) => !LOOK.test(x)), head = plain.at(-1); if (w.length < 2 || !head || !plain.every((x) => L.items.some((i) => strong(i, x)))) return []; const near = pool.filter((i) => strong(i, head)).map((i) => [100 * w.filter((x) => strong(i, x)).length + strong(i, head) + (HOMEOF[head] === i.category ? 150 : 0), i]).sort((a, b) => b[0] - a[0] || B.mix(a[1].url, dayNo()) - B.mix(b[1].url, dayNo())); return near.length ? near : pool.filter((i) => plain.some((x) => strong(i, x))).map((i) => [1, i]); }; // "brass lamp" is a lamp first
      let hit = match(q), note = "", loose = q.replace(SOFT, " ").replace(/\s+/g, " ").trim(); if (F.g || (said.gift && !q)) hit = gifts(hit);
      if (!hit.length && q) { // nothing is exactly that: leave out the soft words, then the near relations, then whatever has most of the words
        if (loose !== q) hit = loose ? match(loose) : gifts(match(""));
        const w = B.tokens(loose || q); if (!hit.length) hit = [...new Map(w.flatMap((x) => KIN[x] || []).flatMap((x) => match(x)).map((x) => [x[1].gid, x])).values()];
        if (!hit.length) { hit = closest(w); if (hit.length) note = T("Nothing here is all of that. These come closest."); }
      }
      const few = q && !note && hit.length && hit.length < 4 ? closest(B.tokens(loose || q)).filter(([, i]) => !hit.some(([, x]) => x === i) && (!max || (i.price != null && cost(i) <= max))).sort((a, b) => b[0] - a[0]).map((x) => x[1]).slice(0, 12) : [];
      if (max && hit.length) { const ok = hit.filter(([, i]) => i.price != null && cost(i) <= max); if (ok.length) hit = ok; else { hit = hit.filter(([, i]) => i.price != null).sort((a, b) => cost(a[1]) - cost(b[1])).slice(0, 12); note = hit.length ? T("Nothing at {p} or less. The closest starts at {c}.", { p: show(max), c: show(cost(hit[0][1])) }) : ""; } }
      const p = (i) => cost(i) ?? 1e9, told = (i) => (i.gold ? i.gold[0] / i.gold[1] : 0); let l;
      if (note) l = hit.map((x) => x[1]); else if (F.s === "low") l = hit.sort((a, b) => p(a[1]) - p(b[1])).map((x) => x[1]); else if (F.s === "high") l = hit.sort((a, b) => (cost(b[1]) ?? -1) - (cost(a[1]) ?? -1)).map((x) => x[1]); else if (F.s === "told") l = hit.sort((a, b) => told(b[1]) - told(a[1])).map((x) => x[1]); else { const tier = new Map(); for (const [s, i] of hit) { const n = q ? Math.round(s) : 0; if (!tier.has(n)) tier.set(n, []); tier.get(n).push(i); } l = [...tier.keys()].sort((a, b) => b - a).flatMap((n) => reach(oneEach(stir(tier.get(n))))); } // the best match first; among equals, makers who send here, one from each
      const chip = (on, href, t) => `<a class="chip" href="${h(href)}"${on ? ' aria-current="true"' : ""} data-keep>${t}</a>`, S = Object.keys(counts()).filter((s) => L.items.some((i) => state(makerOf(i).place) === s)).sort();
      const head = F.q ? `“${h(F.q)}”` : F.c ? T(F.c) : F.g ? T("For someone you love") : F.p ? h(T(F.p)) : T("Everything"), less = Object.keys(F).some((k) => k !== "s");
      return { title: F.q || T(F.c || "Everything"), html: `<section><h1 tabindex="-1">${head}</h1><div class="filters"><div class="chips" role="group" aria-label="${T("Shelf")}">${chip(!F.c, ask(F, { c: "" }), T("All"))}${cats.map((c) => chip(F.c === c, ask(F, { c }), T(c))).join("")}</div><div class="chips" role="group" aria-label="${T("Price")}">${chip(!F.u, ask(F, { u: "" }), T("Any price"))}${steps().map((b) => chip(Number(F.u) === b, ask(F, { u: b }), T("Under {p}", { p: show(b) }))).join("")}${chip(!!F.g, ask(F, { g: F.g ? "" : 1 }), T("Gifts"))}${away() ? chip(!!F.a, ask(F, { a: F.a ? "" : 1 }), T("Sends abroad")) : ""}</div>
<div class="row between"><p class="sub" role="status">${l.length === 1 ? T("1 thing") : T("{n} things", { n: l.length })}${less ? ` · <a href="#/find" data-keep>${T("Clear all")}</a>` : ""}</p><div class="picks"><label class="sr" for="pl">${T("Place")}</label><select class="pickr" id="pl" data-set="p"><option value="">${T("Any place")}</option>${S.map((s) => `<option value="${h(s)}"${F.p === s ? " selected" : ""}>${h(T(s))}</option>`).join("")}</select><label class="sr" for="so">${T("Order")}</label><select class="pickr" id="so" data-set="s">${[["", "Mixed"], ["low", "Lowest price first"], ["high", "Highest price first"], ["told", "Pages that tell you most"]].map(([v, t]) => `<option value="${v}"${(F.s || "") === v ? " selected" : ""}>${T(t)}</option>`).join("")}</select></div></div></div>
${halal ? `<p class="info" style="margin-top:16px">${T("We have not checked anything here for a halal mark. Ask the maker before you buy food or skincare.")}</p>` : ""}${note ? `<p class="info" style="margin-top:16px">${note}</p>` : ""}${l.length ? `<ul class="grid">${l.slice(0, shown).map(card).join("")}</ul>${l.length > shown ? `<div style="margin-top:26px"><button type="button" class="btn" data-act="more">${T("Show more")}</button></div>` : ""}` : `<div class="empty"><h2>${T("We don't have that yet")}</h2><p>${T("Try one plain word, such as sari, lamp or tea.")}</p><div class="row">${less ? `<a class="btn main" href="#/find">${T("See everything")}</a>` : ""}<a class="btn" href="#/makers">${T("Look through the makers")}</a></div></div>`}</section>${rail(T("Close to that"), "", few, "")}` };
    },

    t(id) {
      const it = L.id[id]; if (!it) return PAGE.lost();
      const m = makerOf(it), o = own(it), r = rec(it), g = it.gold, miss = lacks(it), sim = B.similar(it, L.items, { others: 8, cheaper: 4 }), more = (L.from[it.brand] || []).filter((x) => x !== it).slice(0, 8), a = m.id && L.far[m.id], wanted = marks().includes(it.gid), gone = it.gone || r?.gone;
      const send = !away() ? "" : a?.[0] === "yes" ? `<p class="info">${T("{b} says it sends abroad.", { b: h(it.brand) })}${a[3]?.includes(to) ? " " + T("It names {c}.", { c: there() }) : ""} ${quote(a)} <a href="${h(a[2])}" target="_blank" rel="noopener">${T("Read it on their page")}</a></p>` : a?.[0] === "no" ? `<p class="warnb">${T("{b} sends only within India for now.", { b: h(it.brand) })} <a href="${h(a[2])}" target="_blank" rel="noopener">${T("Read it on their page")}</a></p>` : `<p class="info">${T("Ask {b} whether it sends to {c} before you pay.", { b: h(it.brand), c: to === "XX" ? T("your country") : there() })}</p>`;
      return { title: nice(it.name), html: `<section class="pd" data-side><div class="left">${tag(it, turnBtn("pill", T("Turn it round"), T("See the front")))}</div><div class="right"><div><p class="sub">${m.id ? `<a href="#/m/${m.id}">${h(it.brand)}</a>` : h(it.brand)}${m.place ? `, ${h(m.place)}` : ""}</p><h1 tabindex="-1" style="margin-top:4px">${h(nice(it.name))}</h1></div>
<div data-p="${it.gid}" data-big="1">${bigPrice(it)}</div>
<div class="acts">${gone ? "" : outLink(it)}<div class="row"><button type="button" class="btn" data-save="${it.gid}" aria-pressed="${isSaved(it)}">${svg(I.heart)}<span>${isSaved(it) ? T("Saved") : T("Save")}</span></button><button type="button" class="btn" data-share="${it.gid}">${svg(I.share)}${T("Share")}</button></div><p class="sub sm">${T("You pay {b}, in their own shop. We earn nothing from it.", { b: h(it.brand) })} ${T("Price read on {d}.", { d: day(r?.seen || it.seen) })} ${T("Postage may be extra.")}</p></div>
${o?.warn?.some((w) => /pregnan/i.test(w)) ? `<p class="warnb">${h(o.warn.find((w) => /pregnan/i.test(w)))}</p>` : ""}${send}
${g ? `<div class="box"><h2 style="font-size:1.25rem">${T("What their page tells you")}</h2><p>${T("{a} of the {b} things a page should", { a: g[0], b: g[1] })}</p><div class="meter" aria-hidden="true"><i style="width:${Math.round(100 * g[0] / g[1])}%"></i></div>${miss.length ? `<p class="sub">${T("Not there: {l}.", { l: h(miss.slice(0, 5).join(", ")) })}${miss.length > 5 ? " " + T("And {n} more.", { n: miss.length - 5 }) : ""}</p>` : ""}<div class="row"><a class="lnk" href="${BOOT}guides/${it.gid}.html">${T("See all the checks in Boot")}</a></div><p class="sub sm">${T("This is about the page, not about how good the thing is.")}</p></div>` : `<p><a class="lnk" href="${BOOT}?url=${encodeURIComponent(it.url.split("?")[0])}">${T("Check this page with Boot")}</a></p>`}
<div class="box" id="want">${wantBox(it.gid, wanted)}</div></div></section>
${m.story ? `<section class="line"><q>${h(m.only || m.story)}</q>${m.only ? `<p style="max-width:44ch">${h(m.story)}</p>` : ""}<a class="btn" href="#/m/${m.id}">${T("Meet {b}", { b: h(it.brand) })}</a></section>` : ""}
${sim.cheaper.length ? rail(T("Something like it, for less"), "", [...sim.cheaper, ...sim.others.filter((x) => x.price != null && it.price != null && x.price < it.price && !sim.cheaper.includes(x))], "") : ""}${rail(T("Like this, from other makers"), "", reach(sim.others), "")}${more.length >= 4 ? rail(T("More from {b}", { b: h(it.brand) }), "", more, "#/m/" + m.id) : ""}` };
    },

    makers(_, F) {
      const n = counts(), l = L.makers.filter((m) => (!F.p || state(m.place) === F.p) && (!F.c || m.category === F.c) && (!F.q || [m.name, m.makes, m.craft, m.place, m.story, ...(m.founders || [])].join(" ").toLowerCase().includes(F.q.toLowerCase().trim()))).sort((a, b) => a.name.localeCompare(b.name)), cats = [...new Set(L.makers.map((m) => m.category))].sort();
      const sel = (id, k, label, any, opts, v) => `<label class="sr" for="${id}">${T(label)}</label><select class="pickr" id="${id}" data-set="${k}"><option value="">${T(any)}</option>${opts.map((x) => `<option value="${h(x)}"${v === x ? " selected" : ""}>${h(T(x))}</option>`).join("")}</select>`;
      return { title: T("The makers"), html: `<section><h1 tabindex="-1">${T("The makers")}</h1><p class="sub" style="margin-top:8px;max-width:46ch">${T("{n} brands, workshops and guides across India. No one pays to be here.", { n: L.makers.length })}</p><div class="picks" style="margin-top:16px">${sel("mp", "p", "Place", "Any place", Object.keys(n).sort(), F.p)}${sel("mc", "c", "Shelf", "Everything", cats, F.c)}<label class="sr" for="mq">${T("A name or a craft")}</label><input class="pickr" id="mq" data-set="q" type="search" maxlength="60" value="${h(F.q || "")}" placeholder="${T("A name or a craft")}" style="flex:1 1 11rem"></div>
<p class="sub" role="status" style="margin-top:14px">${l.length === 1 ? T("1 maker") : T("{n} makers", { n: l.length })}</p>${l.length ? `<ul class="list">${l.map((m) => `<li><a class="mk" href="#/m/${m.id}"><b>${h(m.name)}</b><span class="sub">${h([m.place, T(m.category)].filter(Boolean).join(" · "))}</span><i>${h(m.only || m.makes)}</i></a></li>`).join("")}</ul>` : `<div class="empty"><h2>${T("No one by that name yet")}</h2><a class="btn main" href="#/makers">${T("See all the makers")}</a></div>`}</section>` };
    },

    m(id) {
      const m = L.mk[id]; if (!m) return PAGE.lost(); const l = L.from[m.name] || [], a = L.far[m.id], u = shop(m.url), row = (k, v) => (v ? `<div><dt>${T(k)}</dt><dd>${v}</dd></div>` : "");
      return { title: m.name, html: `<section class="mkp"><div class="mkpic">${l[0] ? `<a href="#/t/${l[0].gid}">${pic(l.find((i) => i.image) || l[0], 900, nice((l.find((i) => i.image) || l[0]).name), true)}</a>` : `<img src="${swatch(m.category)}" alt="">`}</div><div class="stack" style="gap:20px"><div><p class="sub">${h([m.place, m.founded && T("since {y}", { y: m.founded })].filter(Boolean).join(", "))}</p><h1 tabindex="-1" style="margin-top:4px">${h(m.name)}</h1></div>${m.only ? `<p class="big">${h(m.only)}</p>` : ""}${m.story && m.story !== m.only ? `<p style="max-width:56ch;font-size:1.15rem">${h(m.story)}</p>` : ""}
<dl class="tell">${row("Started by", h((m.founders || []).join(", ")))}${row("Makes", h(m.makes))}${row("Craft", h(m.craft))}${row("Owned by", h(m.owner || ""))}${row("With Zeroing", h(m.linked || ""))}${row("Sends abroad", a ? (a[0] === "yes" ? `${T("Yes, says their page.")} ${quote(a)} <a href="${h(a[2])}" target="_blank" rel="noopener">${T("Read it")}</a>` : a[0] === "no" ? `${T("No, only within India.")} <a href="${h(a[2])}" target="_blank" rel="noopener">${T("Read it")}</a>` : "") : "")}${row("Read more", (m.sources || []).slice(0, 4).map((s, i) => { let n = ""; try { n = new URL(s).hostname.replace(/^www\./, ""); } catch { return ""; } return `<a href="${h(s)}" target="_blank" rel="noopener">${h(n)}</a>`; }).filter(Boolean).join(", "))}</dl>
<div class="row">${u ? `<a class="btn main" href="${h(u)}" target="_blank" rel="noopener" data-visit="${h(m.id)}">${h(T("Visit {b}", { b: m.name }))}${svg(I.out)}</a>` : ""}<button type="button" class="btn" data-sharem="${h(m.id)}">${svg(I.share)}${T("Share")}</button></div></div></section>
${l.length ? `<section><h2>${T("From {b}", { b: h(m.name) })}</h2><ul class="grid">${l.map(card).join("")}</ul></section>` : ""}` };
    },

    from(s) {
      const ms = L.makers.filter((m) => state(m.place) === s).sort((a, b) => a.name.localeCompare(b.name)); if (!ms.length) return PAGE.lost(); const things = oneEach(stir(L.items.filter((i) => state(makerOf(i).place) === s)));
      return { title: T(s), html: `<section><h1 tabindex="-1" class="big" style="font-style:italic">${h(T(s))}</h1><ul class="list">${ms.map((m) => `<li><a class="mk" href="#/m/${m.id}"><b>${h(m.name)}</b><span class="sub">${h([m.place.split(",")[0] !== s ? m.place.split(",").slice(0, -1).join(",") : "", T(m.category)].filter(Boolean).join(" · "))}</span><i>${h(m.only || m.makes)}</i></a></li>`).join("")}</ul></section>${things.length ? `<section><div class="hd"><h2>${T("Things from here")}</h2>${things.length > 12 ? `<a class="lnk" href="${h(ask({ p: s }))}">${T("See all")}</a>` : ""}</div><ul class="grid">${things.slice(0, 12).map(card).join("")}</ul></section>` : ""}` };
    },

    saved() {
      const a = saved(), row = (s) => { const it = L.items.find((i) => key(i.url) === s.k), r = window.BootPrices?.get(s.url), now = r?.price ?? it?.price, was = s.price, u = shop(s.url), d = now && was ? now - was : 0; return `<li class="kept"><span class="im">${it ? pic(it, 200) : ""}</span><div><h3>${it ? `<a href="#/t/${it.gid}">${h(nice(it.name))}</a>` : h(nice(s.name))}</h3><p class="sub sm">${h(s.brand)}</p><p class="num">${r?.gone ? `<span class="sub">${T("No longer in their shop")}</span>` : now ? `<b>${show(now)}</b>${d ? ` <span class="sub">${T("was {p} when you saved it", { p: show(was) })}</span>` : ""}` : ""}</p></div><div class="row">${u ? `<a class="lnk" href="${h(u)}" target="_blank" rel="noopener"${it ? ` data-buy="${it.gid}"` : ""}>${h(T("Buy from {b}", { b: s.brand }))}</a>` : ""}<button type="button" class="lnk sub" data-drop="${h(s.k)}">${T("Take off")}<span class="sr">: ${h(nice(s.name))}</span></button></div></li>`; };
      return { title: T("Saved"), html: `<section><h1 tabindex="-1">${T("Saved")}</h1>${a.length ? `<p class="sub" style="margin-top:8px">${T("Kept on this phone. Boot shows the same list.")}</p><ul class="list">${a.map(row).join("")}</ul><div class="row" style="margin-top:20px"><button type="button" class="btn" data-act="sharelist">${svg(I.share)}${T("Send this list to someone")}</button></div>` : `<div class="empty"><p>${T("Tap the heart on anything you like. It waits here, with its price.")}</p><a class="btn main" href="#/find">${T("Look around")}</a></div>`}</section>` };
    },

    slow(id) {
      const t = hi ? 1 : 0, x = id && L.slow.find((s) => s.id === id);
      if (!x) return { title: T("Twelve things money can't hurry"), html: `<section><h1 tabindex="-1" class="big">${T("Twelve things money can't hurry")}</h1><p class="sub" style="margin-top:12px;max-width:44ch">${T("Each one is named by how long it takes, and by the person who makes it.")}</p><ul class="slows">${L.slow.map((s) => `<li><a href="#/slow/${h(s.id)}"><img src="${BOOT}art/t-${h(s.id)}-s.webp" alt="" loading="lazy" width="400" height="500"><b>${h(s.t[t])}</b><span>${h(s.n[t])}</span><span class="sub sm">${h(s.w[t])}, ${h(s.p[t])}</span></a></li>`).join("")}</ul></section>` };
      const i = L.slow.indexOf(x), nx = L.slow[(i + 1) % L.slow.length];
      return { title: x.n[t], html: `<section class="slowp"><img src="${BOOT}art/t-${h(x.id)}.webp" alt="${h(T("A drawing of {n}", { n: x.n[t] }))}" width="1200" height="1500"><div class="stack" style="gap:18px"><h1 tabindex="-1" class="big">${h(x.t[t])}</h1><p style="font-size:1.2rem"><b>${h(x.n[t])}</b><br>${h(x.w[t])}, ${h(x.p[t])}${x.h?.[t] ? `<br><span class="sub">${h(x.h[t])}</span>` : ""}</p><p>${h(x.s[t])}</p><dl class="tell">${x.m?.[t] ? `<div><dt>${T("What people pay")}</dt><dd>${h(x.m[t])}</dd></div>` : ""}<div><dt>${T("Where to find it")}</dt><dd>${h(x.f[t])}</dd></div><div><dt>${T("Read more")}</dt><dd>${x.src.map(([n, u]) => `<a href="${h(u)}" target="_blank" rel="noopener">${h(n)}</a>`).join(", ")}</dd></div></dl><div class="row"><a class="btn" href="#/slow/${h(nx.id)}">${T("Next")}: ${h(nx.t[t].toLowerCase())}</a><a class="lnk" href="#/slow">${T("All twelve")}</a></div></div></section>` };
    },

    how() {
      const ios = /iP(hone|ad|od)/.test(navigator.userAgent), here = matchMedia("(display-mode: standalone)").matches || navigator.standalone;
      return { title: T("How it works"), html: `<section><h1 tabindex="-1">${T("How it works")}</h1><ol class="steps"><li><b>${T("Find a thing")}</b><p class="sub">${T("Ask the way you talk: a gift for my mother under 1000.")}</p></li><li><b>${T("Turn the tag round")}</b><p class="sub">${T("The back says who is behind it, where it comes from, and what the shop's page leaves out.")}</p></li><li><b>${T("Buy from the maker")}</b><p class="sub">${T("The button opens their own shop. You pay them, and they send it to you.")}</p></li></ol></section>
<section class="stack"><details><summary>${T("Can I pay here?")}</summary><div><p>${T("Not yet. You pay in each maker's own shop. Paying here, for several makers in one go, comes later, once payments, delivery and returns are properly in place.")}</p><p>${T("Tap “I'd buy this here” on anything you want. It tells us which makers to start with.")}</p></div></details>
<details><summary>${T("Who can be here?")}</summary><div><p>${T("Brands, workshops and guides whose things are made in India. No one pays to be listed, and the order is mixed every day.")}</p><p><a href="../join.html">${T("Make something? Ask to be listed")}</a></p></div></details>
<details><summary>${T("Where do the facts come from?")}</summary><div><p>${T("From each maker's own page, their pack, and published interviews. Prices are read once a day. If something is wrong, tell us and we will fix it.")}</p><p><a href="${BOOT}help.html">${T("Tell us about a mistake")}</a></p></div></details>
<details><summary>${T("What do you keep about me?")}</summary><div><p>${T("No account, no name, no address. Your saved list stays on this phone. What you type in the search stays here too. We count which things people open and buy, not who they are.")}</p><p><a href="../legal.html">${T("Privacy and terms")}</a></p></div></details>
<details><summary>${T("What is Boot?")}</summary><div><p>${T("Our free checker. Zeroing is where you find and buy. Boot is how you check: paste any product link, from any shop, and it says what the page leaves out.")}</p><p><a href="${BOOT}">${T("Open Boot")}</a></p></div></details>
<details><summary>${T("How do you work out prices in my money?")}</summary><div><p>${T("They are close, not exact. Your bank or the shop decides the final amount.")} <a href="https://www.exchangerate-api.com" target="_blank" rel="noopener">Rates By Exchange Rate API</a></p></div></details></section>
${here ? "" : `<section class="box"><h2>${T("Keep it on your phone")}</h2><p>${ios ? T("In Safari, tap Share, then Add to Home Screen.") : T("It opens like an app, and it takes almost no space.")}</p>${ios ? "" : `<div><button type="button" class="btn main" data-act="install">${T("Add Zeroing")}</button></div>`}</section>`}` };
    },

    lost: () => ({ title: T("Not here"), html: `<div class="empty"><h1 tabindex="-1">${T("It isn't here any more")}</h1><p>${T("The maker may have taken it down, or the link is broken.")}</p><a class="btn main" href="#/find">${T("See everything")}</a></div>` }),
  };

  function bigPrice(it) {
    const r = rec(it), n = cost(it); if (r?.gone || it.gone) return `<p class="warnb">${T("No longer in their shop")}</p>`; if (n == null) return `<p class="price"><small>${T("Price on their page")}</small></p>`;
    const up = it.from || r?.many, l = away() && near(n), mrp = r ? r.mrp : it.mrp, low = r && r.low < n ? r.low : 0, p = l ? T("about {p}", { p: l }) : rs(n);
    return `<p class="price num">${up ? T("from {p}", { p }) : p}${l ? ` <small>${rs(n)}</small>` : ""}${mrp > n ? ` <s class="sub">${T("MRP")} ${rs(mrp)}</s>` : ""}</p>${low ? `<p class="sub sm">${T("Lowest we have seen in 30 days: {p}.", { p: show(low) })}</p>` : ""}`;
  }
  const show = (n) => (away() && near(n) ? near(n) : rs(n));
  const wantBox = (id, on, n) => (on ? `<p role="status"><b>${n >= 5 ? T("Counted. {n} people would buy this here.", { n }) : T("Counted. Thank you.")}</b><br><span class="sub">${T("The more people ask, the sooner we ask the maker.")}</span></p>` : `<h2 style="font-size:1.25rem">${T("Would you rather pay here?")}</h2><p class="sub">${T("One day you will, for several makers in one go. Tell us which to start with.")}</p><div><button type="button" class="btn sml" data-want="${id}">${T("I'd buy this here")}</button></div>`);

  // Everyday words from Malaysia, Indonesia, the Philippines, Vietnam and Thailand, so people there can ask in their own language
  const FAR = { tea: "teh|tsaa|trà|ชา", coffee: "kopi|kape|cà phê|ca phe|กาแฟ", honey: "madu|pulot|mật ong|mat ong|น้ำผึ้ง", chocolate: "coklat|cokelat|tsokolate|sô cô la|ช็อกโกแลต", soap: "sabon|xà phòng|xa phong|สบู่", gift: "hadiah|kado|regalo|quà tặng|quà|qua tang|ของขวัญ", bag: "beg|tas|túi|กระเป๋า", scarf: "selendang|syal|khăn choàng|khăn|ผ้าพันคอ", candle: "lilin|kandila|nến|เทียน", lamp: "lampu|lampara|đèn|โคมไฟ", toy: "mainan|laruan|đồ chơi|ของเล่น", notebook: "buku nota|buku catatan|kuwaderno|sổ tay|สมุด", book: "buku|libro|aklat|sách|หนังสือ", clothing: "baju|pakaian|damit|quần áo|เสื้อผ้า", fabric: "kain|tela|vải|ผ้า", turmeric: "kunyit|luyang dilaw|nghệ|ขมิ้น", spice: "rempah|bumbu|pampalasa|gia vị|เครื่องเทศ", perfume: "minyak wangi|parfum|pabango|nước hoa|nuoc hoa|น้ำหอม", oil: "minyak|langis|dầu|น้ำมัน", sandals: "selipar|tsinelas|dép|รองเท้าแตะ", shoes: "kasut|sepatu|sapatos|giày|รองเท้า", earring: "anting-anting|anting|hikaw|bông tai|ต่างหู", necklace: "kalung|kuwintas|vòng cổ|สร้อยคอ", sari: "ส่าหรี", cup: "cawan|cangkir|tasa|cốc|ถ้วย", plate: "pinggan|piring|plato|đĩa|จาน", mother: "ibu|nanay|mẹ|แม่", father: "ayah|bapak|bapa|tatay|bố|พ่อ", under: "di bawah|bawah|dưới|ไม่เกิน|ต่ำกว่า", "for": "untuk|para kay|para sa|สำหรับ", cheap: "murah|mura|rẻ|ราคาถูก", leather: "kulit|balat|da thuộc|หนัง", silk: "sutera|sutra|seda|lụa|ผ้าไหม|ไหม", cotton: "kapas|katun|koton|ผ้าฝ้าย|ฝ้าย", wooden: "kayu|kahoy|gỗ|ไม้", brass: "kuningan|tanso|ทองเหลือง", handmade: "buatan tangan|gawang kamay|thủ công|ทำมือ", paper: "kertas|papel|giấy|กระดาษ", cushion: "bantal|unan|gối|หมอน", towel: "tuala|handuk|tuwalya|khăn tắm|ผ้าเช็ดตัว", dress: "gaun|bestida|đầm|váy|ชุดเดรส", shirt: "kemeja|áo sơ mi|เสื้อเชิ้ต", sunglasses: "cermin mata hitam|kacamata hitam|kính râm|แว่นกันแดด", snack: "kudapan|camilan|meryenda|ขนม", rice: "beras|bigas|gạo|ข้าว" };
  const FARLIST = Object.entries(FAR).flatMap(([en, l]) => l.split("|").map((w) => [w.normalize("NFC"), en])).sort((x, y) => y[0].length - x[0].length).map(([w, en]) => [/[\u0E00-\u0E7F]/.test(w) ? new RegExp(w, "g") : new RegExp(`(^|[^\\p{L}])${w}(?=$|[^\\p{L}])`, "giu"), en]);
  const local = (t) => { let x = t.normalize("NFC"); for (const [re, en] of FARLIST) x = re.global && !re.flags.includes("i") ? x.replace(re, ` ${en} `) : x.replace(re, (m, a) => `${a}${en}`); return x.replace(/\s+/g, " ").trim(); };
  // People type the way they talk. Budgets in their own money become rupees first.
  function hear(raw) { const sym = { "s$": "SGD", sgd: "SGD", rm: "MYR", myr: "MYR", "₱": "PHP", php: "PHP", "฿": "THB", thb: "THB", "us$": "USD", usd: "USD" }, num = (n) => parseFloat(n.replace(/,/g, "")), cur = PLACES[to][1]; let t = local(String(raw).slice(0, 200)).replace(/(us\$|s\$|usd|sgd|rm|myr|₱|php|฿|thb)\s*([\d,.]+)/gi, (m, c, n) => { const r = rates[sym[c.toLowerCase()]]; return r && num(n) ? "₹" + Math.round(num(n) / r) : m; });
    if (cur !== "INR" && rates[cur]) t = t.replace(/((?:under|below|less than|within|up ?to|max)\s*)\$?\s*(₹?)([\d,.]+)(?!\s*(?:rs|rupees|inr))/gi, (m, a, r, n) => (r || !num(n) ? m : `${a}₹${Math.round(num(n) / rates[cur])}`)); return B.ask(t); }

  const SOFT = /(^|\s)(handmade|hand made|handcrafted|indian|india|diwali|deepavali|christmas|eid|hari raya|new year|rakhi|raksha bandhan|onam|pongal|holi|wedding|housewarming|traditional|ethnic|authentic|original|premium|luxury|latest|new|set|pack|box)(?=\s|$)/gi;
  const LOOK = /^(red|blue|green|yellow|orange|black|white|pink|maroon|purple|brown|beige|grey|gray|gold|golden|silver|navy|big|small|large|mini|cute|soft|light|heavy|thin|warm|plain|simple|organic|natural|vegan|pure|fresh|men|women|kid|filter|instant|ground|roasted|scented|printed|woven|embroidered)$/;
  const HOMEOF = { kajal: "Skincare", kohl: "Skincare", lip: "Skincare", serum: "Skincare", sunscreen: "Skincare", coffee: "Food", tea: "Food", chai: "Food", honey: "Food", chocolate: "Food", ghee: "Food", turmeric: "Food", haldi: "Food", soap: "Hair and body", sabun: "Hair and body", oil: "Hair and body" }; // "coffee" is the drink before it is a colour
  const KIN = { jewellery: ["earring", "necklace", "bangle"], jewelry: ["earring", "necklace", "bangle"], ornament: ["earring", "necklace"], ring: ["earring"], bedsheet: ["duvet", "quilt", "cushion"], bedding: ["duvet", "quilt", "cushion"], blanket: ["quilt", "duvet"], kolhapuri: ["sandal"], heel: ["sandal", "shoe"], sweater: ["jacket", "shawl"], cardigan: ["jacket"], makeup: ["lip", "kajal"], lipstick: ["lip"], sweet: ["chocolate"], cooky: ["snack"], biscuit: ["snack"], decor: ["vase", "lamp", "candle"], kitchen: ["cookware", "bowl", "plate"], crockery: ["plate", "bowl", "mug"], dress: ["kurta"], coat: ["jacket"], purse: ["wallet", "bag"], handbag: ["bag"], backpack: ["bag"], planter: ["vase"], idol: ["brass"], statue: ["brass"], ayurveda: ["skincare", "oil"], ayurvedic: ["skincare", "oil"], essential: ["oil"], moisturizer: ["cream"], facial: ["skincare"] };

  // ---------- moving about ----------
  let shown = 24, at = "", first = true; const spot = new Map();
  const parse = () => { const [path, qs] = location.hash.replace(/^#\/?/, "").split("?"), [name, ...rest] = path.split("/"); let id = ""; try { id = decodeURIComponent(rest.join("/")); } catch { id = ""; } return { name: name || "home", id, F: Object.fromEntries([...new URLSearchParams(qs || "")].map(([k, v]) => [k, v.slice(0, 200)]).filter(([k, v]) => v && ["q", "c", "u", "p", "g", "a", "s"].includes(k))) }; };
  const TABS = [["home", "#/", "Today", I.home], ["find", "#/find", "Look around", I.look], ["makers", "#/makers", "Makers", I.hands], ["saved", "#/saved", "Saved", I.heart], ["", BOOT, "Boot", I.check]];
  function frame(name) {
    const on = { t: "find", m: "makers", from: "makers", slow: "home" }[name] || name, n = saved().length;
    $("tabs").innerHTML = TABS.map(([k, u, t, d]) => `<a href="${u}"${k && k === on ? ' aria-current="page"' : ""}>${svg(d)}<span>${T(t)}</span>${k === "saved" && n ? `<span class="cnt">${n}</span>` : ""}</a>`).join("");
    $("to").innerHTML = Object.entries(PLACES).map(([k, [t]]) => `<option value="${k}"${k === to ? " selected" : ""}>${T(t)}</option>`).join(""); $("to").previousElementSibling.textContent = T("Where are you?");
    $("q").placeholder = T("A sari, tea, a gift under {p}", { p: away() ? show(steps()[1]) : "1000" }); $("q").setAttribute("aria-label", T("Look for something")); $("clr").setAttribute("aria-label", T("Clear the search")); $("skip").textContent = T("Go to the page");
    $("foot").innerHTML = `<nav aria-label="${T("More")}"><a class="lnk" href="#/how">${T("How it works")}</a><a class="lnk" href="${BOOT}help.html">${T("Get help")}</a><a class="lnk" href="../legal.html">${T("Privacy and terms")}</a><a class="lnk" href="../index.html">zeroingnow.com</a><button type="button" class="lnk" data-act="lang" lang="${hi ? "en" : "hi"}">${hi ? "English" : "हिन्दी"}</button></nav><p>${T("Pictures and prices belong to each shop, and open there. Prices are read once a day.")}</p>`;
    const e = $("early"), soon = Date.now() < OPENS && !args.has("open"); e.hidden = !soon; if (soon) e.textContent = T("An early look. Zeroing opens for everyone on 1 January.");
    document.documentElement.lang = hi ? "hi" : "en";
  }
  function draw({ keep = false, back = null } = {}) {
    const { name, id, F } = parse(), here = location.hash; if (here.split("?")[0] !== at.split("?")[0]) shown = 24; if (!L) return; at = here;
    const page = Object.hasOwn(PAGE, name) && name !== "lost" ? PAGE[name](id, F) : PAGE.lost();
    frame(name); view.innerHTML = page.html; document.title = page.title + " · Zeroing"; if (name === "find" || document.activeElement !== $("q")) $("q").value = name === "find" ? F.q || "" : ""; $("clr").hidden = !$("q").value;
    if (name === "home" && window.BootPrices) $("drops").innerHTML = drops();
    if (back != null) scrollTo(0, back); else if (!keep) { scrollTo(0, 0); if (!first) view.querySelector("h1")?.focus({ preventScroll: true }); }
    if (!keep && back == null) { const t = view.querySelector(".tag"); if (t && !matchMedia("(prefers-reduced-motion: reduce)").matches) setTimeout(() => !t.classList.contains("back") && t.classList.add("peek"), 1100); count("page", { page: name, to, lang: hi ? "hi" : "en", ...(name === "t" || name === "m" ? { id } : {}) }); }
    first = false;
  }
  history.scrollRestoration = "manual"; let k = history.state?.k || String(Math.random()); history.replaceState({ k }, ""); let hush = 0;
  addEventListener("scroll", () => { if (!hush) hush = setTimeout(() => { hush = 0; spot.set(k, scrollY); }, 120); }, { passive: true });
  addEventListener("popstate", (e) => { const known = e.state?.k; k = known || String(Math.random()); if (!known) history.replaceState({ k }, ""); if (location.hash === "#view") return; const keep = !known && stay; stay = false; draw(known ? { back: spot.get(k) || 0 } : { keep }); });
  let stay = false; const go = (u, keep = false) => { if (u === location.hash) return draw({ keep }); stay = keep; location.hash = u; };

  // ---------- doing things ----------
  let tt; function toast(t) { const e = $("toast"); e.textContent = t; e.classList.add("on"); clearTimeout(tt); tt = setTimeout(() => e.classList.remove("on"), 3200); }
  const say = (t) => { $("toast").textContent = t; };
  function sheet(html) { const d = $("sheet"); d.innerHTML = html + `<button type="button" class="btn" data-act="close" style="margin-top:10px">${T("Close")}</button>`; if (d.showModal) d.showModal(); else d.setAttribute("open", ""); }
  async function share(title, text, url) { count("share", {}); if (navigator.share) { try { await navigator.share({ title, text, url }); } catch { /* they changed their mind */ } return; }
    sheet(`<h2 id="sheet-h">${T("Share")}</h2><p class="sub" style="margin:8px 0 14px">${h(title)}</p><div class="stack"><a class="btn main" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(text + " " + url)}">WhatsApp</a><a class="btn" href="mailto:?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(text + "\n" + url)}">${T("Email")}</a><button type="button" class="btn" data-copy="${h(url)}">${T("Copy the link")}</button></div>`); }
  async function want(id, b) { b.disabled = true; let n = 0; try { const r = await fetch(ENGINE + "/api/want", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ item: id, to }), signal: AbortSignal.timeout ? AbortSignal.timeout(12000) : undefined }).then((x) => x.json()); if (r.error) throw new Error(r.error); n = r.n || 0; } catch { b.disabled = false; return toast(T("That didn't go through. Try again in a minute.")); } disk.set("zeroing:want", [...new Set([id, ...marks()])].slice(0, 300)); count("want", { id, to }); const w = $("want"); if (w) w.innerHTML = wantBox(id, true, n); }
  let installer = null; addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); installer = e; });

  document.addEventListener("click", (e) => {
    const b = e.target.closest?.("[data-turn],[data-save],[data-share],[data-sharem],[data-want],[data-drop],[data-act],[data-copy],[data-buy],[data-visit],[data-keep],#skip,#clr"); if (!b) return; const d = b.dataset;
    if (b.id === "skip") { e.preventDefault(); const x = view.querySelector("h1") || view; x.focus(); return; }
    if (b.id === "clr") { $("q").value = ""; b.hidden = true; $("q").focus(); return; }
    if ("turn" in d) return turn(b);
    if (d.save) { const it = L.id[d.save], on = save(it); for (const x of document.querySelectorAll(`[data-save="${d.save}"]`)) { x.setAttribute("aria-pressed", on); const s = x.querySelector("span"); if (s) s.textContent = on ? T("Saved") : T("Save"); } return frame(parse().name); }
    if (d.share) { const it = L.id[d.share], m = makerOf(it); return share(nice(it.name), T("{n}, from {b}.", { n: nice(it.name), b: it.brand + (m.place ? ", " + m.place : "") }), `${HOME}app/t/${it.gid}.html`); }
    if (d.sharem) { const m = L.mk[d.sharem]; return share(m.name, `${m.name}. ${m.only || m.makes}`, `${HOME}boot/brands/${m.id}.html`); }
    if (d.want) return want(d.want, b);
    if (d.drop) { disk.set("boot:saved", saved().filter((s) => s.k !== d.drop)); draw({ keep: true }); toast(T("Taken off your list")); view.querySelector("h1").focus({ preventScroll: true }); return; }
    if (d.copy) { navigator.clipboard?.writeText(d.copy).then(() => toast(T("Link copied")), () => toast(d.copy)); return; }
    if (d.buy) return count("buy", { id: d.buy, brand: L.id[d.buy]?.brand, to }); if (d.visit) return count("visit", { id: d.visit, to });
    if ("keep" in d && b.tagName === "A" && !e.metaKey && !e.ctrlKey) { e.preventDefault(); const y = scrollY; go(b.getAttribute("href"), true); scrollTo(0, Math.min(y, scrollY)); const same = [...view.querySelectorAll("[data-keep]")].find((x) => x.textContent === b.textContent); same?.focus({ preventScroll: true }); same?.scrollIntoView({ block: "nearest", inline: "nearest" }); return; }
    if (d.act === "more") { const n = shown; shown += 24; draw({ keep: true }); view.querySelectorAll(".grid .pc a")[n]?.focus({ preventScroll: true }); return; }
    if (d.act === "line") { skip++; $("line").innerHTML = lineCard(); $("line").querySelector("button")?.focus({ preventScroll: true }); return; }
    if (d.act === "close") return $("sheet").close?.();
    if (d.act === "lang") { hi = !hi; word.set("z:lang", hi ? "hi" : "en"); count("lang", { hi }); if (hi && !window.ZHI) return; return draw({ keep: true }); }
    if (d.act === "sharelist") { const a = saved().slice(0, 12); return share(T("Things I like"), a.map((s) => { const it = L.items.find((i) => key(i.url) === s.k); return `${nice(s.name)}, ${s.brand}: ${it ? `${HOME}app/t/${it.gid}.html` : s.url}`; }).join("\n"), `${HOME}app/`); }
    if (d.act === "install") { if (installer) { installer.prompt(); installer = null; return; } return sheet(`<h2 id="sheet-h">${T("Keep it on your phone")}</h2><p style="margin:10px 0 14px">${T("Open your browser's menu, then choose Install or Add to Home screen.")}</p>`); }
    if (d.act === "again") return start();
  });
  document.addEventListener("change", (e) => { const s = e.target; if (s.id === "to") { to = s.value; word.set("zeroing:to", to); count("place", { to }); return draw({ keep: true }); } if (s.dataset?.set) { const { name, F } = parse(), id = s.id, p = new URLSearchParams(); for (const [a, v] of Object.entries({ ...F, [s.dataset.set]: s.value.trim() })) if (v) p.set(a, v); go(`#/${name}${p.toString() ? "?" + p : ""}`, true); setTimeout(() => $(id)?.focus({ preventScroll: true }), 0); } });
  $("find").addEventListener("submit", (e) => { e.preventDefault(); const q = $("q").value.trim(); $("q").blur(); go(q ? ask({ q }) : "#/find"); if (q) count("search", { found: view.querySelectorAll(".grid .pc").length > 0 }); });
  $("q").addEventListener("input", () => { $("clr").hidden = !$("q").value; });
  $("sheet").addEventListener("click", (e) => { if (e.target === $("sheet")) $("sheet").close?.(); });
  // a picture that will not come is replaced by a drawn material, never by a broken square
  view.addEventListener("error", (e) => { const i = e.target; if (i.tagName !== "IMG" || i.dataset.sw) return; i.dataset.sw = "1"; i.src = swatch(i.dataset.cat); }, true);
  // drag the tag sideways to turn it
  let sx = 0, sy = 0; view.addEventListener("pointerdown", (e) => { sx = e.clientX; sy = e.clientY; }); view.addEventListener("pointerup", (e) => { const f = e.target.closest?.(".tag .b"); if (f && Math.abs(e.clientX - sx) > 60 && Math.abs(e.clientY - sy) < 40) turn(f); });
  addEventListener("boot:prices", () => { tidy(); const d = $("drops"); if (d) d.innerHTML = drops(); });

  async function start() {
    try { await load(); broken = false; } catch (e) { broken = true; view.innerHTML = `<div class="empty"><h1 tabindex="-1">${T("The list didn't arrive")}</h1><p>${T("Your internet may have dropped. Try again.")}</p><button type="button" class="btn main" data-act="again">${T("Try again")}</button></div>`; frame("home"); console.warn("zeroing:", e.message); return; }
    draw(); const later = window.requestIdleCallback || ((f) => setTimeout(f, 600));
    later(() => { if (!window.BootPrices) { const s = document.createElement("script"); s.src = BOOT + "prices.js"; document.head.append(s); } startCounting(); if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "127.0.0.1")) navigator.serviceWorker.register("sw.js").catch(() => {}); });
  }
  window.ZApp = { go, draw, hear, parse, get list() { return L; }, get to() { return to; }, set to(v) { to = v; }, get hi() { return hi; }, set hi(v) { hi = v; }, nice, near, shop, sends, makerOf, cost, key };
  start();
})();
