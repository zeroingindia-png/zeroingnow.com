// Boot and Zeroing as installed apps: a page of ours that lives outside this app's own folder opens over it, full screen, with a way back.
// Without this the phone shows its browser bar and the web address on top, and the app stops feeling like one. In a browser tab nothing changes.
(() => {
  const own = /^\/(boot|app)\//.exec(location.pathname)?.[0]; if (!own || window.top !== window.self) return;
  const app = () => !!window.ZNative || navigator.standalone === true || matchMedia("(display-mode: standalone)").matches || matchMedia("(display-mode: fullscreen)").matches || document.referrer.startsWith("android-app://");
  const hi = () => (document.documentElement.lang || "").startsWith("hi"), LEAVE = /\/downloads\/|\.(apk|pdf|zip|csv|xml|txt|jpg|png)$/i; let box = null;
  const mine = (u) => u.origin === location.origin || u.hostname === "zeroingnow.com";
  // Boot already gives every open sheet its own step for the phone's Back (app.js). Elsewhere this makes one.
  function shut(back) { if (!box) return; const b = box, own1 = b.dataset.step; box = null; document.documentElement.style.overflow = ""; if (b.open) b.close(); b.remove(); if (back && own1 && history.state?.inside) history.back(); }
  function open(u) {
    const here = location.origin + u.pathname + u.search + u.hash, hue = getComputedStyle(document.body), d = document.createElement("dialog"); d.className = "over"; d.setAttribute("aria-label", "Zeroing");
    d.innerHTML = `<style>dialog.over{border:0;padding:0;margin:0;width:100vw;max-width:none;height:100dvh;max-height:none;background:${hue.backgroundColor};color:${hue.color};flex-direction:column}dialog.over[open]{display:flex}.over header{flex:none;display:flex;align-items:center;min-height:52px;padding:env(safe-area-inset-top) 6px 0;border-bottom:1px solid rgba(128,120,105,.25)}.over .x{display:inline-flex;align-items:center;gap:6px;min-height:48px;padding:0 12px;border:0;background:none;color:inherit;font:600 1rem/1 inherit;font-family:inherit;cursor:pointer}.over iframe{flex:1;width:100%;border:0;background:inherit}</style><header><button type="button" class="x"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg><span>${hi() ? "वापस" : "Back"}</span></button></header><iframe title="Zeroing"></iframe>`;
    const f = d.querySelector("iframe"); f.addEventListener("load", () => { let l; try { l = f.contentWindow.location; } catch { return; } if (l.pathname.startsWith(own)) { const to = l.href; shut(false); location.href = to; } }); // a link in there that leads home goes home
    d.querySelector(".x").onclick = () => shut(true); d.addEventListener("close", () => { if (box === d) shut(false); }); d.addEventListener("cancel", (e) => { e.preventDefault(); shut(true); });
    document.body.appendChild(d); d.showModal(); document.documentElement.style.overflow = "hidden"; box = d; if (!history.state?.over) { d.dataset.step = 1; history.pushState({ ...(history.state || {}), inside: 1 }, ""); } f.contentWindow.location.replace(here); // replace, so the phone's Back closes this in one step
  }
  addEventListener("popstate", () => { if (box && !history.state?.inside && !history.state?.over) shut(false); });
  document.addEventListener("click", (e) => {
    const a = e.target.closest?.("a[href]"); if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || a.hasAttribute("download") || !app()) return;
    let u; try { u = new URL(a.href, location.href); } catch { return; } if (!/^https?:$/.test(u.protocol) || !mine(u) || u.pathname.startsWith(own) || LEAVE.test(u.pathname)) return;
    e.preventDefault(); if (box) shut(false); open(u);
  });
})();
// Moving between Zeroing and Boot should feel like one app: the other one's first page is fetched quietly once this one has settled, and any page of ours starts loading the moment a finger touches its link.
(() => {
  const c = navigator.connection || {}; if (c.saveData || /2g/.test(c.effectiveType || "")) return; const had = new Set();
  const warm = (href) => { let u; try { u = new URL(href, location.href); } catch { return; } u.hash = ""; if (u.origin !== location.origin || had.has(u.href) || u.pathname === location.pathname || /\.(apk|pdf|zip|csv|xml|txt|jpg|png|mp4)$/i.test(u.pathname)) return; had.add(u.href); const l = document.createElement("link"); l.rel = "prefetch"; l.href = u.href; document.head.appendChild(l); };
  addEventListener("load", () => setTimeout(() => (window.requestIdleCallback || setTimeout)(() => warm(location.pathname.startsWith("/app/") ? "/boot/" : "/app/")), 3500));
  addEventListener("pointerdown", (e) => { const a = e.target.closest?.("a[href]"); if (a) warm(a.href); }, { passive: true });
})();
