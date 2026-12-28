// A row of real things, each with the one line that sets its maker apart. A tap opens that thing in the Zeroing app.
// [data-things="home"]: one thing from each maker, in a new order every day. [data-things="shop"]: everything from the brands that work with Zeroing, taken in turns.
(() => {
  const boxes = [...document.querySelectorAll("[data-things]")]; if (!boxes.length) return;
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x) e.textContent = x; return e; };
  const day = Math.floor((Date.now() + 198e5) / 864e5), mix = (s) => { let h = day * 2654435761 >>> 0; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0; return h; };
  const stir = (l) => [...l].sort((a, b) => mix(a[0]) - mix(b[0]));
  const turns = (l) => { const n = {}; return stir(l).map((x, i) => [n[x[2]] = (n[x[2]] || 0) + 1, i, x]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map((x) => x[2]); };
  const asked = /[?&]lang=(hi|en)\b/.exec(location.search)?.[1], hindi = () => { try { return (asked || localStorage.getItem("z:lang")) === "hi"; } catch { return asked === "hi"; } };
  const lines = () => new Promise((ok) => { if (!hindi()) return ok({}); const s = document.createElement("script"); s.src = "/app/hi.js"; s.onload = () => ok(window.ZHIL || {}); s.onerror = () => ok({}); document.head.append(s); });
  function draw(box, d, hi) {
    const shop = box.dataset.things === "shop", list = shop ? turns(d.ours).slice(0, 15) : stir(d.makers), ul = box.querySelector("ul"); let shown = 0; ul.textContent = "";
    const card = ([gid, name, id, brand, place, only, img]) => {
      const li = el("li"), a = el("a"), pic = el("span", "th-im"), im = el("img"); a.href = "/app/#/t/" + gid; im.alt = ""; im.decoding = "async"; im.referrerPolicy = "no-referrer"; im.loading = shown < 3 ? "eager" : "lazy"; im.onerror = () => { li.remove(); more(); }; im.src = img;
      pic.append(im); a.append(pic, el("b", shop ? "th-n" : "th-l", shop ? name : hi[id] || only), el("span", "th-m", (shop ? [brand] : [name, brand, place]).filter(Boolean).join(" · "))); a.dataset.noi18n = ""; li.append(a);
      // a tap answers at once: the card says so, and the app starts with this picture while its list loads (app/peek.js)
      a.addEventListener("click", () => { try { sessionStorage.setItem("zeroing:peek", JSON.stringify({ id: gid, n: name, b: brand, p: place, w: hi[id] || only, i: im.currentSrc || img })); } catch { /* fine */ } a.classList.add("go"); a.querySelector(".th-m").textContent = hindi() ? "खुल रहा है…" : "Opening…"; });
      return li;
    };
    const more = () => { const x = list[shown]; if (!x) return; const li = card(x); shown++; ul.insertBefore(li, ul.querySelector(".th-all")); }; // a shop that won't lend its picture steps aside for the next maker
    const all = el("li", "th-all"), go = el("a"); go.href = "/app/" + (shop ? "#/store" : ""); go.append(el("b", "", hindi() ? "सब देखें" : "See them all"), el("span", "", shop ? (hindi() ? "एक थैला, कई ब्रांड" : "One bag, several brands") : hindi() ? `${d.live} चीज़ें, नाम के साथ` : `${d.live.toLocaleString("en-IN")} products, by name`)); go.dataset.noi18n = ""; all.append(go); ul.append(all);
    for (let i = 0; i < 12; i++) more(); box.classList.add("on");
  }
  const start = () => Promise.all([fetch("/boot/things.json").then((r) => r.json()), lines()]).then(([d, hi]) => boxes.forEach((b) => draw(b, d, hi))).catch(() => boxes.forEach((b) => b.remove()));
  // back again from the app: the cards are themselves
  addEventListener("pageshow", (e) => { if (e.persisted) start(); });
  // someone who reaches for the row gets the app's list early, unless their phone is saving data
  let early = false; const ahead = () => { const c = navigator.connection || {}; if (early || c.saveData || /2g/.test(c.effectiveType || "")) return; early = true;
    fetch("/app/").then((r) => r.text()).then((h) => { for (const m of h.matchAll(/(?:href|src)="([^"]+\.(?:js|css|json)\?v=[^"]+)"/g)) { const l = document.createElement("link"); l.rel = "prefetch"; l.href = new URL(m[1], location.origin + "/app/").pathname + "?" + m[1].split("?")[1]; document.head.append(l); } }).catch(() => {}); };
  boxes.forEach((b) => ["pointerdown", "scroll"].forEach((t) => (b.querySelector("ul") || b).addEventListener(t, ahead, { passive: true, once: true })));
  if (document.readyState === "loading") addEventListener("DOMContentLoaded", start); else start(); // after hi.js, which sets the language
})();
