// All the brands in Boot's directory inside the Shop: The Zeroing 100 as a strip, and brands in every search and category.
(() => {
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const norm = (s) => String(s || "").toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "");
  let all = []; const day = Math.floor((Date.now() + 5.5 * 3600e3) / 864e5);
  const row = (b) => `<li><a href="brands/${esc(b.id)}.html"><b data-noi18n>${esc(b.name)}</b><span lang="en"${b.only ? ' class="only"' : ""}>${esc(b.only || b.makes)}</span><small data-noi18n>${esc(b.place)}</small></a></li>`;
  // what to show around the products: { top, middle, end, any }
  function around({ cat, q, brand, only }) {
    if (!all.length || brand || only) return {};
    if (q) { const w = norm(q).split(/\s+/).filter(Boolean), hit = all.filter((b) => { const h = norm([b.name, b.makes, b.craft, b.place, b.category, b.founders.join(" ")].join(" ")); return w.every((x) => h.includes(x)); }).filter((b) => !cat || b.category === cat);
      if (!hit.length) return {}; const named = hit.filter((b) => norm(b.name).includes(norm(q))), l = [...named, ...hit.filter((b) => !named.includes(b))];
      return { top: `<section class="mk"><h2>Brands</h2><ul>${l.slice(0, 5).map(row).join("")}</ul>${l.length > 5 ? `<a class="mka" href="brands/">${l.length} brands match. See the directory</a>` : ""}</section>`, any: true }; }
    if (cat) { const l = all.filter((b) => b.category === cat && !b.owner && !b.linked); return l.length ? { end: `<section class="mk"><h2>Who makes it</h2><ul>${l.map(row).join("")}</ul></section>`, any: true } : {}; }
    const z = all.filter((b) => b.z100), pick = Array.from({ length: 3 }, (_, i) => z[(day * 3 + i) % z.length]).filter(Boolean);
    return z.length ? { middle: `<section class="mk"><h2>The Zeroing 100</h2><p>${z.length} Indian makers, each with a name, a place and a craft. Three for today.</p><ul>${pick.map(row).join("")}</ul><a class="mka" href="brands/100.html">See all ${z.length}</a></section>` } : {};
  }
  window.BootMakers = { around, total: () => all.length };
  fetch("brands/brands.json").then((r) => r.json()).then((d) => { all = d.brands; window.dispatchEvent(new Event("boot:makers")); }).catch(() => {});
})();
