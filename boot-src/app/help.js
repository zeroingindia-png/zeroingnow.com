// The Help page: helplines, a private report with a code, and the support group.
(() => {
  const $ = (id) => document.getElementById(id), A = window.BootAccount, TOPICS = ["Buying", "Selling", "Making", "Money and payments", "Labels and rules", "Shipping"];
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]), day = (d) => new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short" });
  const say = (id, t, bad) => { $(id).textContent = t; $(id).classList.toggle("e", !!bad); }, OFF = "Couldn't connect. Check your internet and try again.";
  const post = async (p, b, signed) => { try { let r = await A.post("/api/help/" + p, b); if (signed && r.need === "account" && (await A.need("shopper"))) r = await A.post("/api/help/" + p, b); return r; } catch { return { error: OFF }; } };
  const care = (r) => `<div class="care" role="alert"><h3>${esc(r.title)}</h3><p>${esc(r.text)}</p>${r.lines.map(([n, no]) => `<a href="tel:${no}"><span>${esc(n)}</span><b>${no}</b></a>`).join("")}</div>`;
  function side(w) { document.querySelectorAll("[data-side]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.side === w)); $("me").hidden = w !== "me"; $("brand").hidden = w !== "brand"; }
  document.querySelectorAll("[data-side]").forEach((b) => (b.onclick = () => side(b.dataset.side))); if (location.hash === "#brand") side("brand"); if (location.hash === "#space") { $("r-k").value = "Space for a non-profit"; $("rf").scrollIntoView(); }

  // a report, and the thread behind its code
  const saved = () => { try { return JSON.parse(localStorage.getItem("boot:help")) || []; } catch { return []; } }, keep = (c) => { try { localStorage.setItem("boot:help", JSON.stringify([c, ...saved().filter((x) => x !== c)].slice(0, 10))); } catch { /* storage off */ } };
  const STATE = { open: "We'll read it and reply here.", answered: "We've replied.", solved: "Solved." };
  function thread(t) {
    $("t-out").innerHTML = `<p><b>${STATE[t.status]}</b></p><ul class="th">${t.notes.map((n) => `<li class="${n.side === "us" ? "us" : ""}" data-noi18n>${esc(n.text)}<small>${n.side === "us" ? "Boot" : "You"} · ${day(n.created)}</small></li>`).join("")}</ul><label class="l" for="t-x">Add something</label><textarea id="t-x" maxlength="1500"></textarea><div class="row"><button class="btn" type="button" id="t-add">Send</button>${t.status === "solved" ? "" : '<button class="btn line" type="button" id="t-ok">It\'s solved</button>'}</div><p class="msg" id="t-w" role="status"></p>`;
    const go = async (x) => { const r = await post("add", { code: t.code, ...x }); if (r.care) $("t-out").insertAdjacentHTML("beforeend", care(r)); else if (r.error) say("t-w", r.error, 1); else thread(r); };
    $("t-add").onclick = () => go({ text: $("t-x").value }); if ($("t-ok")) $("t-ok").onclick = () => go({ done: true });
  }
  async function openCode(c) { say("t-m", "Opening…"); const r = await post("read", { code: c }); if (r.error) return say("t-m", r.error, 1); say("t-m", ""); keep(r.code); thread(r); }
  $("tf").onsubmit = (e) => { e.preventDefault(); openCode($("t-c").value); };
  $("rf").onsubmit = async (e) => { e.preventDefault(); say("r-m", "Sending…"); const r = await post("report", { kind: $("r-k").value, about: $("r-a").value, text: $("r-t").value });
    if (r.care) { say("r-m", ""); $("r-out").hidden = false; $("r-out").innerHTML = care(r); return; } if (r.error) return say("r-m", r.error, 1); keep(r.code); $("rf").hidden = true; $("r-out").hidden = false;
    $("r-out").innerHTML = `<p><b>Sent. This is your code:</b></p><p class="code" data-noi18n>${r.code}</p><p>Keep it. It's the only way to read our reply. A person reads every report.</p><div class="row"><button class="btn" type="button" id="r-c">Copy the code</button><button class="btn line" type="button" id="r-s">See my report</button></div><p class="msg" id="r-m2" role="status"></p>`;
    $("r-c").onclick = () => navigator.clipboard.writeText(r.code).then(() => say("r-m2", "Copied."), () => say("r-m2", "Write it down instead.", 1)); $("r-s").onclick = () => { $("track").open = true; $("t-c").value = r.code; openCode(r.code); $("track").scrollIntoView({ block: "start" }); }; };
  if (saved()[0]) { $("t-c").value = saved()[0]; }

  // the group
  let topic = "", own = { asks: [], replies: [] };
  const foot = (x, on) => `<div class="act">${own[on === "ask" ? "asks" : "replies"].includes(x.id) ? `<button type="button" data-take="${on}" data-id="${x.id}">Take it back</button>` : `<button type="button" data-help="${on}" data-id="${x.id}">This helped${x.helped ? ` · ${x.helped}` : ""}</button><button type="button" data-flag="${on}" data-id="${x.id}">Something's wrong here</button>`}</div>`;
  const by = (x) => `<p class="m"><span data-noi18n>${esc(x.name)}</span> · <span>${esc(x.role)}</span> · ${day(x.created)}</p>`;
  const FIRST = [["Buying", "How do I know a handloom sari is real?"], ["Selling", "How did you find your first ten customers?"], ["Money and payments", "How do you ask a big buyer to pay on time?"]];
  async function load() {
    const [r, m] = await Promise.all([post("list", { topic }), A.account ? post("mine", {}) : null]); if (m && !m.error) own = m; if (r.error) { $("g-l").innerHTML = `<p class="mut">${esc(r.error)}</p>`; return; }
    $("g-l").innerHTML = r.asks.length ? r.asks.map((q) => `<article class="q"><h3 data-noi18n>${esc(q.title)}</h3>${by(q)}<p data-noi18n>${esc(q.text)}</p>${foot(q, "ask")}${q.answers.map((a) => `<div class="a">${by(a)}<p data-noi18n>${esc(a.text)}</p>${foot(a, "reply")}</div>`).join("")}<div class="a"><label class="l" for="a${q.id}">Your answer</label><textarea id="a${q.id}" maxlength="1000"></textarea><button class="btn line" type="button" data-ans="${q.id}">Answer</button><p class="msg" id="am${q.id}" role="status"></p></div></article>`).join("")
      : `<div class="q"><h3>No questions here yet. Yours could be the first.</h3><p class="mut">Try one of these:</p><div class="chips">${FIRST.map(([t, q]) => `<button type="button" class="btn line" data-try="${t}">${q}</button>`).join("")}</div></div>`;
  }
  $("g-f").innerHTML = ["All", ...TOPICS].map((c, i) => `<label><input type="radio" name="gf" value="${i ? c : ""}"${i ? "" : " checked"}>${c}</label>`).join(""); $("g-t").innerHTML = '<option value="">Choose</option>' + TOPICS.map((t) => `<option>${t}</option>`).join("");
  $("g-f").onchange = (e) => { topic = e.target.value; load(); };
  $("gf").onsubmit = async (e) => { e.preventDefault(); say("g-m", "Sending…"); const r = await post("ask", { topic: $("g-t").value, title: $("g-h").value, text: $("g-b").value, name: $("g-n").value, agree: $("g-ok").checked }, 1);
    if (r.care) { say("g-m", ""); $("gf").insertAdjacentHTML("beforebegin", care(r)); return; } if (r.error) return say("g-m", r.error, 1); $("gf").reset(); say("g-m", ""); $("g-new").open = false; topic = ""; $("g-f").querySelector("input").checked = true; load(); };
  $("g-l").onclick = async (e) => { const b = e.target.closest("button"); if (!b) return; const d = b.dataset;
    if (d.try) { $("g-new").open = true; $("g-t").value = d.try; $("g-h").value = b.textContent; $("g-b").focus(); return; }
    if (d.ans) { const r = await post("answer", { id: d.ans, text: $("a" + d.ans).value }, 1); if (r.care) { $("a" + d.ans).insertAdjacentHTML("beforebegin", care(r)); return; } if (r.error) return say("am" + d.ans, r.error, 1); return load(); }
    if (d.take) { if (b.dataset.sure) { await post("take", { on: d.take, id: d.id }, 1); load(); } else { b.dataset.sure = 1; b.textContent = "Tap again to remove it"; } return; }
    const on = d.help || d.flag; if (on) { const r = await post("mark", { on, id: d.id, flag: !!d.flag }, 1); b.disabled = true; b.textContent = r.error ? r.error : d.flag ? "Thank you. We'll look." : "Thank you"; } };
  // the team
  async function desk(x = {}) { const r = await post("desk", x); if (r.error) return; $("desk").hidden = false;
    $("d-l").innerHTML = r.open.map((t) => `<div class="q"><h3 data-noi18n>${esc(t.kind)}${t.about ? " · " + esc(t.about) : ""}</h3><p class="m">${esc(t.code)} · ${day(t.created)}</p><ul class="th">${t.notes.map((n) => `<li class="${n.side === "us" ? "us" : ""}" data-noi18n>${esc(n.text)}</li>`).join("")}</ul><textarea data-rt="${t.code}"></textarea><button class="btn" type="button" data-r="${t.code}">Reply</button></div>`).join("") + r.held.map((h) => `<div class="q"><p data-noi18n>${esc(h.text)}</p><div class="row"><button class="btn" type="button" data-h="${h.tbl}:${h.id}:live">Show again</button><button class="btn line" type="button" data-h="${h.tbl}:${h.id}:gone">Remove</button></div></div>`).join("") || '<p class="mut">Nothing waiting.</p>'; }
  $("d-l").onclick = (e) => { const b = e.target.closest("button"); if (!b) return; if (b.dataset.r) desk({ code: b.dataset.r, text: $("d-l").querySelector(`[data-rt="${b.dataset.r}"]`).value }); else { const [table, id, status] = b.dataset.h.split(":"); desk({ table, id, status }); } };
  A.refresh?.().catch?.(() => {}).finally?.(() => { load(); if (A.account) desk(); }); if (!A.refresh) load();
})();
