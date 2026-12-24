// Boot reviews: ratings on six strict criteria, complaints and tips, for any product. Mounts on [data-reviews="<item key>"].
(function () {
  "use strict";
  const API = () => (window.BOOT_ENGINE || "https://zeroing-boot.zeroingindia.workers.dev").replace(/\/$/, "");
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const here = document.currentScript?.src || "", TK = window.ZTalk?.({ hi: () => document.documentElement.classList.contains("hi"), engine: API, mark: new URL("zeroing-mark.png", here || location.href).href, count: (n, d) => window.posthog?.capture?.(n, d) });
  const COMP = [["not_delivered", "Never arrived"], ["wrong_item", "Wrong item"], ["damaged", "Arrived damaged"], ["refund", "Refund or return refused"],
    ["misleading_claim", "Page claim wasn't true"], ["quality", "Fell apart or failed"], ["overcharged", "Charged above MRP"], ["other", "Something else"]];
  const ROLE = { shopper: "Shopper", brand: "Says they are the brand (not verified)", creator: "Creator" };
  const day = (iso) => new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

  function scoreBlock(t) {
    if (!t.ratings && !t.complaints) return `<p class="rv-none">No ratings yet. Used it? You could be the first.</p>`; // no row of empty bars
    const extra = [t.would_again != null ? `<b>${t.would_again}%</b> would buy again` : "",
      t.by_type?.length ? "By type: " + t.by_type.map((g) => `${esc(g.group)} ${g.avg} (${g.n})`).join(" · ") : "",
      t.over_time?.length ? "Over time: " + t.over_time.map((g) => `${esc(g.group)} ${g.avg} (${g.n})`).join(" · ") : ""].filter(Boolean).map((x) => `<p class="rv-ctx">${x}</p>`).join("");
    const bars = t.criteria.map((c) => `<li><span>${esc(c.label)}${c.hint ? ` <small>${esc(c.hint)}</small>` : ""}</span><b>${c.avg ?? "–"}</b><i style="--w:${((c.avg || 0) / 5) * 100}%"></i></li>`).join("");
    return extra + `<div class="rv-score"><div class="rv-big">${t.score ?? "–"}<small>/5</small></div><p>${t.score == null ? esc(t.note) : `${t.ratings} ratings · ${t.complaints} complaints. ${esc(t.note)}`}</p></div><ul class="rv-bars">${bars}</ul>`;
  }
  function replyHtml(rep) {
    if (!rep) return "";
    let o; try { o = JSON.parse(rep); } catch { o = { text: rep }; }
    return `<p class="rv-reply"><b>Reply from the brand</b>${o.host ? ` <span class="rv-ver">verified: ${esc(o.host)}</span>` : ""}<br>${esc(o.text || "")}</p>`;
  }
  const brandKey = () => { let k = ""; try { k = localStorage.getItem("boot:brandkey") || ""; if (!k) { k = [...crypto.getRandomValues(new Uint8Array(16))].map((x) => x.toString(16).padStart(2, "0")).join(""); localStorage.setItem("boot:brandkey", k); } } catch { /* storage off */ } return k; };
  const post = async (path, body) => (await fetch(API() + path, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ...body, key: brandKey() }) })).json();
  async function brandFlow(box, id, reload) {
    let host = ""; try { host = localStorage.getItem("boot:brandhost") || ""; } catch { /* ignore */ }
    const step1 = () => { box.innerHTML = `<p class="rv-hint">Only the brand can reply. First prove you run the website: Boot gives you a code to put on your homepage, like Google Search Console.</p>
      <label class="rv-l">Your shop's website<input class="bx-host" placeholder="yourbrand.in" value="${esc(host)}" autocomplete="url"></label><button class="btn line bx-go" type="button">Get my code</button><p class="rv-msg" role="status"></p>`;
      box.querySelector(".bx-go").onclick = async () => { const m = box.querySelector(".rv-msg"); m.textContent = "…"; const r = await post("/api/verify/start", { host: box.querySelector(".bx-host").value }).catch(() => ({ error: "Couldn't reach Boot." }));
        if (r.error) { m.textContent = r.error; return; } host = r.host; try { localStorage.setItem("boot:brandhost", host); } catch { /* ignore */ } r.verified ? step3() : step2(r.code); }; };
    const step2 = (code) => { const tag = `<meta name="boot-verify" content="${code}">`;
      box.innerHTML = `<p class="rv-hint">Add this line to your homepage (in Shopify: Online Store → Themes → Edit code → theme.liquid, inside &lt;head&gt;; or paste the code anywhere on the page). Then come back and verify.</p>
      <textarea class="bx-tag" rows="2" readonly data-noi18n>${esc(tag)}</textarea><div class="rv-row"><button class="btn line bx-copy" type="button">Copy</button><button class="btn bx-check" type="button">I've added it. Verify</button></div><p class="rv-msg" role="status"></p>`;
      box.querySelector(".bx-copy").onclick = async () => { try { await navigator.clipboard.writeText(tag); box.querySelector(".bx-copy").textContent = "Copied"; } catch { box.querySelector(".bx-tag").select(); } };
      box.querySelector(".bx-check").onclick = async () => { const m = box.querySelector(".rv-msg"); m.textContent = "Checking your homepage…"; const r = await post("/api/verify/check", { host }).catch(() => ({ error: "Couldn't reach Boot." })); r.verified ? step3() : (m.textContent = r.error || "Not found yet."); }; };
    const step3 = () => { box.innerHTML = `<p class="rv-hint">Verified: ${esc(host)}. Reply politely and specifically; your reply shows under the review with your website.</p><textarea class="bx-body" rows="3" maxlength="1500"></textarea><button class="btn bx-send" type="button">Post reply</button><p class="rv-msg" role="status"></p>`;
      box.querySelector(".bx-send").onclick = async () => { const m = box.querySelector(".rv-msg"); m.textContent = "Posting…"; const r = await post("/api/reply", { host, id, body: box.querySelector(".bx-body").value }).catch(() => ({ error: "Couldn't reach Boot." }));
        m.textContent = r.error || r.note || "Posted."; if (r.saved) { if (window.posthog?.capture) window.posthog.capture("brand_reply", {}); setTimeout(reload, 900); } }; };
    host ? (await post("/api/verify/start", { host }).then((r) => (r.verified ? step3() : r.code ? step2(r.code) : step1())).catch(step1)) : step1();
  }
  function item(r, thing) {
    const comp = (r.flags || []).find((f) => f.startsWith("complaint:"));
    const label = comp ? (COMP.find((c) => c[0] === comp.slice(10)) || [, "Complaint"])[1] : r.kind === "tip" ? "Tip" : r.stars ? "★".repeat(r.stars) + "☆".repeat(5 - r.stars) : "";
    return `<li class="rv-item ${r.kind}"><div class="rv-head"><b>${esc(label)}</b><span>${esc(r.name || "Anonymous")} · ${esc(ROLE[r.role] || "Shopper")} · ${day(r.created)}</span></div>${r.ctx && Object.keys(r.ctx).length ? `<p class="rv-tags">${Object.entries(r.ctx).map(([k, v]) => `<span>${esc(k === "again" ? (v === "yes" ? "Would buy again" : "Wouldn't buy again") : v)}</span>`).join("")}</p>` : ""}<p>${esc(r.body)}</p>${replyHtml(r.reply)}${TK ? TK.html(r, thing) : ""}${r.reply ? "" : `<div class="rv-acts"><button type="button" class="rv-asbrand" data-id="${r.id}">Reply as the brand</button></div>`}<div class="rv-brandbox" hidden></div></li>`;
  }
  function form(def) {
    const rate = def.criteria.map((c) => `<fieldset class="rv-rate"><legend>${esc(c.label)}${c.hint ? ` <small>${esc(c.hint)}</small>` : ""}</legend>${[1, 2, 3, 4, 5].map((n) => `<label><input type="radio" name="s_${c.key}" value="${n}"><span>${n}</span></label>`).join("")}</fieldset>`).join("");
    const ctx = def.context.map((c) => `<fieldset class="rv-rate"><legend>${esc(c.label)}</legend>${c.options.map((o) => `<label><input type="radio" name="c_${c.key}" value="${esc(o)}"><span>${esc(o)}</span></label>`).join("")}</fieldset>`).join("")
      + `<fieldset class="rv-rate"><legend>Would you buy it again?</legend><label><input type="radio" name="c_again" value="yes"><span>Yes</span></label><label><input type="radio" name="c_again" value="no"><span>No</span></label></fieldset>`;
    return `<form class="rv-form" novalidate>
<div class="rv-kinds" role="radiogroup" aria-label="What are you posting?">${[["review", "Rate it"], ["complaint", "Report a problem"], ["tip", "Share a tip"]].map(([v, l], i) => `<label><input type="radio" name="kind" value="${v}"${i ? "" : " checked"}><span>${l}</span></label>`).join("")}</div>
<div class="rv-k rv-k-review"><p class="rv-hint">Be strict. 3 means fine, 5 means better than you expected. Rate at least four.</p>${rate}${ctx}</div>
<div class="rv-k rv-k-complaint" hidden><label class="rv-l">What went wrong<select name="complaint">${COMP.map(([v, l]) => `<option value="${v}">${l}</option>`).join("")}</select></label></div>
<label class="rv-l">In your words<textarea name="body" rows="4" maxlength="1500" required placeholder="What happened, what you expected, what you'd tell a friend."></textarea></label>
<div class="rv-row"><label class="rv-l">Name (optional)<input name="name" maxlength="40" autocomplete="nickname"></label><label class="rv-l">You are<select name="role"><option value="shopper">A shopper</option><option value="creator">A creator</option><option value="brand">The brand</option></select></label></div>
<input name="website" tabindex="-1" autocomplete="off" class="rv-hp" aria-hidden="true">
<button class="btn" type="submit">Post</button><p class="rv-msg" role="status"></p>
<p class="rv-rules">Hard criticism stays up. Abuse is starred out. Threats, slurs and anyone's phone number or address are held back. No account, and nothing that identifies you. You can take yours down from the same phone.</p></form>`;
  }

  async function mount(el) {
    const key = el.dataset.reviews, cat = el.dataset.cat || "Other"; if (!key) return;
    el.innerHTML = `<h2>Ratings, reviews and complaints</h2><div class="rv-body"><p class="rv-hint">Loading…</p></div><div class="rv-formwrap"></div>`;
    const body = el.querySelector(".rv-body"), fw = el.querySelector(".rv-formwrap");
    let def = null; const thing = { name: el.dataset.name || document.querySelector("h1")?.textContent || "", brand: el.dataset.brand || "", url: el.dataset.url || (key.startsWith("guide:") ? `https://zeroingnow.com/boot/guides/${key.slice(6)}.html` : "https://zeroingnow.com/boot/") };
    const load = async () => {
      try {
        const d = await (await fetch(API() + "/api/reviews?item=" + encodeURIComponent(key) + "&cat=" + encodeURIComponent(cat))).json();
        body.innerHTML = scoreBlock(d.trust) + (d.reviews.length ? `<ul class="rv-list">${d.reviews.map((r) => item(r, thing)).join("")}</ul>` : (d.trust.ratings || d.trust.complaints ? `<p class="rv-hint">No one has posted yet. Be the first, and be honest.</p>` : ""));
        TK?.land(body); if (!def && d.form) { def = d.form; fw.innerHTML = form(def); wire(); }
      } catch { body.innerHTML = `<p class="rv-hint">Couldn't load reviews right now.</p>`; }
      if (!def) { // the form never depends on the list loading: fall back to the general criteria
        def = { criteria: [["matches_page", "Matches what the page said"], ["quality", "Quality and how long it lasts"], ["value", "Worth the money"], ["label_info", "Label and information complete"], ["service", "Delivery, returns and replies"], ["maker", "Open about who made it"]].map(([key, label]) => ({ key, label, hint: "" })), context: [{ key: "used_for", label: "Used it for", options: ["1 week", "1 month", "6 months+"] }] };
        fw.innerHTML = form(def); wire();
      }
    };
    const wire = () => {
      const f = fw.querySelector("form");
      f.addEventListener("change", (e) => { if (e.target.name === "kind") f.querySelectorAll(".rv-k").forEach((k) => (k.hidden = !k.classList.contains("rv-k-" + e.target.value))); });
      f.addEventListener("submit", async (e) => {
        e.preventDefault(); const fd = new FormData(f), msg = f.querySelector(".rv-msg");
        const kind = fd.get("kind"), scores = {}, ctx = {};
        for (const [k, v] of fd.entries()) { if (k.startsWith("s_")) scores[k.slice(2)] = Number(v); if (k.startsWith("c_")) ctx[k.slice(2)] = v; }
        if (String(fd.get("body") || "").trim().length < 12) { msg.textContent = "Say a little more, at least a sentence."; return; }
        if (kind === "review" && Object.keys(scores).length < 4) { msg.textContent = "Rate at least four of the six things."; return; }
        msg.textContent = "Posting…";
        try {
          const r = await (await fetch(API() + "/api/review", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ item: key, cat, kind, scores, ctx, complaint: fd.get("complaint"), body: fd.get("body"), name: fd.get("name"), role: fd.get("role"), website: fd.get("website"), own: TK?.own() }) })).json(); TK?.posted(r.id);
          msg.textContent = r.error || r.note || "Posted.";
          if (r.saved && r.shown) { f.reset(); load(); }
          if (window.posthog?.capture) window.posthog.capture("review_posted", { kind, category: cat, shown: !!r.shown });
        } catch { msg.textContent = "Couldn't post right now. Try again in a minute."; }
      });
    };
    load();
    el.addEventListener("click", async (e) => {
      const ab = e.target.closest(".rv-asbrand");
      if (ab) { const box = ab.closest("li").querySelector(".rv-brandbox"); box.hidden = !box.hidden; if (!box.hidden) brandFlow(box, ab.dataset.id, load); return; }
    });
  }
  window.BootReviews = { mount };
  const run = () => document.querySelectorAll("[data-reviews]").forEach(mount);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", run); else run();
})();
