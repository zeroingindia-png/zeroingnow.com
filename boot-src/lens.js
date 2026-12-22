// Boot Lens: search with a photo, or read a label from one. The photo is shrunk on the phone, read once by Boot's engine, never stored.
(function () {
  "use strict";
  const API = () => (window.BOOT_ENGINE || "").replace(/\/$/, "");
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const css = `.lens-btn{font:inherit;display:inline-flex;align-items:center;gap:6px;padding:10px 14px;border-radius:24px;border:1px solid #d8d1c4;background:#fff;cursor:pointer;margin-top:8px}
.lens{position:fixed;inset:0;z-index:70;background:rgba(36,33,29,.45);display:flex;align-items:flex-end;justify-content:center}
.lens-box{background:#fbf8f2;width:100%;max-width:520px;max-height:88vh;overflow:auto;border-radius:18px 18px 0 0;padding:18px}
.lens-box h3{margin:0 0 6px}.lens-box p{color:#6b655c;font-size:.9rem;margin:4px 0 10px}.lens-prev{width:100%;max-height:240px;object-fit:contain;border-radius:12px;background:#eee}
.lens-row{display:flex;gap:8px;flex-wrap:wrap;margin:10px 0}.lens-row .btn{flex:1}.lens-res ul{list-style:none;padding:0;display:grid;gap:8px}
.lens-res li{background:#fff;border:1px solid #e3ddd2;border-radius:12px;padding:10px}.lens-res a{color:inherit}.lens-x{float:right;font:inherit;background:none;border:0;font-size:1.4rem;cursor:pointer}`;
  let wrap, photo = null;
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
      const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
      wrap = document.createElement("div"); wrap.className = "lens"; wrap.setAttribute("role", "dialog"); wrap.setAttribute("aria-label", "Boot Lens");
      wrap.innerHTML = `<div class="lens-box"><button class="lens-x" type="button" aria-label="Close">×</button><h3>Lens</h3><p>Take or choose a photo of a product or its label. It's read once and not stored.</p>
<label class="btn line" style="display:block;text-align:center">${icon} Take or choose a photo<input type="file" accept="image/*" capture="environment" hidden></label>
<img class="lens-prev" alt="Your photo" hidden><div class="lens-row" hidden><button class="btn" type="button" data-m="find">Find similar</button><button class="btn line" type="button" data-m="label">Read this label</button></div>
<div class="lens-res" role="status"></div></div>`;
      document.body.appendChild(wrap);
      wrap.addEventListener("click", (e) => { if (e.target === wrap || e.target.closest(".lens-x")) wrap.hidden = true; });
      wrap.querySelector("input").addEventListener("change", async (e) => {
        const f = e.target.files[0]; if (!f) return; const res = wrap.querySelector(".lens-res");
        try { photo = await shrink(f); const pv = wrap.querySelector(".lens-prev"); pv.src = photo; pv.hidden = false; wrap.querySelector(".lens-row").hidden = false; res.textContent = ""; }
        catch (err) { res.textContent = err.message; }
      });
      wrap.querySelectorAll("[data-m]").forEach((b) => b.addEventListener("click", () => read(b.dataset.m)));
    }
    wrap.hidden = false;
  }
  async function read(mode) {
    const res = wrap.querySelector(".lens-res"); if (!photo) return;
    res.innerHTML = "<p>Reading your photo…</p>";
    let r;
    try { r = await (await fetch(API() + "/api/lens", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ image: photo, mode }) })).json(); }
    catch { res.innerHTML = "<p>Couldn't reach Boot. Check your connection and try again.</p>"; return; }
    if (r.error) { res.innerHTML = `<p>${esc(r.error)}</p>`; return; }
    if (window.posthog?.capture) window.posthog.capture("lens_used", { mode, confidence: r.seen.confidence });
    const s = r.seen, what = `<p><b>Boot sees:</b> ${esc([s.colours.join(", "), s.material, s.craft, s.item].filter(Boolean).join(" "))}${s.brand ? ` · brand on the pack: ${esc(s.brand)}` : ""} <small>(${esc(s.confidence)} confidence)</small></p>`;
    if (mode === "label") {
      const L = r.label;
      res.innerHTML = what + (L ? `<ul>${L.items.map((i) => `<li>${i.na ? "–" : i.found ? "✓" : "✗"} <b>${esc(i.name)}</b><br><small>${esc(i.na ? i.quote : i.found ? i.quote : "Not readable in this photo.")}</small></li>`).join("")}</ul>` : "<p>No label text could be read. Try a closer, well-lit photo of the back of the pack.</p>") + `<p>${esc(r.note)}</p>`;
      return;
    }
    const C = window.BootCore, cat = (window.CAT || []);
    const pool = (typeof CAT !== "undefined" ? CAT : cat);
    const scored = C ? pool.map((it) => ({ it, sc: C.matchScore(it, r.search) * 1 + (it.category === s.category ? 2 : 0) + (C.matchScore(it, s.item) ? 3 : 0) })).filter((x) => x.sc > 2).sort((a, b) => b.sc - a.sc).slice(0, 12) : [];
    res.innerHTML = what + (scored.length ? `<p>Similar kinds of thing from homegrown Indian brands, not the same product:</p><ul>${scored.map(({ it }) => `<li><a href="${it.gid ? "guides/" + esc(it.gid) + ".html" : esc(it.url)}"><b>${esc(it.name)}</b></a><br><small>${esc(it.brand)}${it.price ? " · ₹" + Number(it.price).toLocaleString("en-IN") : ""}</small></li>`).join("")}</ul>` : `<p>Nothing close in Boot's list yet. Try searching “${esc(s.item)}” in Find.</p>`) + `<p>${esc(r.note)}</p>`;
  }
  function addButtons() {
    const q = document.getElementById("q"), p = document.getElementById("pform");
    [[q && q.closest(".group"), "Search with a photo"], [p, "Read a label with Lens"]].forEach(([at, label]) => {
      if (!at) return; const b = document.createElement("button"); b.type = "button"; b.className = "lens-btn"; b.innerHTML = icon + " " + label; b.addEventListener("click", open); at.after(b);
    });
  }
  window.BootLens = { open };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", addButtons); else addButtons();
})();
