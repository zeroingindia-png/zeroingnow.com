// 50% off what? Three numbers, one honest answer. Nothing typed here leaves the phone.
(() => {
  const g = (i) => document.getElementById(i), inr = (n) => "₹" + Math.round(n).toLocaleString("en-IN"), num = (i) => Math.max(0, +g(i).value || 0);
  const track = (e, p) => { try { window.posthog && window.posthog.capture(e, p); } catch { /* fine */ } };
  function sum() {
    const n = num("n"), w = num("w"), l = num("l"), top = Math.max(n, w, l, 1);
    for (const [i, v, t] of [["bw", w, "Crossed out"], ["bl", l, "Last month"], ["bn", n, "Now"]]) { g(i).style.width = Math.max(44, (v / top) * 100) + "%"; g(i).textContent = v ? `${t} · ${inr(v)}` : `${t} · ?`; }
    const claim = w > n && w ? Math.round((1 - n / w) * 100) : 0, real = l > n && l ? Math.round((1 - n / l) * 100) : 0;
    g("a").textContent = !n ? "Type the sale price." : !l ? "You need last month's price to know." : n > l ? `It was cheaper last month, by ${inr(n - l)}.` : n === l ? "You save nothing. It cost the same last month." : `You really save ${inr(l - n)}.`;
    g("b").textContent = !n || !l ? (claim ? `The page says ${claim}% off.` : "") : claim ? `The page says ${claim}% off. Against last month's lowest price, it's ${n > l ? "0" : real}% off.` : real ? `That's ${real}% below last month's lowest price.` : "";
  }
  ["n", "w", "l"].forEach((i) => g(i).addEventListener("input", sum)); sum();
  g("go").addEventListener("click", async () => {
    const P = window.BootPrices, r = g("r"); let u = g("u").value.trim(); if (!u) { r.innerHTML = "<p>Paste a product link first.</p>"; g("u").focus(); return; } if (!/^https?:/i.test(u)) u = "https://" + u;
    r.innerHTML = "<p>Looking…</p>"; await P?.ready; const k = P?.get(u); track("sale_lookup", { hit: Boolean(k) });
    if (k && !k.gone) { g("n").value = k.price; g("l").value = k.low; g("w").value = k.mrp || k.price; sum(); r.innerHTML = `<p><b>Found it in Boot's record.</b></p><p>The numbers above are filled in. Boot has watched this price since ${P.date(k.since)}.${k.full ? "" : " That is less than 30 days, so ask the shop for its lowest too."}</p>`; g("n").scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth", block: "center" }); return; }
    r.innerHTML = `<p>Boot isn't watching this price yet, so it can't tell you last month's.</p><p>It can still read the page for you.</p>`; const a = document.createElement("a"); a.className = "cta"; a.textContent = "Check this product"; a.href = "./?url=" + encodeURIComponent(u); r.append(a);
  });
  g("cp").addEventListener("click", () => navigator.clipboard.writeText(g("q").textContent).then(() => { g("cm").textContent = "Copied."; }, () => { g("cm").textContent = "Select the text above and copy it."; }));
})();
