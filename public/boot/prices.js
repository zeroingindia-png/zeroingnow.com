// Price record, saved products and followed brands. Prices come from Boot's public daily record; what you save or
// follow stays on this phone. Used by the shop, the guides and the brand pages.
(() => {
  const SRC = "https://raw.githubusercontent.com/zeroingindia-png/zeroing-boot/data/prices.json";
  const base = document.currentScript?.dataset.base || "";
  const load = (k) => { try { return JSON.parse(localStorage.getItem(k)) || []; } catch { return []; } }, keep = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* storage off */ } };
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const inr = (n) => "₹" + Number(n).toLocaleString("en-IN");
  const day = (d) => new Date(d + "T00:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "short" });
  const keyOf = (u) => { try { const x = new URL(u); return x.hostname.replace(/^www\./, "") + x.pathname.replace(/\/$/, ""); } catch { return ""; } };
  const track = (e, p) => { try { window.posthog && window.posthog.capture(e, p); } catch { /* fine */ } };
  const date = (d) => new Date(d + "T00:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "long" });
  const today = () => new Date(Date.now() + 5.5 * 3600e3).toISOString().slice(0, 10), ago = (n) => new Date(Date.now() + 5.5 * 3600e3 - n * 864e5).toISOString().slice(0, 10);
  let R = null;
  const ready = fetch(SRC).then((r) => (r.ok ? r.json() : null)).then((d) => { R = d; window.dispatchEvent(new Event("boot:prices")); return d; }).catch(() => null);

  // What the record says about one product
  function get(url) {
    const r = R?.items?.[keyOf(url)]; if (!r || !r.p?.length) return null;
    const p = r.p, last = p[p.length - 1], prev = p.length > 1 ? p.slice(0, -1).reverse().find((x) => x[1] !== last[1]) : null, from = ago(30);
    let low = last[1]; p.forEach((x, i) => { const until = p[i + 1]?.[0] || "9999"; if (until > from) low = Math.min(low, x[1]); });
    const changed = prev ? p.find((x, i) => i && x[1] === last[1] && p[i - 1][1] === prev[1] && p.slice(i).every((y) => y[1] === last[1])) : null;
    // A fall counts only when the price is below every price recorded before it, by more than a rounding. The old price we name is the lowest of those, never the highest.
    let k = p.length - 1; while (k > 0 && p[k - 1][1] === last[1]) k--; const floor = Math.min(...p.slice(0, k).map((x) => x[1]).filter((n) => n > 0)), cut = k > 0 && last[1] > 0 && last[1] < floor * .97 ? { from: floor, on: p[k][0] } : null;
    return { price: last[1], mrp: last[2] || null, seen: r.c, since: p[0][0], reads: r.n || 1, heard: r.v || null, gone: r.gone || "", out: Boolean(r.o), many: Boolean(r.m), low, full: p[0][0] <= from, points: p,
      drop: cut, rise: prev && changed && last[1] > prev[1] ? { from: prev[1], on: changed[0] } : null };
  }
  // the picture the shop publishes for link previews, asked for at a small size where the shop's server allows it
  const picture = (url) => { const u = R?.items?.[keyOf(url)]?.i || ""; if (!/^https:\/\//.test(u)) return ""; return /\/cdn\/shop\/|cdn\.shopify\.com/.test(u) ? u.replace(/([?&])(width|height)=\d+&?/g, "$1").replace(/[?&]$/, "") + (/\?./.test(u.replace(/([?&])(width|height)=\d+&?/g, "$1").replace(/[?&]$/, "")) ? "&" : "?") + "width=500" : u; };
  const recent = (x, n = 14) => x && x.on >= ago(n);
  const line = (g) => (g?.drop && recent(g.drop, 30) ? `${inr(g.drop.from)} → ${inr(g.price)}, down since ${day(g.drop.on)}` : "");

  const saves = { all: () => load("boot:saved"), has: (u) => load("boot:saved").some((s) => s.k === keyOf(u)),
    toggle(it) { const k = keyOf(it.url), a = load("boot:saved"), on = !a.some((s) => s.k === k); keep("boot:saved", on ? [{ k, url: it.url, name: it.name, brand: it.brand, price: get(it.url)?.price ?? it.price ?? null, at: today() }, ...a].slice(0, 200) : a.filter((s) => s.k !== k)); track("save", { on }); window.dispatchEvent(new Event("boot:saves")); return on; } };
  const follows = { all: () => load("boot:follow"), has: (b) => load("boot:follow").includes(b),
    toggle(b) { const a = load("boot:follow"), on = !a.includes(b); keep("boot:follow", on ? [b, ...a].slice(0, 200) : a.filter((x) => x !== b)); track("follow", { on }); window.dispatchEvent(new Event("boot:saves")); return on; } };

  // The full record for one product: every price seen, with dates
  function record(url) {
    const g = get(url); if (!g) return "";
    const rows = g.points.slice(-6).reverse().map((x) => `<li><span>${day(x[0])}</span><b>${inr(x[1])}</b>${x[2] ? `<small>MRP ${inr(x[2])}</small>` : ""}</li>`).join("");
    return `<h3>Price record</h3><p class="prs">${g.gone ? "This page is no longer on the brand's shop." : `${g.full ? "Lowest in the last 30 days:" : `Lowest since ${date(g.since)}:`} <b>${inr(g.low)}</b>. Now ${inr(g.price)}.`}</p><ul class="prl">${rows}</ul>
<p class="note">Boot has read this price ${g.reads} ${g.reads === 1 ? "time" : "times"} since ${day(g.since)}, last on ${day(g.seen)}. <a href="https://github.com/zeroingindia-png/zeroing-boot/commits/data/prices.json" target="_blank" rel="noopener">See the public record ↗</a></p>`;
  }
  const css = `.prl{list-style:none;padding:0;margin:8px 0 0}.prl li{display:flex;gap:12px;align-items:baseline;padding:8px 0;border-top:1px solid var(--line)}.prl span{color:var(--sub);min-width:5.5em}.prl small{color:var(--sub)}.prs{margin:4px 0 0}
.sv{display:inline-grid;place-items:center;width:44px;height:44px;margin:-12px -12px -12px 0;border:0;background:none;color:var(--ink);cursor:pointer;position:relative;z-index:2}.sv svg{width:21px;height:21px;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linejoin:round}.sv[aria-pressed=true] svg{fill:currentColor}
.fol{font:inherit;font-weight:600;color:inherit;background:none;border:1px solid var(--ink);border-radius:999px;padding:9px 18px;min-height:44px;cursor:pointer;margin-top:14px}.fol[aria-pressed=true]{background:var(--fill);border-color:var(--line)}
.dropl{margin:4px 0 0;font-size:.88rem;font-weight:600;color:#2a6b45}@media (prefers-color-scheme:dark){.dropl{color:#8fd0a8}}`;
  const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
  const ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 4h11v16l-5.5-4-5.5 4z"/></svg>';
  const saveBtn = (it) => { const on = saves.has(it.url); return `<button type="button" class="sv" data-save="${esc(it.url)}" aria-pressed="${on}" aria-label="${on ? "Saved. Remove" : "Save"} ${esc(it.name)}">${ICON}</button>`; };

  // guides and brand pages
  function decorate() {
    document.querySelectorAll("[data-price-record]").forEach((el) => { const h = record(el.dataset.priceRecord); el.innerHTML = h.replace("<h3>", "<h2>").replace("</h3>", "</h2>"); el.hidden = !h; });
    document.querySelectorAll("[data-follow]").forEach((b) => { const on = follows.has(b.dataset.follow); b.setAttribute("aria-pressed", on); b.textContent = on ? "Following" : "Follow " + b.dataset.follow; });
  }
  document.addEventListener("click", (e) => { const f = e.target.closest("[data-follow]"); if (f) { follows.toggle(f.dataset.follow); decorate(); } });
  addEventListener("boot:prices", decorate); document.readyState === "loading" ? addEventListener("DOMContentLoaded", decorate) : decorate();
  window.BootPrices = { picture, ready, get, line, record, saves, follows, saveBtn, keyOf, recent, inr, day, date, esc, base, get loaded() { return !!R; } };
})();
