// "Remember this device?" One clear choice, asked once, never before the visitor has looked around.
// Yes: PostHog keeps an anonymous ID (cookie + local storage) so we can see whether people come back.
// No, or no answer: counts stay cookieless. Shared by zeroingnow.com and Boot through the same key.
(() => {
  const KEY = "z:consent";
  let v = null; try { v = localStorage.getItem(KEY); } catch { return; }
  if (v === "yes" || v === "no" || navigator.doNotTrack === "1" || navigator.globalPrivacyControl || navigator.webdriver || /[?&]nointake\b/.test(location.search)) return;
  const hi = document.documentElement.lang === "hi" || (() => { try { return localStorage.getItem("z:lang") === "hi"; } catch { return false; } })();
  const T = hi
    ? { h: "क्या हम यह डिवाइस याद रखें?", p: "इससे हमें पता चलता है कि लोग दोबारा आते हैं या नहीं, ताकि हम सही ऐप बनाएँ। न नाम, न ईमेल, न विज्ञापन। कभी भी बदल सकते हैं।", y: "हाँ, याद रखें", n: "नहीं, धन्यवाद", m: "विवरण" }
    : { h: "Can we remember this device?", p: "It tells us whether people come back, so we build the right app. No name, no email, no ads. You can change this any time.", y: "Remember this device", n: "No thanks", m: "Details" };
  const more = location.pathname.startsWith("/boot") ? "/boot/how.html" : "/legal.html";
  // Never on top of something a person is about to press: a product and its buy button, the bag, the promise tag, sign-in, an open menu or an open sheet.
  const busy = () => document.documentElement.classList.contains("menu-on") || !!document.querySelector(".zpop.show,dialog[open]") || (location.pathname.startsWith("/app") && /^#\/(t|bag|trial|promise|join|orders|store|choose|list)\b/.test(location.hash));
  function show() {
    if (document.getElementById("zconsent")) return;
    const d = document.createElement("div"); d.id = "zconsent"; d.setAttribute("role", "dialog"); d.setAttribute("aria-label", T.h); d.dataset.noi18n = "";
    d.innerHTML = `<b>${T.h}</b><p>${T.p} <a href="${more}">${T.m}</a></p><div><button type="button" data-v="no">${T.n}</button><button type="button" data-v="yes">${T.y}</button></div>`;
    d.addEventListener("click", (e) => {
      const b = e.target.closest("button[data-v]"); if (!b) return;
      try { localStorage.setItem(KEY, b.dataset.v); } catch { /* ignore */ }
      if (window.posthog?.capture) window.posthog.capture("consent", { choice: b.dataset.v });
      d.remove();
    });
    const s = document.createElement("style");
    s.textContent = `#zconsent{position:fixed;left:12px;right:12px;bottom:calc(80px + env(safe-area-inset-bottom));z-index:60;max-width:440px;margin:0 auto;background:#faf7f1;color:#24211d;border:1px solid rgba(36,33,29,.12);border-radius:18px;padding:16px 18px;box-shadow:0 14px 40px rgba(36,33,29,.14);font:400 15px/1.5 "Anek Latin",Hind,system-ui,"Anek Devanagari",Hind,sans-serif}
#zconsent b{display:block;font-size:1rem;font-weight:600;margin-bottom:4px}#zconsent p{margin:0 0 12px;color:#5c564e;font-size:.9rem}#zconsent a{color:#24211d}
#zconsent div{display:flex;gap:8px;justify-content:flex-end}#zconsent button{font:inherit;font-weight:600;border-radius:999px;padding:10px 16px;cursor:pointer;border:1px solid rgba(36,33,29,.2);background:none;color:#24211d}
#zconsent button[data-v=yes]{background:#24211d;color:#faf7f1;border-color:#24211d}@media (min-width:900px){#zconsent{bottom:24px;left:auto;right:24px;margin:0}}`;
    document.head.appendChild(s); document.body.appendChild(d);
    const look = () => { d.style.display = busy() ? "none" : ""; }; addEventListener("hashchange", look); new MutationObserver(look).observe(document.documentElement, { attributes: true, attributeFilter: ["class"] }); look();
  }
  // ask after the visitor has had a look: 20 seconds, or their second page
  let seen = 0; try { seen = +(sessionStorage.getItem("z:pv") || 0) + 1; sessionStorage.setItem("z:pv", seen); } catch { /* ignore */ }
  // one card at a time: never over the welcome note, and only from the second page on
  const calm = () => (busy() ? setTimeout(calm, 8000) : show());
  if (seen >= 2) setTimeout(calm, 2500);
})();
