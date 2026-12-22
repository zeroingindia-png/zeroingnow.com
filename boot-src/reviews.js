// Boot reviews: ratings on six strict criteria, complaints and tips, for any product. Mounts on [data-reviews="<item key>"].
(function () {
  "use strict";
  const API = () => (window.BOOT_ENGINE || "https://zeroing-boot.zeroingindia.workers.dev").replace(/\/$/, "");
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const CRIT = [["matches_page", "Matches what the page said"], ["quality", "Quality and how long it lasts"], ["value", "Worth the money"],
    ["label_info", "Label and information complete"], ["service", "Delivery, returns and replies"], ["maker", "Open about who made it"]];
  const COMP = [["not_delivered", "Never arrived"], ["wrong_item", "Wrong item"], ["damaged", "Arrived damaged"], ["refund", "Refund or return refused"],
    ["misleading_claim", "Page claim wasn't true"], ["quality", "Fell apart or failed"], ["overcharged", "Charged above MRP"], ["other", "Something else"]];
  const ROLE = { shopper: "Shopper", brand: "Says they are the brand (not verified)", creator: "Creator" };
  const day = (iso) => new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

  function scoreBlock(t) {
    const bars = t.criteria.map((c) => `<li><span>${esc(c.label)}</span><b>${c.avg ?? "–"}</b><i style="--w:${((c.avg || 0) / 5) * 100}%"></i></li>`).join("");
    return `<div class="rv-score"><div class="rv-big">${t.score ?? "–"}<small>/5</small></div><p>${t.score == null ? esc(t.note) : `${t.ratings} ratings · ${t.complaints} complaints. ${esc(t.note)}`}</p></div><ul class="rv-bars">${bars}</ul>`;
  }
  function item(r) {
    const comp = (r.flags || []).find((f) => f.startsWith("complaint:"));
    const label = comp ? (COMP.find((c) => c[0] === comp.slice(10)) || [, "Complaint"])[1] : r.kind === "tip" ? "Tip" : r.stars ? "★".repeat(r.stars) + "☆".repeat(5 - r.stars) : "";
    return `<li class="rv-item ${r.kind}"><div class="rv-head"><b>${esc(label)}</b><span>${esc(r.name || "Anonymous")} · ${esc(ROLE[r.role] || "Shopper")} · ${day(r.created)}</span></div><p>${esc(r.body)}</p>${r.reply ? `<p class="rv-reply"><b>Brand replied:</b> ${esc(r.reply)}</p>` : ""}<button type="button" class="rv-help" data-id="${r.id}">Helpful · ${r.helpful || 0}</button></li>`;
  }
  function form() {
    const rate = CRIT.map(([k, l]) => `<fieldset class="rv-rate"><legend>${esc(l)}</legend>${[1, 2, 3, 4, 5].map((n) => `<label><input type="radio" name="${k}" value="${n}"><span>${n}</span></label>`).join("")}</fieldset>`).join("");
    return `<form class="rv-form" novalidate>
<div class="rv-kinds" role="radiogroup" aria-label="What are you posting?">${[["review", "Rate it"], ["complaint", "Report a problem"], ["tip", "Share a tip"]].map(([v, l], i) => `<label><input type="radio" name="kind" value="${v}"${i ? "" : " checked"}><span>${l}</span></label>`).join("")}</div>
<div class="rv-k rv-k-review"><p class="rv-hint">Be strict. 3 means fine, 5 means better than you expected. Rate at least three.</p>${rate}</div>
<div class="rv-k rv-k-complaint" hidden><label class="rv-l">What went wrong<select name="complaint">${COMP.map(([v, l]) => `<option value="${v}">${l}</option>`).join("")}</select></label></div>
<label class="rv-l">In your words<textarea name="body" rows="4" maxlength="1500" required placeholder="What happened, what you expected, what you'd tell a friend."></textarea></label>
<div class="rv-row"><label class="rv-l">Name (optional)<input name="name" maxlength="40" autocomplete="nickname"></label><label class="rv-l">You are<select name="role"><option value="shopper">A shopper</option><option value="creator">A creator</option><option value="brand">The brand</option></select></label></div>
<input name="website" tabindex="-1" autocomplete="off" class="rv-hp" aria-hidden="true">
<button class="btn" type="submit">Post</button><p class="rv-msg" role="status"></p>
<p class="rv-rules">Hard criticism stays up. Abuse is starred out. Threats, slurs and anyone's phone number or address are held back. No account, nothing that identifies you.</p></form>`;
  }

  async function mount(el) {
    const key = el.dataset.reviews; if (!key) return;
    el.innerHTML = `<h2>Ratings, reviews and complaints</h2><div class="rv-body"><p class="rv-hint">Loading…</p></div>${form()}`;
    const body = el.querySelector(".rv-body");
    const load = async () => {
      try {
        const d = await (await fetch(API() + "/api/reviews?item=" + encodeURIComponent(key))).json();
        body.innerHTML = scoreBlock(d.trust) + (d.reviews.length ? `<ul class="rv-list">${d.reviews.map(item).join("")}</ul>` : `<p class="rv-hint">No one has posted yet. Be the first, and be honest.</p>`);
      } catch { body.innerHTML = `<p class="rv-hint">Couldn't load reviews right now.</p>`; }
    };
    load();
    const f = el.querySelector("form");
    f.addEventListener("change", (e) => { if (e.target.name === "kind") f.querySelectorAll(".rv-k").forEach((k) => (k.hidden = !k.classList.contains("rv-k-" + e.target.value))); });
    f.addEventListener("submit", async (e) => {
      e.preventDefault(); const fd = new FormData(f), msg = f.querySelector(".rv-msg");
      const kind = fd.get("kind"), scores = {}; CRIT.forEach(([k]) => { if (fd.get(k)) scores[k] = Number(fd.get(k)); });
      if (String(fd.get("body") || "").trim().length < 12) { msg.textContent = "Say a little more, at least a sentence."; return; }
      if (kind === "review" && Object.keys(scores).length < 3) { msg.textContent = "Rate at least three of the six things."; return; }
      msg.textContent = "Posting…";
      try {
        const r = await (await fetch(API() + "/api/review", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ item: key, kind, scores, complaint: fd.get("complaint"), body: fd.get("body"), name: fd.get("name"), role: fd.get("role"), website: fd.get("website") }) })).json();
        msg.textContent = r.error || r.note || "Posted.";
        if (r.saved && r.shown) { f.reset(); load(); }
        if (window.posthog?.capture) window.posthog.capture("review_posted", { kind, shown: !!r.shown });
      } catch { msg.textContent = "Couldn't post right now. Try again in a minute."; }
    });
    el.addEventListener("click", async (e) => {
      const b = e.target.closest(".rv-help"); if (!b || b.disabled) return; b.disabled = true;
      try { await fetch(API() + "/api/helpful", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ id: b.dataset.id }) }); b.textContent = b.textContent.replace(/\d+$/, (n) => +n + 1); } catch { /* ignore */ }
    });
  }
  window.BootReviews = { mount };
  const run = () => document.querySelectorAll("[data-reviews]").forEach(mount);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", run); else run();
})();
