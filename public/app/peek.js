// Someone tapped a picture on the website. While the list loads, the app already shows that picture, its name and its maker,
// so a slow phone never shows an empty page. What was tapped waits in this tab only (public/things.js) and is used once.
(() => {
  let p = null; try { p = JSON.parse(sessionStorage.getItem("zeroing:peek")); sessionStorage.removeItem("zeroing:peek"); } catch { return; }
  if (!p || location.hash.split("?")[0] !== "#/t/" + p.id || !/^https:\/\//.test(p.i || "")) return;
  const v = document.getElementById("view"), el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x) e.textContent = x; return e; }; if (!v) return;
  const s = el("section", "pkbox"), f = el("div", "pkim"), i = el("img"); i.alt = ""; i.referrerPolicy = "no-referrer"; i.src = p.i; i.onerror = () => f.remove(); f.append(i);
  let hi = false; try { hi = localStorage.getItem("z:lang") === "hi"; } catch { /* English */ }
  s.append(f, el("p", "sub sm", [p.b, p.p].filter(Boolean).join(", ")), el("h1", "h2", p.n), el("p", "", p.w || ""), el("p", "sub sm", hi ? "बाक़ी आ रहा है…" : "Getting the rest…")); v.replaceChildren(s);
})();
