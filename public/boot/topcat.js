// Category intro and "top rated by shoppers" strip in Find. Each category speaks to the people who buy it.
(() => {
  const API = () => window.BOOT_ENGINE || "";
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const INTRO = {
    Skincare: ["For skin that reacts, and people who read the back first.", "Rated on results after weeks of use, gentleness, and a full ingredient list."],
    "Hair and body": ["For everyday care without the guesswork.", "Rated on results, gentleness, feel and a full label."],
    Clothing: ["For people who want it to last past the tenth wash.", "Rated on true size, fabric, stitching and how it washes."],
    Accessories: ["For things you carry every day.", "Rated on build, comfort and how they hold up after months."],
    Food: ["For a pantry you can read.", "Rated on taste, freshness, honest ingredients and price per 100 g."],
    Home: ["For homes built slowly, piece by piece.", "Rated on build, finish and how it holds up in daily use."],
    Stationery: ["For people who still write things down.", "Rated on paper, binding and how it holds up."],
    "Toys and kids": ["For small hands, and the grown-ups who check first.", "Rated on safety, build, and whether a child goes back to it."],
    "Art and culture": ["For your wall, and for the painter's name beside it.", "Rated on the work, how it's packed, and whether the artist is named."],
    "Experiences and services": ["For days you'll still talk about later.", "Rated on the guide, what was promised, safety and who earns from it."],
    Wellness: ["For your body, without the whispering.", "Rated on comfort, leaks, washing and how long it lasts."],
  };
  const cache = {};
  window.BootTop = async (cat, el, items) => {
    if (!el) return;
    const i = INTRO[cat]; if (!i) { el.innerHTML = ""; return; }
    el.innerHTML = `<div class="ct"><p class="ct-h">${esc(i[0])}</p><p class="ct-s">${esc(i[1])}</p><div class="ct-top"></div></div>`;
    const box = el.querySelector(".ct-top");
    try {
      const d = cache[cat] || (cache[cat] = await (await fetch(API() + "/api/top?cat=" + encodeURIComponent(cat))).json());
      const byId = new Map(items.map((x) => ["guide:" + x.gid, x]));
      const top = (d.top || []).map((t) => ({ ...t, it: byId.get(t.item) })).filter((t) => t.it).slice(0, 5);
      box.innerHTML = top.length
        ? `<p class="ct-l">Top rated by shoppers</p><ol class="ct-list">${top.map((t) => `<li><a href="guides/${esc(t.it.gid)}.html"><b>${esc(t.it.name)}</b><span>${esc(t.it.brand)}</span></a><em>${t.score}<small>/5 · ${t.ratings} ratings${t.would_again != null ? ` · ${t.would_again}% again` : ""}</small></em></li>`).join("")}</ol>`
        : `<p class="ct-l">No top list yet. A product needs three honest ratings to be ranked. Open any guide and be the first.</p>`;
    } catch { box.innerHTML = ""; }
  };
  if (!document.getElementById("ct-css")) {
    const s = document.createElement("style"); s.id = "ct-css";
    s.textContent = `.ct{margin:14px 0 4px;padding:16px;border-radius:16px;background:var(--card);border:1px solid var(--line)}.ct-h{font-weight:700;font-size:1.05rem;margin:0 0 4px}.ct-s{margin:0;color:var(--sub);font-size:.9rem}.ct-l{margin:12px 0 6px;font-size:.85rem;color:var(--sub)}.ct-list{list-style:none;margin:0;padding:0;counter-reset:c}.ct-list li{display:flex;align-items:center;gap:10px;padding:8px 0;border-top:1px solid var(--line);counter-increment:c}.ct-list li::before{content:counter(c);width:22px;height:22px;border-radius:50%;background:#C1272D;color:#fff;font-size:.75rem;display:grid;place-items:center;flex:none}.ct-list a{flex:1;color:inherit;text-decoration:none;display:flex;flex-direction:column}.ct-list a span{font-size:.8rem;color:var(--sub)}.ct-list em{font-style:normal;font-weight:700;text-align:right}.ct-list small{display:block;font-weight:400;font-size:.72rem;color:var(--sub)}`;
    document.head.appendChild(s);
  }
})();
