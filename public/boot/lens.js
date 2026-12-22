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
.lens-row{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:12px 0}.lens-row[hidden]{display:none}
.lens-res ul{list-style:none;padding:0;display:grid;gap:8px}.lens-res li{background:var(--card,#fff);border:1px solid var(--line,#e3ddd2);border-radius:12px;padding:10px 12px}.lens-res a{color:inherit}
.lens-x{float:right;width:36px;height:36px;border-radius:50%;border:0;background:var(--card,#fff);font-size:1.3rem;cursor:pointer}`;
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
      wrap.innerHTML = `<div class="lens-box"><button class="lens-x" type="button" aria-label="Close">×</button><h3>Lens</h3><p>Take or choose a photo of a product or its label. It's read once and not stored.</p>
<div class="lens-pick"><label>${icon}<span>Take a photo</span><input type="file" accept="image/*" capture="environment" hidden></label><label>${gallery}<span>Choose from gallery</span><input type="file" accept="image/*" hidden></label></div>
<img class="lens-prev" alt="Your photo" hidden><div class="lens-row" hidden><button class="btn" type="button" data-m="find">Find similar</button><button class="btn line" type="button" data-m="label">Read this label</button></div>
<div class="lens-res" role="status"></div></div>`;
      document.body.appendChild(wrap);
      wrap.addEventListener("click", (e) => { if (e.target === wrap || e.target.closest(".lens-x")) wrap.hidden = true; });
      wrap.querySelectorAll("input[type=file]").forEach((inp) => inp.addEventListener("change", async (e) => {
        const f = e.target.files[0]; if (!f) return; const res = wrap.querySelector(".lens-res");
        try { photo = await shrink(f); const pv = wrap.querySelector(".lens-prev"); pv.src = photo; pv.hidden = false; wrap.querySelector(".lens-row").hidden = false; res.textContent = ""; }
        catch (err) { res.textContent = err.message; }
      }));
      wrap.querySelectorAll("[data-m]").forEach((b) => b.addEventListener("click", () => read(b.dataset.m)));
    }
    wrap.hidden = false;
  }
  // whole-word brand match, at least 3 letters, so "Om" read off a pack doesn't lift "Bombay Sweet Shop"
  const nb = (x) => String(x || "").toLowerCase().normalize("NFKD").replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
  const brandHit = (a, b) => { const A = nb(a), B = nb(b); return B.length >= 3 && (A === B || (" " + A + " ").includes(" " + B + " ")); };
  async function read(mode) {
    const res = wrap.querySelector(".lens-res"); if (!photo) return;
    res.innerHTML = "<p>Reading your photo…</p>";
    let r;
    try { r = await (await fetch(API() + "/api/lens", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ image: photo, mode, ...(window.BootAccount ? window.BootAccount.ids() : {}) }) })).json();
      if (r.need && window.BootAccount && await window.BootAccount.need(r.need, r.error)) r = await (await fetch(API() + "/api/lens", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ image: photo, mode, ...window.BootAccount.ids() }) })).json();
      window.BootAccount?.refresh(); }
    catch { res.innerHTML = "<p>Couldn't reach Boot. Check your connection and try again.</p>"; return; }
    if (r.error) { res.innerHTML = `<p>${esc(r.error)}</p>`; return; }
    if (window.posthog?.capture) window.posthog.capture("lens_used", { mode, confidence: r.seen.confidence });
    const s = r.seen, KIND = { screenshot: "a screenshot", ad: "an ad", bill: "a bill", worn: "someone wearing or using it", label: "a label", product: "a product" };
    let what = `<p><b>Boot sees:</b> ${s.kind && KIND[s.kind] ? esc(KIND[s.kind]) + " · " : ""}${esc([s.colours.join(", "), s.material, s.craft, s.name || s.item].filter(Boolean).join(" "))}${s.brand ? ` · brand: ${esc(s.brand)}` : ""}${s.price ? ` · price shown: ${esc(s.price)}` : ""} <small>(${esc(s.confidence)} confidence)</small></p>`;
    // a shop link in a screenshot or ad: offer the full page check, the most useful thing Boot can do with it
    if (r.link) what += `<p><button type="button" class="btn lens-checklink" data-link="${esc(r.link)}">Check this page: ${esc(r.link.replace(/^https?:\/\//, "").slice(0, 40))}</button></p>`;
    if (mode === "label") {
      const L = r.label;
      res.innerHTML = what + (L ? `<ul>${L.items.map((i) => `<li>${i.na ? "–" : i.found ? "✓" : "✗"} <b>${esc(i.name)}</b><br><small>${esc(i.na ? i.quote : i.found ? i.quote : "Not readable in this photo.")}</small></li>`).join("")}</ul>` : "<p>No label text could be read. Try a closer, well-lit photo of the back of the pack.</p>") + `<p>${esc(r.note)}</p>`;
      return;
    }
    const C = window.BootCore, cat = (window.CAT || []);
    const pool = (typeof CAT !== "undefined" ? CAT : cat);
    const scored = C ? pool.map((it) => ({ it, sc: C.matchScore(it, r.search) * 1 + (it.category === s.category ? 2 : 0) + (C.matchScore(it, s.item) ? 3 : 0) + (brandHit(it.brand, s.brand) ? 6 : 0) })).filter((x) => x.sc > 2).sort((a, b) => b.sc - a.sc).slice(0, 12) : [];
    res.innerHTML = what + (scored.length ? `<p>Similar kinds of thing from homegrown Indian brands, not the same product:</p><ul>${scored.map(({ it }) => `<li><a href="${it.gid ? "guides/" + esc(it.gid) + ".html" : esc(it.url)}"><b>${esc(it.name)}</b></a><br><small>${esc(it.brand)}${it.price ? " · ₹" + Number(it.price).toLocaleString("en-IN") : ""}</small></li>`).join("")}</ul>` : `<p>Nothing close in Boot's list yet. Try searching “${esc(s.item)}” in Find.</p>`) + `<p>${esc(r.note)}</p>`;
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
      t.innerHTML = `<i>${icon}</i><span><b>Scan a label or product</b><small>Point your camera at the pack. Boot reads it and finds similar.</small></span><em aria-hidden="true">›</em>`;
      t.addEventListener("click", open); p.after(t);
    }
    if (!document.getElementById("lens-css")) { const st = document.createElement("style"); st.id = "lens-css"; st.textContent = css; document.head.appendChild(st); }
  }
  window.BootLens = { open };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", addButtons); else addButtons();
})();
