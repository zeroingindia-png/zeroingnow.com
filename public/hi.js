// zeroingnow.com in Hindi: the switch in the header and the walker for the page. The words are in hi-words.js, asked for only when they are needed.
(() => {
  let HI = {}, RX = [];
  const KEY = "z:lang"; let lang = "en";
  try { lang = localStorage.getItem(KEY) || ((navigator.language || "").startsWith("hi") ? "hi" : "en"); } catch { /* storage off */ }
  if (/[?&]lang=hi\b/.test(location.search)) lang = "hi"; if (/[?&]lang=en\b/.test(location.search)) lang = "en";
  const tr = (s) => { const k = s.replace(/\s+/g, " ").trim(); if (!k) return null; if (HI[k]) return s.replace(/\S[\s\S]*\S|\S/, HI[k]);
    for (const [re, to] of RX) if (re.test(k)) return s.replace(/\S[\s\S]*\S|\S/, k.replace(re, to)); return null; };
  const SKIP = "script,style,code,pre,blockquote,input,textarea,[data-noi18n]";
  function walk(root) {
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let n;
    while ((n = w.nextNode())) { const p = n.parentElement; if (!p || p.closest(SKIP)) continue; const t = tr(n.nodeValue); if (t) n.nodeValue = t; }
    root.querySelectorAll?.("[placeholder],[aria-label]").forEach((e) => ["placeholder", "aria-label"].forEach((a) => { const v = e.getAttribute(a), t = v && tr(v); if (t) e.setAttribute(a, t); }));
  }
  const css = document.createElement("style");
  css.textContent = `@font-face{font-family:Hind;src:url(/fonts/hind-400.woff2) format("woff2");font-weight:400 500;font-display:swap;unicode-range:U+0900-097F,U+200C-200D,U+20B9,U+25CC,U+A8E0-A8FF}
@font-face{font-family:Hind;src:url(/fonts/hind-600.woff2) format("woff2");font-weight:600 900;font-display:swap;unicode-range:U+0900-097F,U+200C-200D,U+20B9,U+25CC,U+A8E0-A8FF}
html.hi body{font-family:var(--sans,system-ui),Hind,sans-serif;line-height:1.65}html.hi h1,html.hi h2,html.hi h3,html.hi .display{font-family:inherit;font-weight:700;line-height:1.3;letter-spacing:0}
html.hi body,html.hi button,html.hi input{font-family:"General Sans",system-ui,Hind,sans-serif}
.zlang{border:1px solid currentColor;background:none;color:inherit;border-radius:999px;padding:0 14px;min-height:40px;font:600 .9rem/1 system-ui,Hind,sans-serif;cursor:pointer;opacity:.9}`;
  document.head.appendChild(css);
  function start() {
    const menu = document.getElementById("menu-open"), host = menu ? menu.parentElement : document.querySelector("header");
    if (host && !document.getElementById("zlang")) {
      const b = document.createElement("button"); b.id = "zlang"; b.type = "button"; b.className = "zlang"; b.dataset.noi18n = "";
      b.textContent = lang === "hi" ? "English" : "हिंदी"; b.setAttribute("aria-label", lang === "hi" ? "Switch to English" : "हिंदी में देखें");
      b.addEventListener("click", () => { try { localStorage.setItem(KEY, lang === "hi" ? "en" : "hi"); } catch { /* ignore */ } location.href = location.pathname + (lang === "hi" ? "?lang=en" : "?lang=hi") + location.hash; });
      menu ? host.insertBefore(b, menu) : host.appendChild(b);
    }
    if (lang === "hi") {
      try { localStorage.setItem(KEY, "hi"); } catch { /* ignore */ }
      document.documentElement.lang = "hi"; document.documentElement.classList.add("hi"); const go = () => { ({ HI, RX } = window.ZWORDS); walk(document.body); new MutationObserver((ms) => ms.forEach((m) => m.addedNodes.forEach((x) => { const n = x.nodeType === 1 ? x : x.nodeType === 3 ? x.parentElement : null; if (n) walk(n); /* a message written later is a bare piece of text */ }))).observe(document.body, { childList: true, subtree: true }); };
      if (window.ZWORDS) go(); else { addEventListener("z:words", go, { once: true }); const w = document.createElement("script"); w.src = "/hi-words.js"; document.head.appendChild(w); }
    } else { try { localStorage.setItem(KEY, "en"); } catch { /* ignore */ } }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
