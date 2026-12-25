// Boot Lens: search with a photo, or read a label from one. The photo is shrunk on the phone, read once by Boot's engine, never stored.
(function () {
  "use strict";
  const API = () => (window.BOOT_ENGINE || "").replace(/\/$/, "");
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const css = `.lens-in{display:flex;align-items:center}.lens-in .field{flex:1}
.lens-cam{flex:none;width:52px;align-self:stretch;display:grid;place-items:center;gap:0;border:0;border-left:1px solid var(--line,#e3ddd2);background:none;color:var(--red,#C1272D);cursor:pointer;font:600 .6875rem/1 var(--sans,inherit);padding:6px 0}
.lens-cam svg{width:24px;height:24px}.lens-cam span{color:var(--sub,#6b655c);margin-top:2px}.lens-cam:hover{background:var(--tint,#f6f2ea)}.lens-cam:focus-visible{outline:2px solid var(--red,#C1272D);outline-offset:-3px}
.lens-tile{display:flex;align-items:center;gap:14px;width:100%;margin-top:12px;padding:14px 16px;border:1px solid var(--line,#d8d1c4);border-radius:var(--r,16px);background:var(--card,#fff);cursor:pointer;text-align:left;font:inherit;color:var(--ink,#24211D)}
.lens-tile:hover{border-style:solid;border-color:var(--ink,#24211D)}.lens-tile:focus-visible{outline:2px solid var(--red,#C1272D);outline-offset:2px}
.lens-tile i{flex:none;width:44px;height:44px;border-radius:50%;display:grid;place-items:center;background:var(--red,#C1272D);color:#fff}.lens-tile i svg{width:22px;height:22px}
.lens-tile b{display:block;font-size:1rem}.lens-tile small{display:block;color:var(--sub,#6b655c);font-size:.8125rem;margin-top:2px}.lens-tile em{margin-left:auto;font-style:normal;color:var(--sub,#6b655c);font-size:1.2rem}
.lens{position:fixed;inset:0;z-index:70;background:rgba(36,33,29,.5);display:flex;align-items:flex-end;justify-content:center}.lens[hidden]{display:none}
.lens-box{background:var(--bg,#fbf8f2);width:100%;max-width:520px;max-height:90vh;overflow:auto;border-radius:22px 22px 0 0;padding:20px 18px 28px;box-shadow:0 -10px 40px rgba(0,0,0,.15)}
.lens-box h3{margin:0 0 4px;font-size:1.25rem}.lens-box>p{color:var(--sub,#6b655c);font-size:.9rem;margin:0 0 14px}
.lens-pick{display:grid;grid-template-columns:1fr 1fr;gap:10px}.lens-pick label{display:grid;place-items:center;gap:6px;padding:18px 10px;border-radius:16px;background:var(--card,#fff);border:1px solid var(--line,#e3ddd2);cursor:pointer;font-weight:600;font-size:.9rem;text-align:center}
.lens-pick label svg{width:28px;height:28px;color:var(--red,#C1272D)}.lens-pick label:hover{border-color:var(--ink,#24211D)}
.lens-prev{width:100%;max-height:260px;object-fit:contain;border-radius:14px;background:#efe9de;margin-top:12px}
.lens-res ul{list-style:none;padding:0;display:grid;gap:8px}.lens-res li{background:var(--card,#fff);border:1px solid var(--line,#e3ddd2);border-radius:12px;padding:10px 12px}.lens-res a{color:inherit}
.lens-res h4{margin:18px 0 4px;font-size:1.12rem}.lens-res p{margin:0 0 10px}.lens-res li a{display:block;text-decoration:none}.lens-res small{display:block;color:var(--sub,#6b655c);margin-top:2px}.lens-res dl{margin:0 0 10px}.lens-res dt{color:var(--sub,#6b655c);font-size:.86rem;margin-top:8px}.lens-res dd{margin:0;overflow-wrap:anywhere}.lens-res .btn{width:100%;margin:4px 0 10px}.lens-res .lens-sub{color:var(--sub,#6b655c);font-size:.88rem;margin-top:12px}
.lens-g{margin-top:18px}.lens-g a{display:inline-block;padding:10px 0;text-underline-offset:4px}.lens-kinds{display:flex;flex-wrap:wrap;gap:8px;margin-top:16px}.lens-kinds p{width:100%;margin:0;font-size:.92rem;color:var(--sub,#6b655c)}.lens-kinds button{font:inherit;font-size:.93rem;color:inherit;background:var(--card,#fff);border:1px solid var(--line,#e3ddd2);border-radius:999px;padding:9px 14px;min-height:44px;cursor:pointer}.lens-kinds button[aria-pressed=true]{border-color:var(--ink,#24211D);font-weight:600}
.lens-x{float:right;width:44px;height:44px;color:inherit;border-radius:50%;border:0;background:var(--card,#fff);font-size:1.3rem;cursor:pointer}`;
  let wrap, photo = null;
  const gallery = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-8 8"/></svg>';
  const icon = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg>';

  function shrink(file) {
    return new Promise((ok, bad) => {
      const img = new Image(), url = URL.createObjectURL(file);
      img.onload = () => { const s = Math.min(1, 1024 / Math.max(img.width, img.height)), c = document.createElement("canvas");
        c.width = Math.round(img.width * s); c.height = Math.round(img.height * s); c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url); ok(c.toDataURL("image/jpeg", 0.8)); };
      img.onerror = () => bad(new Error("Couldn't open that photo."));
      img.src = url;
    });
  }
  function open() {
    if (!wrap) {
            wrap = document.createElement("div"); wrap.className = "lens"; wrap.setAttribute("role", "dialog"); wrap.setAttribute("aria-label", "Boot Lens");
      wrap.innerHTML = `<div class="lens-box"><button class="lens-x" type="button" aria-label="Close">×</button><h3>Search with a photo</h3><p>Front, back, label or screenshot. Anything works.</p>
<div class="lens-pick"><label>${icon}<span>Take a photo</span><input type="file" accept="image/*" capture="environment" hidden></label><label>${gallery}<span>Choose from gallery</span><input type="file" accept="image/*" hidden></label></div>
<img class="lens-prev" alt="Your photo" hidden><div class="lens-res" role="status"></div></div>`;
      document.body.appendChild(wrap);
      wrap.addEventListener("click", (e) => { if (e.target === wrap || e.target.closest(".lens-x")) wrap.hidden = true; });
      wrap.querySelectorAll("input[type=file]").forEach((inp) => inp.addEventListener("change", async (e) => {
        const f = e.target.files[0]; if (!f) return; const res = wrap.querySelector(".lens-res");
        try { photo = await shrink(f); const pv = wrap.querySelector(".lens-prev"); pv.src = photo; pv.hidden = false; last = null; read(); }
        catch { res.innerHTML = `<p><b>That file isn't a photo Boot can open.</b> Choose another, or tell Boot what it is.</p>` + chips(""); } e.target.value = "";
      }));
      wrap.addEventListener("click", (e) => { const k = e.target.closest("[data-kind]"); if (k) show(k.dataset.kind); if (e.target.closest("[data-again]")) read(); const g = e.target.closest("[data-google]"); if (g) toGoogle(g); });
    }
    wrap.hidden = false;
  }
  // whole-word brand match, at least 3 letters, so "Om" read off a pack doesn't lift "Bombay Sweet Shop"
  const nb = (x) => String(x || "").toLowerCase().normalize("NFKD").replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
  const brandHit = (a, b) => { const A = nb(a), B = nb(b); return B.length >= 3 && (A === B || (" " + A + " ").includes(" " + B + " ")); };
  const KINDS = ["Skincare", "Hair and body", "Clothing", "Accessories", "Food", "Home", "Stationery"];
  let brands = null; const dir = async () => (brands ??= await (window.BRANDS ??= fetch("brands/brands.json").then((r) => r.json())).then((d) => d.brands).catch(() => []));
  const list = () => (typeof CAT !== "undefined" ? CAT : window.CAT || []);
  const tile = (it) => `<li><a href="${it.gid ? "guides/" + esc(it.gid) + ".html" : esc(it.url)}"><b>${esc(it.name)}</b><small>${esc(it.brand)}${window.BootCore?.ownerNote(it.brand) ? ` (${esc(window.BootCore.ownerNote(it.brand))})` : ""}${it.price ? " · " + (it.price_max ? "From " : "") + "₹" + Number(it.price).toLocaleString("en-IN") : ""}</small></a></li>`;
  // equal matches are put in a fresh order every day, so no brand, ours least of all, sits on top by accident
  const fair = (a, b) => window.BootCore.mix(a.brand + a.name, Math.floor(Date.now() / 864e5)) - window.BootCore.mix(b.brand + b.name, Math.floor(Date.now() / 864e5));
  // closest first; if nothing is close, good things of the same kind; never an empty screen
  function similar(s, words, cat) {
    const C = window.BootCore; if (!C) return { near: false, items: [] };
    const scored = list().map((it) => ({ it, sc: C.matchScore(it, words) + (cat && it.category === cat ? 2 : 0) + (s.item && C.matchScore(it, s.item) ? 3 : 0) + (brandHit(it.brand, s.brand) ? 6 : 0) })).filter((x) => x.sc > 2 && (!cat || cat === "Other" || x.it.category === cat || x.sc > 5)).sort((a, b) => b.sc - a.sc || fair(a.it, b.it));
    if (scored.length) return { near: true, items: scored.slice(0, 8).map((x) => x.it) };
    const seen = new Set(); return { near: false, items: [...list()].sort(fair).filter((it) => (!cat || cat === "Other" || it.category === cat) && !seen.has(it.brand) && seen.add(it.brand)).slice(0, 8) };
  }
  // Google has no Lens for apps to call, so hand the photo over: the phone's share sheet (choose Google or Lens), or Google's own upload page.
  async function toGoogle(b) {
    if (window.posthog?.capture) window.posthog.capture("google_lens", { from: "photo" });
    try { const f = new File([await (await fetch(photo)).blob()], "photo.jpg", { type: "image/jpeg" }); if (navigator.canShare?.({ files: [f] })) { b.nextElementSibling.textContent = "Choose Google or Lens in the list."; await navigator.share({ files: [f] }); return; } } catch (e) { if (e?.name === "AbortError") return; }
    window.open("https://images.google.com/", "_blank", "noopener"); b.nextElementSibling.textContent = "Tap the camera in Google's search box and choose the same photo.";
  }
  const google = (name) => `<div class="lens-g"><button type="button" class="btn line" data-google>See more like this on Google Lens</button><p class="lens-sub">Your photo goes to Google only if you choose this.</p>${name ? `<a href="https://www.google.com/search?udm=28&q=${encodeURIComponent(name + " India")}" target="_blank" rel="noopener">Search shops for “${esc(name)}” ↗</a>` : ""}</div>`;
  const chips = (now) => `<div class="lens-kinds"><p>${now && now !== "Other" ? "Not right? Pick what it is:" : "What is it? Tap one:"}</p>${KINDS.map((k) => `<button type="button" data-kind="${k}" aria-pressed="${k === now}">${k}</button>`).join("")}</div>`;
  const failed = (m) => `<p><b>${esc(m)}</b></p><button type="button" class="btn" data-again>Try again</button>` + (photo ? google("") : "") + chips("");
  async function read() {
    const res = wrap.querySelector(".lens-res"); if (!photo) return;
    res.innerHTML = '<p class="lens-wait">Looking at your photo…</p>';
    let r; const ask = async () => (await fetch(API() + "/api/lens", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ image: photo, ...(window.BootAccount ? window.BootAccount.ids() : {}) }) })).json();
    try { r = await ask(); if (r.need && window.BootAccount && await window.BootAccount.need(r.need, r.error)) r = await ask(); window.BootAccount?.refresh(); }
    catch { res.innerHTML = failed("Couldn't reach Boot. Check your internet."); return; }
    if (r.need) { res.innerHTML = `<p>${esc(r.error)}</p>` + chips(""); return; }
    if (r.error || !r.seen) { res.innerHTML = failed("That didn't work this time."); return; }
    if (window.posthog?.capture) window.posthog.capture("lens_used", { confidence: r.seen.confidence, named: !!r.seen.item });
    last = r; show(r.seen.category);
  }
  let last = null;
  async function show(cat) {
    const res = wrap.querySelector(".lens-res"), r = last || { seen: { colours: [] }, search: "" }, s = r.seen, B = await dir();
    const name = s.name || s.item, mine = s.brand && B.find((b) => brandHit(b.name, s.brand)), got = (r.label?.items || []).filter((i) => i.found && !i.na), sm = similar(s, [r.search, cat !== "Other" ? cat : ""].join(" ").trim(), cat);
    const unsure = !name && (!cat || cat === "Other") && !got.length && !r.link;
    res.innerHTML = (unsure ? chips(cat) : "") + (name ? `<h4 data-noi18n>${esc(name[0].toUpperCase() + name.slice(1))}</h4>${s.brand || s.price ? `<p>${[s.brand, s.price].filter(Boolean).map(esc).join(" · ")}</p>` : ""}` : "")
      + (r.link ? `<button type="button" class="btn lens-checklink" data-link="${esc(r.link)}">Check this page: ${esc(r.link.replace(/^https?:\/\//, "").slice(0, 40))}</button>` : "")
      + (mine ? `<p><a href="brands/${esc(mine.id)}.html">Who makes it: ${esc(mine.name)}</a></p>` : "")
      + (got.length ? `<h4>On the pack</h4><dl>${got.map((i) => `<dt>${esc(i.name)}</dt><dd>${esc(i.quote)}</dd>`).join("")}</dl>${got.length < 5 ? '<p class="lens-sub">For the rest, take a photo of the back.</p>' : ""}` : "")
      + (sm.items.length ? `<h4>${sm.near ? "Similar, from Indian brands" : cat && cat !== "Other" ? "From Indian brands" : "While you're here"}</h4><ul>${sm.items.map(tile).join("")}</ul>` : "") + (photo ? google([s.brand, name].filter(Boolean).join(" ")) : "") + (unsure ? "" : chips(cat)) + '<p class="lens-sub">Your photo was read once and not stored.</p>';
  }
  document.addEventListener("click", (e) => { const b = e.target.closest(".lens-checklink"); if (!b) return;
    const u = b.dataset.link, f = document.getElementById("purl"); if (!f) return; if (wrap) wrap.hidden = true;
    document.querySelector('.tabs [data-tab="product"]')?.click(); f.value = u; document.getElementById("pform").requestSubmit(); });
  function addButtons() {
    const q = document.getElementById("q"), p = document.getElementById("pform");
    const field = q && q.closest(".field");
    if (field) { // a camera button inside the search box
      field.parentElement.classList.add("lens-in");
      const b = document.createElement("button"); b.type = "button"; b.className = "lens-cam"; b.setAttribute("aria-label", "Search with a photo");
      b.innerHTML = icon + "<span>Photo</span>"; b.addEventListener("click", open); field.after(b);
    }
    if (p) { // a clear tile under the link box
      const t = document.createElement("button"); t.type = "button"; t.className = "lens-tile";
      t.innerHTML = `<i>${icon}</i><span><b>Search with a photo</b><small>Front, back, label or a screenshot. Anything works.</small></span><em aria-hidden="true">›</em>`;
      t.addEventListener("click", open); p.after(t);
    }
    if (!document.getElementById("lens-css")) { const st = document.createElement("style"); st.id = "lens-css"; st.textContent = css; document.head.appendChild(st); }
  }
  window.BootLens = { open };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", addButtons); else addButtons();
})();
