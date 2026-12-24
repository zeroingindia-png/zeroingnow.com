// Shop stories: "Read closely" product studies, "Doors we open" and Zeroing's free services.
// Every story pairs a live Boot reading of the brand's own page with paraphrased, linked article highlights.
(() => {
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const inr = (n) => n == null ? "" : "₹" + Number(n).toLocaleString("en-IN");
  const day = (d) => { try { return new Date(d + "T00:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }); } catch { return d; } };
  const core = window.BootCore, grade = (x) => core.level(x.gold[0], x.gold[1]), things = (x) => `${x.gold[0]} of ${x.gold[1]} questions answered`;
  const lacks = (x) => String(x.gold[3] || "").split(" ").filter((k) => core.LACK[k] && k !== "pressure").map((k) => core.LACK[k]);
  const track = (e, p) => { try { window.posthog && window.posthog.capture(e, p); } catch {} };
  const utm = (u) => { try { const x = new URL(u); x.searchParams.set("utm_source", "boot"); x.searchParams.set("utm_medium", "app"); x.searchParams.set("utm_campaign", "story"); return x.toString(); } catch { return u; } };

  let D = null;
  const css = `
.zsec{margin:22px 0 6px}.sr-h{display:flex;align-items:baseline;justify-content:space-between;gap:12px}.sr-h h2{font-size:1.25rem;margin:0;letter-spacing:-.01em}.sr-h a,.sr-h button{font-size:.85rem;font-weight:600;color:var(--sub);background:none;border:0;padding:8px 0;text-decoration:underline;text-underline-offset:3px;cursor:pointer}
.sr-k{margin:4px 0 10px;color:var(--sub);font-size:.9rem}
.sr-rail{display:flex;gap:12px;overflow-x:auto;scroll-snap-type:x mandatory;padding:4px 2px 10px;margin:0 -2px;scrollbar-width:none}.sr-rail::-webkit-scrollbar{display:none}
.sr-c{flex:0 0 78%;max-width:300px;scroll-snap-align:start;text-align:left;background:var(--card);border:1px solid var(--line);border-radius:18px;padding:16px;display:flex;flex-direction:column;gap:8px;cursor:pointer;color:var(--ink);font:inherit}
.sr-c:focus-visible{outline:3px solid var(--red);outline-offset:2px}
.sr-top{display:flex;gap:12px;align-items:center}.sr-top b{display:block;font-size:.8rem;color:var(--sub);font-weight:600}.sr-top strong{display:block;font-size:1rem;line-height:1.25;margin-top:2px}
.sr-d .gk{list-style:none;padding:0;margin:14px 0}.sr-d .gk li{display:flex;align-items:center;gap:12px;padding:9px 0;border-top:1px solid var(--line);margin:0}.sr-d .gk b{display:block;font-weight:600}.sr-heart{font-family:Georgia,"Times New Roman",serif;font-style:italic;font-size:1.02rem;line-height:1.4;color:var(--ink);margin:2px 0 0}
.sr-meta{font-size:.8rem;color:var(--sub);margin-top:auto}.sr-meta i{font-style:normal;font-weight:700;color:var(--ink)}
.sr-g{display:flex;align-items:center;gap:9px;color:var(--ink);font-size:.95rem}.sr-g b{font-weight:600}.sr-g .lv b{width:5px}
.dr{display:grid;gap:10px;margin-top:6px}.dr a,.dr button{display:block;text-align:left;font:inherit;color:var(--ink);text-decoration:none;background:var(--card);border:1px solid var(--line);border-radius:16px;padding:14px 16px;cursor:pointer}
.dr strong{display:block;font-size:1rem}.dr span{display:block;color:var(--sub);font-size:.9rem;margin-top:2px}.dr em{display:inline-block;font-style:normal;font-weight:700;font-size:.85rem;margin-top:8px;color:var(--red)}
.dr .k{font-size:.7rem;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--sub);margin:0 0 4px}
.sr-why{margin:16px 0 4px;padding:16px;border-radius:16px;background:var(--tint);color:var(--tint-ink);font-size:.95rem;line-height:1.5}.sr-why b{display:block;font-size:1.02rem;margin-bottom:4px}
dialog.sr-d{border:0;padding:0;max-width:560px;width:100%;max-height:92vh;border-radius:22px 22px 0 0;margin:auto auto 0;background:var(--bg);color:var(--ink)}
dialog.sr-d::backdrop{background:rgba(20,18,15,.45)}
.sr-d .in{padding:20px 20px calc(24px + env(safe-area-inset-bottom));overflow:auto;max-height:92vh}
.sr-d .x{position:sticky;top:0;float:right;width:44px;height:44px;border-radius:50%;border:0;background:var(--fill);font-size:1.3rem;cursor:pointer;color:var(--ink)}
.sr-d h3{font-size:1.35rem;line-height:1.2;margin:6px 0 4px}.sr-d .by{color:var(--sub);font-size:.9rem;margin:0}
.sr-d .q{margin:14px 0;padding:12px 14px;border-left:3px solid var(--line);background:var(--card);border-radius:0 12px 12px 0;font-size:.9rem;color:var(--sub)}
.sr-d h4{font-size:.8rem;letter-spacing:.06em;text-transform:uppercase;color:var(--sub);margin:18px 0 6px}
.sr-d ul{margin:0;padding-left:18px}.sr-d li{margin:4px 0;line-height:1.45}
.sr-d .hl li{list-style:none;margin:0 0 10px -18px;padding:12px 14px;background:var(--card);border:1px solid var(--line);border-radius:14px}.sr-d .hl a{display:inline-block;margin-top:6px;font-size:.8rem;color:var(--sub)}
.sr-d .cta{display:flex;flex-wrap:wrap;gap:10px;margin-top:18px}
.sr-d .cta a,.sr-d .cta button{flex:1 1 140px;text-align:center;padding:13px 16px;border-radius:999px;font-weight:700;text-decoration:none;font:inherit;font-weight:700;cursor:pointer}
.sr-d .cta .p{background:var(--ink);color:var(--bg);border:0}.sr-d .cta .s{background:none;border:1.5px solid var(--ink);color:var(--ink)}
.sr-d .fine{font-size:.78rem;color:var(--sub);margin-top:14px}
.thx{position:fixed;left:50%;bottom:calc(var(--tab) + env(safe-area-inset-bottom) + 14px);transform:translate(-50%,20px);opacity:0;z-index:9;max-width:min(92vw,420px);background:var(--ink);color:var(--bg);padding:12px 16px;border-radius:14px;font-size:.9rem;line-height:1.4;box-shadow:0 10px 30px rgba(0,0,0,.2);transition:opacity .25s,transform .25s;pointer-events:none}
.thx.on{opacity:1;transform:translate(-50%,0)}
@media (min-width:960px){.sr-c{flex-basis:300px}dialog.sr-d{border-radius:22px;margin:auto}}
@media (prefers-reduced-motion:reduce){.thx{transition:none}}`;

  function railHtml(list) {
    return `<section class="zsec" aria-labelledby="sr-t"><div class="sr-h"><h2 id="sr-t">Read closely</h2><button type="button" data-sr-how>How we read</button></div>
<p class="sr-k">What a brand's own page tells you before you pay, and who is behind it. Read again every day.</p>
<div class="sr-rail" role="list">${list.map((s) => `<button type="button" class="sr-c" role="listitem" data-story="${esc(s.id)}">
<div class="sr-top"><div><b data-noi18n>${esc(s.brand)}</b><strong>${esc(s.product)}</strong></div></div>
<p class="sr-heart">${esc(s.heart)}</p>
<p class="sr-g">${core.bars(grade(s).n)}<b>${grade(s).says}</b></p>
<p class="sr-meta"><span>${things(s)}</span> · <span>read ${esc(day(s.seen))}</span></p></button>`).join("")}</div></section>`;
  }
  function doorsHtml() {
    const doors = (D.doors || []).map((d) => `<a href="${esc(utm(d.href))}" target="_blank" rel="noopener" data-door="${esc(d.title)}"><p class="k">${d.kind === "ngo" ? "Social enterprise" : "Craft community"}</p><strong>${esc(d.title)}</strong><span>${esc(d.line)}</span><em>${esc(d.cta)} ↗</em></a>`).join("");
    const svc = (D.services || []).map((s) => s.tab
      ? `<button type="button" data-svc-tab="${esc(s.tab)}"><strong>${esc(s.title)}</strong><span>${esc(s.line)}</span><em>${esc(s.cta)} ›</em></button>`
      : `<a href="${esc(s.href)}" target="_blank" rel="noopener"><strong>${esc(s.title)}</strong><span>${esc(s.line)}</span><em>${esc(s.cta)} ↗</em></a>`).join("");
    return `<div class="sr-why"><b>You pay the brand, not us.</b>Boot is free. Every Buy button opens the brand's own shop, Boot takes no cut, and no brand can pay to be shown or rated higher.</div>
<section class="zsec" aria-labelledby="dr-t"><div class="sr-h"><h2 id="dr-t">Doors we open</h2></div><p class="sr-k">Makers, collectives and craft communities behind the brands here.</p><div class="dr">${doors}
<button type="button" data-suggest-ngo><p class="k">Tell us</p><strong>Know a self-help group or NGO that makes things?</strong><span>Suggest it below. A person reads every suggestion against the Zeroing standard.</span><em>Suggest one ›</em></button></div></section>
<section class="zsec" aria-labelledby="sv-t"><div class="sr-h"><h2 id="sv-t">Free from Zeroing</h2></div><div class="dr">${svc}</div></section>`;
  }
  function sheet(s) {
    let d = $("srd");
    if (!d) { d = document.createElement("dialog"); d.id = "srd"; d.className = "sr-d"; d.setAttribute("aria-labelledby", "srd-t"); document.body.appendChild(d);
      d.addEventListener("click", (e) => { if (e.target === d) d.close(); }); }
    d.innerHTML = `<div class="in"><button class="x" type="button" aria-label="Close">×</button>
<p class="by"><span data-noi18n>${esc(s.brand)}</span> · <span>${esc(s.cat)}</span></p>
<h3 id="srd-t">${esc(s.product)}</h3><p class="by">${s.price ? inr(s.price) : ""}${s.mrp && s.mrp > (s.price || 0) ? ` <s>${inr(s.mrp)}</s>` : ""}</p>
<p class="sr-g" style="margin:14px 0 2px;font-size:1.1rem">${core.bars(grade(s).n)}<b>${grade(s).says}</b></p><p class="sr-meta"><span>${things(s)}</span> · <span>read ${esc(day(s.seen))}</span></p>
<p class="sr-heart" style="margin-top:12px">${esc(s.heart)}</p>
<div class="q">“${esc(s.quote)}”<br><small>From the brand's own page, ${esc(day(s.checked))}.</small></div>
${lacks(s).length ? `<h4>Not on the page</h4><ul>${lacks(s).slice(0, 5).map((x) => `<li>${esc(x.charAt(0).toUpperCase() + x.slice(1))}</li>`).join("")}</ul>` : ""}
<h4>Ask the brand</h4><p style="margin:0">${esc(s.ask)}</p>
<h4>Who's behind it</h4><ul class="hl">${s.highlights.map((h) => `<li>${esc(h.text)}<br><a href="${esc(h.href)}" target="_blank" rel="noopener">${esc(h.src)} ↗</a></li>`).join("")}</ul>
<div class="cta"><a class="p" href="${esc(utm(s.url))}" target="_blank" rel="noopener" data-buy="${esc(s.brand)}">Buy from ${esc(s.brand)} ↗</a><button class="s" type="button" data-check-now="${esc(s.url)}">Read it live</button></div>
<p class="fine">This is about the page, not how good the product is. Highlights are from the articles linked, in our words. No brand paid to be here.</p></div>`;
    d.querySelector(".x").onclick = () => d.close();
    d.querySelector("[data-check-now]").onclick = () => { d.close(); const u = $("purl"); if (u) { u.value = s.url; document.querySelector('[data-tab="product"]')?.click(); setTimeout(() => $("pgo")?.click(), 50); } };
    typeof d.showModal === "function" ? d.showModal() : d.setAttribute("open", "");
    track("story_open", { id: s.id, brand: s.brand });
  }
  function howSheet() {
    sheet.__how = sheet.__how || (() => { const d = document.createElement("dialog"); d.className = "sr-d"; document.body.appendChild(d); d.addEventListener("click", (e) => { if (e.target === d) d.close(); }); return d; })();
    const d = sheet.__how;
    d.innerHTML = `<div class="in"><button class="x" type="button" aria-label="Close">×</button><h3>How we read a page</h3>
<p>Every day, Boot opens the brand's own product page and asks the same plain questions: who made it, where, what is in it, how to use it, what it costs, and what happens if you send it back.</p>
<ul class="gk"><li>${core.bars(3)}<span><b>Tells you a lot</b> Two in three answers or more</span></li><li>${core.bars(2)}<span><b>Tells you some</b> Half or more</span></li><li>${core.bars(1)}<span><b>Leaves a lot out</b> Less than half</span></li></ul>
<p>It is about the page, not how good the product is. If a page leaves a lot out, ask the brand before you buy.</p>
<p><a href="how.html#gold">All the questions</a></p>
<p class="fine">Brands can't pay to appear, to be read, or to be rated higher. If we read a page wrongly, the brand can ask us to look again from My brand.</p></div>`;
    d.querySelector(".x").onclick = () => d.close(); d.showModal ? d.showModal() : d.setAttribute("open", "");
  }
  let thxT;
  function thank(brand) {
    let t = $("thx"); if (!t) { t = document.createElement("div"); t.id = "thx"; t.className = "thx"; t.setAttribute("role", "status"); document.body.appendChild(t); }
    t.textContent = `Off to ${brand}'s own shop. You pay them directly. Thank you for buying homegrown.`;
    t.classList.add("on"); clearTimeout(thxT); thxT = setTimeout(() => t.classList.remove("on"), 4200);
  }

  function mount() {
    if (!D || !$("v-find")) return;
    if (!$("sr-css")) { const st = document.createElement("style"); st.id = "sr-css"; st.textContent = css; document.head.appendChild(st); }
    if (!$("sr-rail-box")) { const box = document.createElement("div"); box.id = "sr-rail-box"; document.getElementById("picks")?.after(box); }
    if (!$("sr-doors-box")) { const box = document.createElement("div"); box.id = "sr-doors-box"; const sg = $("sugg"); sg && sg.before(box); }
    const list = D.stories.filter((x) => x.gold && !x.gone && x.gold[0] / x.gold[1] >= .4).sort((a, b) => b.gold[0] / b.gold[1] - a.gold[0] / a.gold[1]);
    $("sr-rail-box").innerHTML = railHtml(list);
    $("sr-doors-box").innerHTML = doorsHtml();
    window.dispatchEvent(new Event("boot:i18n"));
  }
  document.addEventListener("click", (e) => {
    const c = e.target.closest("[data-story]"); if (c && D) { const s = D.stories.find((x) => x.id === c.dataset.story); if (s) sheet(s); return; }
    if (e.target.closest("[data-sr-how]")) { howSheet(); return; }
    const tb = e.target.closest("[data-svc-tab]"); if (tb) { document.querySelector(`[data-tab="${tb.dataset.svcTab}"]`)?.click(); scrollTo(0, 0); return; }
    if (e.target.closest("[data-suggest-ngo]")) { const w = $("swhy"); $("sugg")?.scrollIntoView({ behavior: "smooth", block: "center" }); if (w && !w.value) w.value = "Self-help group / NGO: "; setTimeout(() => $("sbrand")?.focus(), 400); return; }
    const by = e.target.closest("[data-buy]"); if (by) { thank(by.dataset.buy); track("story_buy", { brand: by.dataset.buy }); return; }
    const hit = e.target.closest(".item a.hit, .item .go"); if (hit) { const it = hit.closest(".item"); const b = it && it.querySelector(".b"); if (b) thank(b.textContent.trim()); }
    const dr = e.target.closest("[data-door]"); if (dr) track("door_open", { title: dr.dataset.door });
  });
  fetch("stories.json").then((r) => r.json()).then((d) => { D = d; mount(); }).catch(() => {});
})();
