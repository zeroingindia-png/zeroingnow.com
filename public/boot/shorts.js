// Shorts: seven cards a day, swipe up for the next. It ends, on purpose.
(() => {
  const P = window.BootPrices, esc = P?.esc || ((s) => s), N = 7, dayNo = Math.floor((Date.now() + 5.5 * 3600e3) / 864e5);
  const T = (s) => (window.BootI18n ? window.BootI18n.t(s) : s), track = (e, p) => { try { window.posthog && window.posthog.capture(e, p); } catch { /* fine */ } };
  let all = [], d;
  const pick = (day) => { // five makers and two label lessons, a new set every day
    const m = all.filter((c) => c.k === "maker"), l = all.filter((c) => c.k !== "maker"); if (!m.length) return [];
    const a = Array.from({ length: 5 }, (_, i) => m[(day * 5 + i) % m.length]), b = Array.from({ length: 2 }, (_, i) => l[(day * 2 + i) % l.length]);
    return [a[0], a[1], b[0], a[2], a[3], b[1], a[4]];
  };
  const css = `dialog.sh{border:0;padding:0;margin:0;width:100vw;height:100dvh;max-width:none;max-height:none;background:var(--bg);color:var(--ink)}dialog.sh::backdrop{background:var(--bg)}
.sh .dk{height:100dvh;overflow-y:auto;scroll-snap-type:y mandatory;scrollbar-width:none;overscroll-behavior:contain}.sh .dk::-webkit-scrollbar{display:none}
.sh article{height:100dvh;scroll-snap-align:start;scroll-snap-stop:always;display:grid;align-content:center;padding:84px 26px calc(40px + env(safe-area-inset-bottom));max-width:560px;margin:0 auto;gap:16px}
.sh .kk{font-size:.86rem;color:var(--sub)}.sh h2{font:italic 400 clamp(2.1rem,9.4vw,3.1rem)/1.06 var(--serif);letter-spacing:-.005em;margin:0;text-wrap:balance}.sh p.bx{font-size:1.14rem;line-height:1.58;margin:0}
.sh .lk{display:flex;flex-wrap:wrap;gap:6px 20px;font-weight:600;font-size:.95rem}.sh .lk a,.sh .lk button{color:inherit;background:none;border:0;padding:10px 0;font:inherit;cursor:pointer;text-decoration:underline;text-decoration-color:var(--line);text-underline-offset:4px}
.sh .tp{position:fixed;top:0;left:0;right:0;z-index:2;display:flex;align-items:center;gap:12px;padding:calc(12px + env(safe-area-inset-top)) 18px 10px;background:var(--bg)}.sh .br{flex:1;display:flex;gap:4px}.sh .br i{flex:1;height:3px;border-radius:2px;background:var(--line)}.sh .br i.on{background:var(--ink)}
.sh .xx{width:44px;height:44px;border:0;border-radius:50%;background:var(--fill);color:inherit;font-size:1.3rem;cursor:pointer}.sh .nx{position:absolute;left:0;right:0;bottom:calc(14px + env(safe-area-inset-bottom));text-align:center;color:var(--sub);font-size:.85rem;pointer-events:none}.sh article{position:relative}`;
  function open(day = dayNo) {
    const set = pick(day); if (!set.length) return;
    if (!d) { const s = document.createElement("style"); s.textContent = css; document.head.appendChild(s); d = document.createElement("dialog"); d.className = "sh"; d.setAttribute("aria-label", "Shorts"); document.body.appendChild(d); }
    d.innerHTML = `<div class="tp"><div class="br" aria-hidden="true">${set.map(() => "<i></i>").join("")}</div><button type="button" class="xx" aria-label="Close">×</button></div><div class="dk" tabindex="0">${set.map((c, i) => `<article data-i="${i}"><span class="kk">${c.k === "maker" ? `<span data-noi18n>${esc(c.b)}${c.p ? " · " + esc(c.p) : ""}</span>` : "Know your label"}</span><h2 lang="en">${esc(c.t)}</h2><p class="bx" lang="en">${esc(c.x)}</p><div class="lk">${c.k === "maker" ? `<a href="brands/${esc(c.id)}.html">Meet them</a>${c.src ? `<a href="${esc(c.src)}" target="_blank" rel="noopener">Source</a>` : ""}` : ""}<button type="button" data-shr="${i}">Share</button></div>${i === 0 ? '<span class="nx">Swipe up</span>' : ""}</article>`).join("")}
<article data-i="${set.length}"><h2>That's today's seven.</h2><p class="bx">New ones tomorrow. Nothing here is endless, so you can go and make something.</p><div class="lk"><button type="button" data-prev="${day - 1}">See yesterday's</button><button type="button" data-end>Back to the shop</button></div></article></div>`;
    const bars = d.querySelectorAll(".br i"), dk = d.querySelector(".dk"); let best = -1;
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (!e.isIntersecting) return; const i = +e.target.dataset.i; bars.forEach((b, j) => b.classList.toggle("on", j <= i)); if (i > best) { best = i; if (i === set.length) track("shorts_done", {}); } }), { root: dk, threshold: 0.6 });
    d.querySelectorAll("article").forEach((a) => io.observe(a));
    d.onclick = async (e) => {
      if (e.target.closest(".xx,[data-end]")) d.close();
      const pv = e.target.closest("[data-prev]"); if (pv) open(+pv.dataset.prev);
      const s = e.target.closest("[data-shr]"); if (s) { const c = set[+s.dataset.shr], text = `${c.t}\n\n${c.x}\n\nFrom Boot: https://zeroingnow.com/boot/${c.id ? "brands/" + c.id + ".html" : ""}`; track("short_shared", { kind: c.k }); if (navigator.share) { try { await navigator.share({ text }); } catch { /* closed */ } } else window.open("https://wa.me/?text=" + encodeURIComponent(text), "_blank", "noopener"); }
    };
    dk.onkeydown = (e) => { const k = { ArrowDown: 1, " ": 1, ArrowUp: -1 }[e.key]; if (k) { e.preventDefault(); dk.scrollBy({ top: k * dk.clientHeight, behavior: "smooth" }); } };
    if (!d.open) d.showModal(); dk.scrollTop = 0; dk.focus({ preventScroll: true }); track("shorts_open", {});
  }
  window.BootShorts = { open, first: () => pick(dayNo)[0], T };
  fetch("shorts.json").then((r) => r.json()).then((a) => { all = a; window.dispatchEvent(new Event("boot:shorts")); if (/[#&?]shorts/.test(location.hash + location.search)) open(); }).catch(() => {});
})();
