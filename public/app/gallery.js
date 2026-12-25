// The pictures of one thing: up to eight, swiped with a thumb, tapped to see large. And the things makers added themselves.
// The pictures come from the brand's own page (pictures.json, read once a day) and are asked for only when a thing is opened.
window.ZGallery = (Z) => {
  "use strict";
  const { T, h, B, L, own, key, svg, I, grab, count, draw, parse, ENGINE, BOOT } = Z, view = document.getElementById("view"), MOST = 8;
  let P = null, asked = null; const pics = () => (asked ||= grab(BOOT + "pictures.json").then((d) => { P = d.items || {}; }).catch(() => { P = {}; }));
  const file = (u) => String(u).split("?")[0].split("/").pop().replace(/[_-]\d{2,4}x\d{0,4}(?=\.\w{3,4}$)/, "").toLowerCase();
  function shots(it) {
    const o = own(it), more = it.pics || P?.[key(it.url)] || [], out = [], seen = new Set();
    for (const u of o?.img ? [o.img, ...(o.more || []), ...more.slice(1)] : [it.image, ...more]) { if (!u || !/^(https:\/\/|own\/)/.test(u) || /\/(null|undefined)?(\?|$)/.test(u) || seen.has(file(u))) continue; seen.add(file(u)); out.push(u); if (out.length >= MOST) break; }
    return out;
  }
  const small = (u, w) => (/^own\//.test(u) ? u : B.small(u, w) || u), lab = (k, n) => T("Picture {a} of {b}", { a: k + 1, b: n });
  const img = (it, u, k, w, eager) => `<img src="${h(small(u, w))}" alt="${h(k ? "" : it.name)}" data-cat="${h(it.category)}" data-n="${k}"${eager ? ' fetchpriority="high"' : ' loading="lazy"'}${eager && w >= 900 && Z.early?.(it) ? ` style="background:url('${h(Z.early(it))}') 50% 50%/cover"` : ""} decoding="async" referrerpolicy="no-referrer">`;
  const inner = (it) => { const l = shots(it), n = l.length; return { n, strip: l.map((u, k) => `<button type="button" class="shot" data-large="${k}" aria-label="${h(lab(k, n))}. ${T("See it large")}">${img(it, u, k, 900, !k)}</button>`).join(""), tiny: n > 1 ? l.map((u, k) => `<button type="button" data-shot="${k}" aria-label="${h(lab(k, n))}"${k ? "" : ' aria-current="true"'}>${img(it, u, k, 160)}</button>`).join("") : "" }; };
  // the front of the tag, on a thing's own page
  const front = (it) => { const x = inner(it); if (!P) pics().then(() => fill(it)); return x.n ? `<div class="gal" data-gal="${it.gid}" tabindex="0" role="group" aria-label="${T("Pictures")}">${x.strip}</div><span class="gn" aria-hidden="true"${x.n > 1 ? "" : " hidden"}>1 / ${x.n}</span>` : ""; };
  const thumbs = (it) => `<div class="thumbs" data-thumbs="${it.gid}">${inner(it).tiny}</div>`;
  function fill(it) { const g = view.querySelector(`[data-gal="${it.gid}"]`), t = view.querySelector(`[data-thumbs="${it.gid}"]`); if (!g || g.children.length === shots(it).length) return; const x = inner(it), first = g.firstElementChild; // the first picture stays where it is
    const d = document.createElement("div"); d.innerHTML = x.strip; d.firstElementChild?.remove(); if (first) first.setAttribute("aria-label", `${lab(0, x.n)}. ${T("See it large")}`); g.append(...d.children); if (t) t.innerHTML = x.tiny; mark(g); }
  const at = (g) => Math.max(0, Math.min(g.children.length - 1, Math.round(g.scrollLeft / (g.clientWidth || 1))));
  function mark(g) { const k = at(g), n = g.children.length, c = g.parentElement.querySelector(".gn"); if (c) { c.textContent = `${k + 1} / ${n}`; c.hidden = n < 2; } for (const b of view.querySelectorAll(`[data-thumbs="${g.dataset.gal}"] button`)) { const on = Number(b.dataset.shot) === k; b.toggleAttribute("aria-current", on); if (on) { b.setAttribute("aria-current", "true"); const r = b.parentElement; if (b.offsetLeft < r.scrollLeft || b.offsetLeft + b.offsetWidth > r.scrollLeft + r.clientWidth) r.scrollLeft = b.offsetLeft - 60; } } }
  const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const to = (g, k, soft = true) => g.scrollTo({ left: k * g.clientWidth, behavior: soft && !calm() ? "smooth" : "auto" });
  let wait = 0; document.addEventListener("scroll", (e) => { const g = e.target; if (g.classList?.contains("gal")) { cancelAnimationFrame(wait); wait = requestAnimationFrame(() => mark(g)); } else if (g.classList?.contains("vstrip")) { const c = g.parentElement.querySelector(".vn"); if (c) c.textContent = `${at(g) + 1} / ${g.children.length}`; } }, true);

  // seen large: the whole picture, nothing cut off
  let v = null; function large(it, k) {
    const l = shots(it), n = l.length; if (!l.length) return; if (!v) { v = document.createElement("dialog"); v.className = "viewer"; document.body.append(v); v.addEventListener("click", (e) => { if (e.target.closest("[data-vx]") || e.target.classList.contains("vs")) return v.close(); const b = e.target.closest("[data-vgo]"); if (b) { const g = v.querySelector(".vstrip"); to(g, at(g) + Number(b.dataset.vgo)); } }); v.addEventListener("keydown", (e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key], g = v.querySelector(".vstrip"); if (d && g) { e.preventDefault(); to(g, at(g) + d); } }); }
    v.setAttribute("aria-label", T("Pictures of {n}", { n: it.name })); v.innerHTML = `<button type="button" class="vx" data-vx aria-label="${T("Close")}">×</button><div class="vstrip" tabindex="0">${l.map((u, i) => `<div class="vs"><img src="${h(small(u, 1500))}" alt="${h(lab(i, n))}" data-cat="${h(it.category)}"${i === k ? "" : ' loading="lazy"'} referrerpolicy="no-referrer"></div>`).join("")}</div>${n > 1 ? `<span class="vn" aria-live="polite">${k + 1} / ${n}</span><button type="button" class="vp" data-vgo="-1" aria-label="${T("The one before")}">${svg(I.go)}</button><button type="button" class="vq" data-vgo="1" aria-label="${T("The next one")}">${svg(I.go)}</button>` : ""}`;
    v.showModal(); to(v.querySelector(".vstrip"), k, false); count("picture_large", { id: it.gid, n: k + 1 });
  }
  document.addEventListener("click", (e) => { const b = e.target.closest?.("[data-shot],[data-large]"); if (!b) return; const w = b.closest("[data-thumbs],[data-gal]"), it = L().id[w.dataset.thumbs || w.dataset.gal]; if (!it) return; if (b.dataset.large) return large(it, Number(b.dataset.large)); const g = view.querySelector(`[data-gal="${it.gid}"]`); if (g) to(g, Number(b.dataset.shot)); });
  document.addEventListener("keydown", (e) => { const g = e.target.closest?.(".gal"), d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (g && d) { e.preventDefault(); to(g, at(g) + d); } });
  // a picture that will not come after the first is taken out, with its small one
  view.addEventListener("error", (e) => { const i = e.target; if (i.tagName !== "IMG" || !(Number(i.dataset.n) > 0)) return; e.stopImmediatePropagation(); const w = i.closest("[data-thumbs],[data-gal]"), id = w?.dataset.thumbs || w?.dataset.gal; if (!id) return; const it = L().id[id], u = shots(it)[Number(i.dataset.n)]; if (it.pics) it.pics = it.pics.filter((x) => x !== u); else if (P?.[key(it.url)]) P[key(it.url)] = P[key(it.url)].filter((x) => x !== u); const g = view.querySelector(`[data-gal="${id}"]`), t = view.querySelector(`[data-thumbs="${id}"]`), x = inner(it); if (g) { const k = at(g), d = document.createElement("div"); d.innerHTML = x.strip; while (g.children.length > 1) g.lastElementChild.remove(); d.firstElementChild?.remove(); g.append(...d.children); to(g, Math.min(k, x.n - 1), false); if (t) t.innerHTML = x.tiny; mark(g); } }, true);

  // ---------- things makers added themselves, after a person at Zeroing said yes ----------
  async function theirs() {
    let l = []; try { l = (await (await fetch(ENGINE + "/api/listings/live", { signal: AbortSignal.timeout ? AbortSignal.timeout(8000) : undefined })).json()).listings || []; } catch { return; } // the shelves are complete without them
    const have = new Map(L().items.map((i) => [key(i.url), i])), known = new Map(Object.keys(L().by).map((b) => [b.toLowerCase(), b])), shared = /(^|\.)(instagram|facebook|youtube|pinterest|threads|linktr)\.[a-z]+$/i; let n = 0;
    for (const x of Array.isArray(l) ? l : []) {
      if (!x?.name || !x.url || !/^https?:\/\//.test(x.url) || !/^[a-z0-9]{14}$/.test(x.id || "")) continue;
      const pics = (Array.isArray(x.pics) ? x.pics : []).filter((u) => /^https:\/\//.test(u)), facts = { name: x.name, kind: x.cat, img: "", made_of: x.of, by: x.who || x.brand, at: x.town || "", how: x.how, size: x.size, care: x.care, back: x.back, country: x.country || "", warn: [], good: [], told: true }, sell = { reach: /^(@[\w.]+|\+\d+|[^\s@<>"]+@[^\s@<>"]+)$/.test(x.reach || "") ? x.reach : "", from: x.from || "" }, old = have.get(key(x.url)), brand = known.get(String(x.brand || "").toLowerCase()) || x.brand || "";
      if (old) { old.pics = pics; old.facts ||= own(old) ? null : facts; old.sell = sell; old.soldout = !!x.out; continue; } // already on the shelves: the maker's own words and pictures join it
      const it = { gid: "by-" + x.id, brand, name: x.name, category: x.cat || "Home", price: Number(x.price) || null, mrp: Number(x.mrp) || null, given: x.priced || x.updated || "", sell, soldout: !!x.out, ...(shared.test(new URL(x.url).hostname) ? { sk: "by-" + x.id } : {}), url: x.url, image: pics[0] || "", pics, facts, tags: /^(india|भारत)?$/i.test(x.country || "") ? ["made-in-india"] : [], why: "", seen: x.updated || "", added: x.added || x.updated || "" };
      L().by[it.brand] ??= { name: it.brand, place: x.town || "", founders: [], category: it.category, makes: "" }; L().items.push(it); L().id[it.gid] = it; (L().from[it.brand] ??= []).push(it); window.Shelves.shelfOf(it); n++;
    }
    if (n) { const p = parse().name; if (["home", "find", "shop"].includes(p) && scrollY < 200 || (p === "t" && !view.querySelector(".pd"))) draw({ keep: true }); }
  }
  return { front, thumbs, theirs, shots };
};
