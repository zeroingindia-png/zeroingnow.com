// "Today" on the shop screen: a short row that changes daily, with an end. Price drops, one maker, one thing to know.
(() => {
  const P = window.BootPrices, box = document.getElementById("today"); if (!P || !box) return;
  const { esc, inr, day } = P, n = Math.floor((Date.now() + 5.5 * 3600e3) / 864e5); // the day number in India
  const css = `#today{margin:18px 0 4px}#today h2{margin:0 0 10px}.td{display:flex;gap:12px;overflow-x:auto;scroll-snap-type:x proximity;scroll-padding-left:18px;margin:0 -18px;padding:2px 18px 8px;scrollbar-width:none}.td::-webkit-scrollbar{display:none}
.tc{flex:0 0 min(78%,290px);scroll-snap-align:start;display:flex;flex-direction:column;gap:6px;text-align:left;font:inherit;color:var(--ink);background:var(--card);border:1px solid var(--line);border-radius:16px;padding:16px;text-decoration:none}
.tc .k{font-size:.8rem;color:var(--sub)}.tc b{font-family:var(--display);font-weight:600;font-size:1.06rem;line-height:1.25}.tc p{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:3;overflow:hidden;margin:0;color:var(--sub);font-size:.93rem;line-height:1.45}.tc em{font-style:normal;font-weight:600;font-size:.88rem;margin-top:auto;padding-top:6px;text-decoration:underline;text-decoration-color:var(--line);text-underline-offset:4px}
button.tc{cursor:pointer}.tc ul{list-style:none;margin:0;padding:0;display:grid;gap:6px;font-size:.93rem}.tc li{display:flex;justify-content:space-between;gap:10px}.tc li span{color:#2a6b45;font-weight:600;white-space:nowrap}@media (prefers-color-scheme:dark){.tc li span{color:#8fd0a8}}
.lkc{position:relative;color:#fff;overflow:hidden;isolation:isolate;justify-content:flex-end;background:#2a201a}.lkc img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transform:scale(2.6);z-index:-2}.lkc::before{content:"";position:absolute;inset:0;z-index:-1;background:linear-gradient(rgba(12,8,4,.15),rgba(12,8,4,.8))}.lkc .k{color:#fff}.lkc em{margin-top:0;color:#fff;text-decoration-color:rgba(255,255,255,.6)}.tc .ser{font:italic 400 1.6rem/1.12 var(--serif);margin:4px 0}
@media (min-width:1100px){.td{margin:0;padding:2px 0 8px}.tc{flex:1 1 0}}`;
  const s = document.createElement("style"); s.textContent = css; document.head.appendChild(s);
  const SLOW = [["chikan", "Five to ten years"], ["patola", "Six months, after a two-year wait"], ["kani", "Four to eighteen months"], ["bidri", "Years in the dark"], ["muga", "Nine months"], ["mirror", "A mirror with no glass"]];
  const LOOK = ["stitch", "seed", "attar", "pocket", "bowl", "board", "pot", "paper"];
  let brands = [];
  const name = (t) => (t.length > 34 ? t.slice(0, 32).trim() + "…" : t);
  function draw() {
    const cards = [], items = window.BootCatalog?.() || [];
    const moves = items.map((it) => ({ it, g: P.get(it.url) })).filter((x) => x.g?.drop && P.recent(x.g.drop) && !x.g.gone).sort((a, b) => b.g.drop.on.localeCompare(a.g.drop.on) || b.g.drop.from / b.g.price - a.g.drop.from / a.g.price);
    const mine = moves.filter((x) => P.saves.has(x.it.url) || P.follows.has(x.it.brand)), show = mine.length ? mine : moves;
    if (show.length) cards.push(`<button type="button" class="tc" data-drops><span class="k">${mine.length ? "Things you follow" : "Price drops"}</span><b>${show.length === 1 ? "1 price came down" : show.length + " prices came down"}</b><ul>${show.slice(0, 3).map((x) => `<li>${esc(name(x.it.name))}<span>${inr(x.g.price)}</span></li>`).join("")}</ul><em>See ${show.length === 1 ? "it" : "them all"}</em></button>`);
    const b = brands.length ? brands[(n * 7) % brands.length] : null;
    if (b) cards.push(`<a class="tc" href="brands/${esc(b.id)}.html"><span class="k">Today's maker${b.place ? " · " + esc(b.place) : ""}</span>${b.only ? `<b class="only" lang="en">${esc(b.only)}</b><p><b data-noi18n>${esc(b.name)}.</b> ${esc(b.story || b.makes)}</p>` : `<b>${esc(b.name)}</b><p>${esc(b.story || b.makes)}</p>`}<em>Meet them</em></a>`);
    const f = window.BootShorts?.first();
    if (f) cards.unshift(`<button type="button" class="tc sc" data-shorts><span class="k">Seven shorts</span><b class="ser" lang="en">${esc(f.t)}</b><em>Swipe through today's</em></button>`);
    const L = LOOK[n % LOOK.length];
    const W = SLOW[n % SLOW.length];
    cards.unshift(`<a class="tc lkc" href="twelve.html#${W[0]}"><img src="art/t-${W[0]}-s.webp" alt="" loading="lazy" decoding="async"><span class="k">Money can't hurry this</span><b class="ser" lang="en">${W[1]}</b><em>See what takes that long</em></a>`);
    cards.splice(1, 0, `<a class="tc lkc" href="look.html"><img src="art/${L}.webp" alt="" loading="lazy" decoding="async"><span class="k">Look closer</span><b class="ser" lang="en">What is this?</b><em>Guess, then meet the maker</em></a>`);
    if (Date.now() >= Date.UTC(2026, 11, 31, 18, 30)) cards.unshift(`<a class="tc" href="../app/"><span class="k">New: the Zeroing app</span><b class="ser" lang="en">Want something made here?</b><p>Boot checks a page. Zeroing is where you find the thing, and who made it.</p><em>Open Zeroing</em></a>`); // from 1 January 2027
    box.innerHTML = `<h2>Today</h2><div class="td">${cards.join("")}</div>`;
  }
  fetch("brands/brands.json").then((r) => r.json()).then((d) => { brands = d.brands.filter((x) => x.story && !x.owner && !x.linked); draw(); }).catch(() => {});
  ["boot:prices", "boot:catalog", "boot:saves", "boot:shorts"].forEach((e) => addEventListener(e, draw));
  box.addEventListener("click", (e) => { if (e.target.closest("[data-shorts]")) window.BootShorts.open(); });
  draw();
})();
