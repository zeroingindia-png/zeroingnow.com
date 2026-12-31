// The maker desk page: workshops, what brands need made, and a workshop's own card.
(() => {
  const $ = (id) => document.getElementById(id), A = window.BootAccount;
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const inr = (n) => "₹" + Number(n).toLocaleString("en-IN"), day = (n) => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10), nice = (d) => new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short" });
  const CRAFTS = ["Block print", "Handloom", "Skincare and soap"], say = (id, t, bad) => { $(id).textContent = t; $(id).classList.toggle("e", !!bad); };
  const post = async (path, body, role) => { let r = await A.post(path, body); if (r.need === "account" || r.need === "brand") { if (await A.need(r.need === "brand" ? "brand" : role)) r = await A.post(path, body); } return r; };
  const link = (w) => (w.kind === "site" ? `https://${encodeURI(w.link)}` : `https://www.instagram.com/${encodeURIComponent(w.link)}`), shown = (w) => (w.kind === "site" ? w.link : "@" + w.link);
  const facts = (a) => `<dl>${a.filter((x) => x[1] !== "" && x[1] != null).map(([k, v, own]) => `<div><dt>${k}</dt><dd${own ? " data-noi18n" : ""}>${esc(v)}</dd></div>`).join("")}</dl>`;
  const face = (w) => `<b data-noi18n>${esc(w.name)}</b><a href="${link(w)}" target="_blank" rel="noopener noreferrer nofollow" data-noi18n>${esc(shown(w))}</a><p>${[...w.crafts, w.city].map((x) => `<span>${esc(x)}</span>`).join(" · ")}</p>${facts([["Smallest order", w.moq, 1], ["Days", w.lead], ["Sample", w.sample ? inr(w.sample) : "Free"], ["Price from", w.price ? inr(w.price) : ""], ["Licence", w.licence, 1]])}${w.about ? `<p data-noi18n>${esc(w.about)}</p>` : ""}${w.note ? `<p data-noi18n>${esc(w.note)}</p>` : ""}`;

  function side(w) { document.querySelectorAll("[data-side]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.side === w)); $("side-brand").hidden = w !== "brand"; $("side-maker").hidden = w !== "maker"; if (w === "maker") loadJobs(); }
  document.querySelectorAll("[data-side]").forEach((b) => (b.onclick = () => { side(b.dataset.side); history.replaceState(null, "", "#" + b.dataset.side); }));
  $("cf").innerHTML = ["All", ...CRAFTS].map((c, i) => `<label><input type="radio" name="cf" value="${i ? c : ""}"${i ? "" : " checked"}>${c}</label>`).join("");
  $("w-cr").innerHTML = CRAFTS.map((c) => `<label><input type="checkbox" value="${c}">${c}</label>`).join(""); $("j-c").innerHTML = CRAFTS.map((c) => `<option>${c}</option>`).join("");
  $("j-u").min = day(0); $("j-u").max = day(60); $("j-u").value = day(21); $("j-by").min = day(1);

  // ---- brands ----
  let all = [];
  function drawShops() { const c = document.querySelector("[name=cf]:checked").value, l = all.filter((w) => !c || w.crafts.includes(c));
    $("wsl").innerHTML = l.length ? l.map((w) => `<div class="cr">${face(w)}</div>`).join("") : "<p>No workshops listed yet. Post what you need, so it's waiting when they join.</p><button class=\"btn\" type=\"button\" id=\"gop\">Say what you need made</button>";
    const g = $("gop"); if (g) g.onclick = () => { $("post").open = true; if (c) $("j-c").value = c; $("post").scrollIntoView({ behavior: "smooth" }); $("j-t").focus({ preventScroll: true }); }; }
  async function loadShops() { const r = await A.post("/api/workshops/list"); if (r.error) { $("wsl").innerHTML = `<p class="mut">${esc(r.error)}</p>`; return; } all = r.workshops; drawShops(); }
  $("cf").addEventListener("change", drawShops);
  const key = () => { let k = ""; try { k = localStorage.getItem("boot:brandkey") || ""; if (!k) { k = [...crypto.getRandomValues(new Uint8Array(16))].map((x) => x.toString(16).padStart(2, "0")).join(""); localStorage.setItem("boot:brandkey", k); } } catch { /* storage off */ } return k; };
  async function verify(box, host, form) {
    const v = $(box), k = key(), r = await A.post("/api/verify/start", { host, key: k }); v.hidden = false; if (r.error) { v.innerHTML = `<p class="msg e">${esc(r.error)}</p>`; return; }
    if (r.verified) { v.hidden = true; $(form).requestSubmit(); return; }
    v.innerHTML = `<h2>Show that the website is yours</h2><p>So nobody can use your name. Add this line to your homepage, inside &lt;head&gt;. In Shopify: Online Store, Themes, Edit code, theme.liquid.</p><pre data-noi18n>${esc(`<meta name="boot-verify" content="${r.code}">`)}</pre><button class="btn" type="button">I've added it. Check now</button><p class="msg" role="status"></p>`; v.scrollIntoView({ behavior: "smooth", block: "center" });
    v.querySelector("button").onclick = async () => { const m = v.querySelector(".msg"); m.textContent = "Checking your homepage…"; const c = await A.post("/api/verify/check", { host, key: k }); if (c.verified) { v.hidden = true; $(form).requestSubmit(); } else m.textContent = c.error || "Not found yet."; };
  }
  $("jf").onsubmit = async (e) => { e.preventDefault(); say("jmsg", "Posting…"); const m = $("j-m").value;
    const r = await post("/api/workshops/job", { craft: $("j-c").value, title: $("j-t").value, need: $("j-n").value, qty: $("j-q").value, budget: $("j-b").value, by: $("j-by").value, until: $("j-u").value, paid: $("j-ok").checked, ...(m ? { named: m === "yes" } : {}), key: key() }, "brand");
    if (r.need === "verify") { say("jmsg", ""); return verify("vfj", r.host, "jf"); } if (r.error) return say("jmsg", r.error, true); $("jf").reset(); $("j-u").value = day(21); say("jmsg", "It's live. Workshops that can make it will show below."); mine(); };

  // ---- workshops ----
  let answered = [];
  async function loadJobs() { const r = await A.post("/api/workshops/jobs"); if (r.error) { $("jbs").innerHTML = `<p class="mut">${esc(r.error)}</p>`; return; }
    $("jbs").innerHTML = r.jobs.length ? r.jobs.map((j) => `<div class="cr"><b data-noi18n>${esc(j.title)}</b><span>${esc(j.craft)}</span><p><span data-noi18n>${esc(j.brand)}</span> · <a href="https://${esc(j.site)}" target="_blank" rel="noopener noreferrer nofollow" data-noi18n>${esc(j.site)}</a></p><p style="color:inherit" data-noi18n>${esc(j.need)}</p>${facts([["How many", j.qty, 1], ["Budget each", j.budget ? inr(j.budget) : ""], ["Needed by", j.by && nice(j.by)], ["Answer by", nice(j.until)], ["Maker named", j.named ? "Yes" : "No"]])}<div class="an">${answered.includes(j.id) ? "<p>You've answered this one.</p>" : `<button class="btn line" type="button" data-an="${j.id}">Answer with my terms</button>`}</div></div>`).join("") : "<p>Nothing open right now. Add your workshop below, so brands can find you.</p>"; }
  $("jbs").addEventListener("click", (e) => { const b = e.target.closest("[data-an]"); if (!b) return; const id = +b.dataset.an, box = b.parentElement;
    box.innerHTML = `<form novalidate><div class="two"><div><label class="l" for="a-m">Smallest order</label><input id="a-m" maxlength="80" value="${esc($("w-m").value)}" required></div><div><label class="l" for="a-d">Days you need</label><input id="a-d" type="number" inputmode="numeric" min="1" max="365" required></div><div><label class="l" for="a-s">Price of a sample (₹)</label><input id="a-s" type="number" inputmode="numeric" min="1" required></div><div><label class="l" for="a-p">Price from, each (₹, optional)</label><input id="a-p" type="number" inputmode="numeric" min="1"></div></div><label class="l" for="a-n">Anything else (optional)</label><textarea id="a-n" rows="3" maxlength="400"></textarea><button class="btn" type="submit">Send to the brand</button><p class="msg" role="alert"></p></form>`; $("a-m").focus();
    box.firstChild.onsubmit = async (ev) => { ev.preventDefault(); const m = box.querySelector(".msg"), r = await post("/api/workshops/answer", { id, moq: $("a-m").value, lead: $("a-d").value, sample: $("a-s").value, price: $("a-p").value, note: $("a-n").value }, "maker"); if (r.error) { m.textContent = r.error; m.classList.add("e"); if (r.need === "workshop") $("wf").scrollIntoView({ behavior: "smooth" }); return; } answered.push(id); loadJobs(); }; });
  const kind = () => { const s = $("w-k").value === "site"; $("w-ll").textContent = s ? "Your website" : "Your handle"; $("w-l").placeholder = s ? "yourworkshop.in" : "@yourworkshop"; }; $("w-k").onchange = kind;
  const lic = () => ($("w-lb").hidden = !$("w-cr").querySelector('[value="Skincare and soap"]').checked); $("w-cr").addEventListener("change", lic);
  $("wf").onsubmit = async (e) => { e.preventDefault(); say("wmsg", "Saving…");
    const r = await post("/api/workshops/join", { name: $("w-n").value, crafts: [...$("w-cr").querySelectorAll(":checked")].map((x) => x.value), kind: $("w-k").value, link: $("w-l").value, city: $("w-ci").value, moq: $("w-m").value, lead: $("w-d").value, sample: $("w-s").value, licence: $("w-lb").hidden ? "" : $("w-li").value, about: $("w-a").value, agree: $("w-ok").checked, key: key() }, "maker");
    if (r.need === "verify") { say("wmsg", ""); return verify("vfw", r.host, "wf"); } if (r.error) return say("wmsg", r.error, true); say("wmsg", "Saved."); mine(); loadShops(); };
  function status(w) {
    $("wst").innerHTML = w.status === "live" ? '<p><b>You\'re listed.</b> Brands can find you now.</p><button class="btn line" type="button" id="lv">Remove my workshop</button>'
      : w.status === "refused" ? "<p>We couldn't confirm that this is your workshop, so it isn't listed. Check the handle or website and save again.</p>"
      : `<h2>One last step</h2><p>From your Instagram, send this code to <a href="https://www.instagram.com/zeroingnow" target="_blank" rel="noopener">@zeroingnow</a>. It shows us the account is yours. A person checks, so give it a few days.</p><p class="code" data-noi18n>${esc(w.code)}</p><button class="btn line" type="button" id="lv">Remove my workshop</button>`;
    const lv = $("lv"); if (lv) lv.onclick = async () => { await A.post("/api/workshops/leave"); $("wst").innerHTML = "<p>Removed.</p>"; loadShops(); };
  }
  async function mine() {
    if (!A.account) return; const r = await A.post("/api/workshops/mine"); if (r.error) return; answered = r.answered; const w = r.workshop;
    if (w) { status(w); $("w-n").value = w.name; $("w-k").value = w.kind; kind(); $("w-l").value = w.link; $("w-ci").value = w.city; $("w-m").value = w.moq; $("w-d").value = w.lead; $("w-s").value = w.sample; $("w-li").value = w.licence; $("w-a").value = w.about; $("w-cr").querySelectorAll("input").forEach((x) => (x.checked = w.crafts.includes(x.value))); lic(); }
    $("myj").innerHTML = r.jobs.length ? `<h2>What you asked for</h2><div class="card">${r.jobs.map((j) => `<div class="cr"><b data-noi18n>${esc(j.title)}</b><span>${j.status === "open" ? `<button class="btn line" style="margin:0" type="button" data-cl="${j.id}">Close</button>` : j.status === "ended" ? "Ended" : "Closed"}</span><p>${j.answers.length ? `<span>Answers</span>: ${j.answers.length}` : "No answers yet"}</p></div>${j.answers.map((x) => `<div class="cr" style="padding-left:16px">${face(x)}</div>`).join("")}`).join("")}</div>` : "";
    if (!$("side-maker").hidden) loadJobs(); if (A.account.staff) staff();
  }
  $("myj").addEventListener("click", async (e) => { const b = e.target.closest("[data-cl]"); if (b) { await A.post("/api/workshops/close", { id: +b.dataset.cl }); mine(); } });
  async function staff(b = {}) { const r = await A.post("/api/workshops/review", b); if (r.error) return; $("staff").hidden = false; $("stl").innerHTML = r.pending.length ? r.pending.map((w) => `<div class="cr">${face(w)}<p>Code to look for in messages: <b>${esc(w.code)}</b></p><p><button class="btn" type="button" data-st="live" data-c="${esc(w.code)}">The code came. List them</button> <button class="btn line" type="button" data-st="refused" data-c="${esc(w.code)}">Refuse</button></p></div>`).join("") : "<p>No one is waiting.</p>"; }
  $("stl").addEventListener("click", (e) => { const b = e.target.closest("[data-st]"); if (b) staff({ status: b.dataset.st, code: b.dataset.c }).then(loadShops); });

  loadShops(); if (location.hash === "#maker") side("maker"); A.refresh().then(mine);
})();
