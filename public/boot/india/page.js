// The map on its own pages: language, the address bar, and where things open.
(() => { const q = new URLSearchParams(location.search), el = document.getElementById("indiamap"), b = document.getElementById("lang"), root = document.documentElement; let hi = false; try { hi = (localStorage.getItem("boot:lang") || localStorage.getItem("z:lang") || "") === "hi"; } catch { /* storage off */ }
  let map; const go = () => { root.classList.toggle("hi", hi); root.lang = hi ? "hi" : "en-IN"; b.textContent = hi ? "English" : "हिंदी";
    map = window.IndiaMap(el, { hi, base: "", state: map ? map.at()[0] : el.dataset.state, district: map ? "" : q.get("d") || "", thing: (g) => `../guides/${g}.html`, maker: (m) => `../brands/${m}.html`, search: (w) => `../?q=${encodeURIComponent(w)}`, sell: "https://zeroingnow.com/sell.html", names: (s) => `../names/${s}.html`,
      moved: (s, d) => { try { const same = s === el.dataset.state; history.replaceState(null, "", location.pathname + (d || !same ? "?" + [same ? "" : "s=" + s, d && "d=" + d].filter(Boolean).join("&") : "")); } catch { /* a file preview */ } } }); };
  if (q.get("s")) el.dataset.state = q.get("s").replace(/[^a-z-]/g, ""); go(); b.onclick = () => { hi = !hi; try { localStorage.setItem("boot:lang", hi ? "hi" : "en"); localStorage.setItem("z:lang", hi ? "hi" : "en"); } catch { /* storage off */ } go(); };
  document.querySelector(".indl")?.addEventListener("click", (e) => { const a = e.target.closest('a[href^="?d="]'); if (!a) return; e.preventDefault(); map.open(el.dataset.state, a.getAttribute("href").slice(3)); });
})();
