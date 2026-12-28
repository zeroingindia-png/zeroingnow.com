// After the shop. Someone taps "Shop at …", looks, and comes back: ask once, quietly, whether they bought it.
// If they did, the last day to send it back is worth keeping. The list itself is Boot's (boot:bought), on this phone. Nothing here is sent anywhere.
window.ZAfter = (Z) => {
  "use strict";
  const { PAGE, T, h, disk, L, nice, pic, svg, I, count, BOOT, S } = Z, KEY = "zeroing:went", DAY = 864e5, $ = (id) => document.getElementById(id);
  Object.assign((window.ZHI ||= {}), {
    "Did you buy it?": "क्या आपने इसे ख़रीदा?", "Yes, I did": "हाँ, ख़रीदा", "Not now": "अभी नहीं", "We can count the days left to send it back.": "लौटाने के कितने दिन बचे, हम गिन देंगे।",
    "Things you bought": "आपकी ख़रीदी चीज़ें", "Bought something? Keep the bill, and the last day to send it back.": "कुछ ख़रीदा? बिल और लौटाने का आख़िरी दिन यहाँ रखिए।", "Add something you bought": "ख़रीदी हुई चीज़ जोड़िए", "See all of them": "सब देखिए",
    "Last day to send it back": "लौटाने का आख़िरी दिन", "1 day left to send it back": "लौटाने का 1 दिन बचा है", "{n} days left to send it back": "लौटाने के {n} दिन बचे हैं", "The days to send it back are over": "लौटाने के दिन निकल गए", "Add the days to send it back": "लौटाने के दिन जोड़िए",
    "Open it": "खोलिए", "Bought this? Keep the last day to send it back": "यह ख़रीदा? लौटाने का आख़िरी दिन रख लीजिए", "You are keeping it": "आप इसे रख रहे हैं", "It can't be sent back": "यह लौटाई नहीं जा सकती",
  });
  const now = () => Date.now(), went = () => { const w = disk.get(KEY, null); return w && w.gid && now() - w.at < 21 * DAY ? w : null; }, things = () => { const a = disk.get("boot:bought", []); return Array.isArray(a) ? a.filter((x) => x && x.id && x.name) : []; };
  const thing = (w) => L()?.id[w.gid], had = (it) => things().some((x) => x.url && Z.key(x.url) === Z.key(it.url));
  const form = (it) => `${BOOT}bought.html#${new URLSearchParams({ n: nice(it.name), s: it.brand, u: it.url, ...(it.price ? { p: Math.round(it.price) } : {}), f: "app" })}`;
  const left = (x) => (x.at && x.days ? Math.round((Date.parse(x.at) + x.days * DAY - Date.parse(new Date(now() + 198e5).toISOString().slice(0, 10))) / DAY) : null);
  const days = (x) => { const n = left(x); return x.done ? T("You are keeping it") : n == null ? T(x.days === 0 ? "It can't be sent back" : "Add the days to send it back") : n < 0 ? T("The days to send it back are over") : n === 0 ? T("Last day to send it back") : n === 1 ? T("1 day left to send it back") : T("{n} days left to send it back", { n }); };

  // one small card above the menu. It never covers the page, never takes the cursor, and goes when it is answered
  const card = (html) => { let e = $("went"); if (!e && !html) return; if (!e) { e = document.createElement("aside"); e.id = "went"; e.setAttribute("role", "status"); document.body.append(e); } e.innerHTML = html; e.hidden = !html; };
  const box = (im, a, b, btns) => `${im}<div class="wt"><b>${a}</b><span class="sub sm">${b}</span></div><div class="wb">${btns}</div>`;
  function look() {
    if (document.hidden || !L() || document.querySelector("dialog[open]")) return; const w = went(), it = w && thing(w);
    if (it && had(it)) disk.set(KEY, null);
    else if (it && !it.gone && !S?.()?.here(it) && now() - w.at > 15e3 && (!w.asked || now() - w.asked > DAY / 2)) { disk.set(KEY, { ...w, asked: now(), n: (w.n || 0) + 1 }); count("bought_ask", {}); return card(box(pic(it, 160), T("Did you buy it?"), `${h(nice(it.name))}<br>${T("We can count the days left to send it back.")}`, `<a class="btn main" href="${h(form(it))}" data-went="yes">${T("Yes, I did")}</a><button type="button" class="btn" data-went="no">${T("Not now")}</button>`)); }
    const soon = things().filter((x) => !x.done && left(x) != null && left(x) >= 0 && left(x) <= 3).sort((a, b) => left(a) - left(b))[0], today = new Date(now() + 198e5).toISOString().slice(0, 10);
    if (soon && disk.get("zeroing:soon", "") !== today) { disk.set("zeroing:soon", today); card(box("", h(days(soon)), h(soon.name), `<a class="btn main" href="${BOOT}bought.html" data-went="open">${T("Open it")}</a><button type="button" class="btn" data-went="shut">${T("Not now")}</button>`)); }
  }
  document.addEventListener("click", (e) => {
    const b = e.target.closest?.("[data-buy]"); if (b) { const it = L()?.id[b.dataset.buy]; if (it) disk.set(KEY, { gid: it.gid, at: now(), n: 0 }); return; }
    const w = e.target.closest?.("[data-went]")?.dataset.went; if (!w) return; if (w === "yes") { disk.set(KEY, null); count("bought_yes", {}); } if (w === "no") { const x = went(); if (x && x.n >= 2) disk.set(KEY, null); } card("");
  });
  document.addEventListener("visibilitychange", () => { if (!document.hidden) setTimeout(look, 700); }); addEventListener("pageshow", (e) => { if (e.persisted) setTimeout(look, 700); }); addEventListener("hashchange", () => card("")); setTimeout(look, 2500);

  // where the list lives: under the saved things, and one line on a product they went to buy
  const wrap = (name, fn) => { const was = PAGE[name]; if (!was) return; PAGE[name] = Object.assign((...a) => { const p = was(...a); try { p.html = fn(p.html, ...a) || p.html; } catch (e) { console.warn("zeroing:", e.message); } return p; }, was); };
  wrap("saved", (html) => { const a = things().sort((x, y) => (left(x) ?? 1e4) - (left(y) ?? 1e4)), near = a.filter((x) => !x.done && (left(x) ?? -1) >= 0), l = [...near, ...a.filter((x) => !near.includes(x))].slice(0, 4);
    return html + `<section class="bt"><h2>${T("Things you bought")}</h2>${l.length ? `<ul class="list">${l.map((x) => `<li><a href="${BOOT}bought.html"><b>${h(x.name)}</b><span class="sub sm">${h(x.shop || "")}</span><span class="${!x.done && left(x) != null && left(x) >= 0 && left(x) <= 3 ? "warnt" : "sub"}">${h(days(x))}</span></a></li>`).join("")}</ul><a class="btn" href="${BOOT}bought.html">${T("See all of them")}</a>` : `<p class="sub">${T("Bought something? Keep the bill, and the last day to send it back.")}</p><a class="btn" href="${BOOT}bought.html#f=app">${T("Add something you bought")}</a>`}</section>`; });
  wrap("t", (html, id) => { const w = went(), it = L().id[id]; return it && w?.gid === id && !had(it) && !S?.()?.here(it) ? html.replace('<div data-was=', `<a class="lnk bk" href="${h(form(it))}">${T("Bought this? Keep the last day to send it back")}</a><div data-was=`) : html; });
  return { look, went };
};
