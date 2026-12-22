// The creator desk page: a brand's own list (kept on its device), creators on Boot, briefs, and a creator's own card.
(() => {
  const $ = (id) => document.getElementById(id), L = window.CreatorList, A = window.BootAccount;
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const get = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, set = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } };
  const inr = (n) => "₹" + Number(n).toLocaleString("en-IN"), num = (n) => Number(n).toLocaleString("en-IN");
  const CATS = ["Skincare", "Hair and body", "Clothing", "Food", "Home", "Craft and culture", "Travel", "Parenting", "Fitness", "Other"], LANGS = ["Hindi", "English", "Bengali", "Marathi", "Telugu", "Tamil", "Gujarati", "Urdu", "Kannada", "Odia", "Malayalam", "Punjabi", "Assamese"], BANDS = ["Under 1,000", "1,000 to 10,000", "10,000 to 50,000", "50,000 to 2 lakh", "Over 2 lakh"];
  const MARKS = [["new", "New"], ["short", "Shortlisted"], ["asked", "Asked"], ["yes", "Agreed"], ["posted", "Posted"], ["paid", "Paid"], ["no", "Not now"]], PAY = { paid: "Money", product: "Product only", both: "Money and product" };
  const opts = (a, any) => (any ? `<option value="">${any}</option>` : "") + a.map((x) => `<option>${x}</option>`).join("");
  $("n-cat").innerHTML = opts(CATS, "Any"); $("n-lang").innerHTML = opts(LANGS, "Any"); $("b-c").innerHTML = opts(CATS); $("b-l").innerHTML = opts(LANGS, "Any"); $("c-b").innerHTML = opts(BANDS);
  $("c-cats").innerHTML = CATS.map((c) => `<label><input type="checkbox" value="${c}">${c}</label>`).join(""); $("c-langs").innerHTML = LANGS.map((c) => `<label><input type="checkbox" value="${c}">${c}</label>`).join("");
  const link = (c) => `https://www.${c.platform === "youtube" ? "youtube.com/@" : "instagram.com/"}${encodeURIComponent(c.handle)}`;
  const say = (id, t, bad) => { $(id).textContent = t; $(id).classList.toggle("e", !!bad); };
  const save = (name, text, type = "text/csv") => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); };

  function side(w) { document.querySelectorAll("[data-side]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.side === w)); $("side-brand").hidden = w !== "brand"; $("side-creator").hidden = w !== "creator"; if (w === "creator") loadBriefs(); }
  document.querySelectorAll("[data-side]").forEach((b) => (b.onclick = () => { side(b.dataset.side); history.replaceState(null, "", b.dataset.side === "creator" ? "#creator" : "#brand"); }));

  // ---- the brand's own list ----
  let list = get("boot:creators", []);
  const need = () => ({ cat: $("n-cat").value, city: $("n-city").value.trim(), lang: $("n-lang").value, budget: +$("n-bud").value || 0, min: +$("n-min").value || 0, max: +$("n-max").value || 0 });
  const N = get("boot:need", null); if (N) { $("n-cat").value = N.cat; $("n-city").value = N.city; $("n-lang").value = N.lang; $("n-bud").value = N.budget || ""; $("n-min").value = N.min || ""; $("n-max").value = N.max || ""; }
  const why = (f) => [f.yes.length ? `<span class="fit">Fits: ${esc(f.yes.join(", "))}.</span>` : "", f.no.length ? `Doesn't match: ${esc(f.no.join(", "))}.` : "", f.ask.length ? `Ask: ${esc(f.ask.join(", "))}.` : ""].filter(Boolean).join(" ");
  function draw() {
    $("mine").hidden = !list.length; if (!list.length) return; const n = need(), on = Object.values(n).some(Boolean);
    const rows = list.map((c) => ({ c, f: L.fit(c, n) })).sort((a, b) => (a.c.mark === "no") - (b.c.mark === "no") || (on ? b.f.order - a.f.order : 0));
    const k = MARKS.slice(1, 6).map(([v, t]) => [t, list.filter((c) => c.mark === v).length]).filter((x) => x[1]);
    $("lsum").textContent = `${list.length} creator${list.length > 1 ? "s" : ""}${k.length ? ": " + k.map((x) => `${x[1]} ${x[0].toLowerCase()}`).join(", ") : ""}.`;
    $("rows").innerHTML = rows.slice(0, 300).map(({ c, f }) => `<div class="cr"><b><a href="${link(c)}" target="_blank" rel="noopener noreferrer">@${esc(c.handle)}</a></b><select data-m="${esc(c.handle)}" aria-label="Mark for ${esc(c.handle)}">${MARKS.map(([v, t]) => `<option value="${v}"${c.mark === v ? " selected" : ""}>${t}</option>`).join("")}</select>
<p>${[c.name && esc(c.name), c.city && esc(c.city), c.followers && num(c.followers) + " followers", c.rate && inr(c.rate), c.phone && esc(c.phone)].filter(Boolean).join(" · ") || "Only the handle is known"}</p>${on ? `<p>${why(f)}</p>` : ""}${c.note ? `<p>${esc(c.note)}</p>` : ""}</div>`).join("") + (rows.length > 300 ? `<p class="mut">Showing the first 300. Download to see all.</p>` : "");
  }
  const keep = () => { if (!set("boot:creators", list)) say("lmsg", "This browser won't save the list. Download it before you leave.", true); };
  $("rows").addEventListener("change", (e) => { const h = e.target.dataset.m, c = list.find((x) => x.handle === h); if (c) { c.mark = e.target.value; keep(); draw(); document.querySelector(`[data-m="${CSS.escape(h)}"]`)?.focus(); } });
  ["n-cat", "n-city", "n-lang", "n-bud", "n-min", "n-max"].forEach((i) => $(i).addEventListener("change", () => { set("boot:need", need()); draw(); }));
  $("add").onclick = async () => { say("lmsg", "Reading…"); try { const f = $("f").files[0], got = f ? await L.file(f) : L.text($("pst").value); if (!got.rows.length) return say("lmsg", "No handles found. Each creator needs an @handle or a profile link.", true);
    const m = L.merge(list, got.rows); list = m.list; keep(); draw(); say("lmsg", `Read ${got.kind}: ${m.fresh} new, ${new Set(got.rows.map((r) => r.handle)).size - m.fresh} already in your list.`); $("f").value = ""; $("pst").value = ""; $("mine").scrollIntoView({ behavior: "smooth" }); } catch (e) { say("lmsg", /first|over 20/.test(e.message) ? e.message : "That file couldn't be read. Save it as .csv and try again.", true); } };
  $("tpl").onclick = () => save("creator-list-template.csv", "\ufeffHandle,Name,City,Followers,Rate for one reel,What they make,Languages,Money or product,Phone,Note\r\n@example,Example name,Jaipur,12000,5000,Clothing,Hindi,Money,,Delete this row\r\n");
  $("dl").onclick = () => save("my-creators.csv", L.toCsv(list));
  $("clr").onclick = (e) => { if (e.target.dataset.sure) { list = []; keep(); draw(); say("lmsg", "Cleared."); delete e.target.dataset.sure; e.target.textContent = "Clear the list"; } else { e.target.dataset.sure = 1; e.target.textContent = "Tap again to clear"; } };
  $("sh").onclick = async (e) => { const s = list.filter((c) => ["short", "asked", "yes"].includes(c.mark)); if (!s.length) { e.target.textContent = "Mark some as Shortlisted first"; setTimeout(() => (e.target.textContent = "Share the shortlist"), 2500); return; }
    const t = "Creator shortlist\n\n" + s.map((c) => `@${c.handle}${c.city ? ", " + c.city : ""}${c.followers ? ", " + num(c.followers) + " followers" : ""}\n${link(c)}`).join("\n\n"); if (navigator.share) { try { await navigator.share({ text: t }); } catch { /* closed */ } } else window.open("https://wa.me/?text=" + encodeURIComponent(t), "_blank", "noopener"); };

  // ---- creators on Boot ----
  const post = async (path, body, role) => { let r = await A.post(path, body); if (r.need === "account" || r.need === "brand") { if (await A.need(r.need === "brand" ? "brand" : role)) r = await A.post(path, body); } return r; };
  const face = (c) => `<b><a href="${link(c)}" target="_blank" rel="noopener noreferrer">@${esc(c.handle)}</a></b><span></span><p>${[c.cats.join(", "), c.city, c.langs.join(", "), c.band + " followers", c.rate && "from " + inr(c.rate), PAY[c.takes]].filter(Boolean).map(esc).join(" · ")}</p>${c.about ? `<p>${esc(c.about)}</p>` : ""}`;
  $("see").onclick = async () => { say("smsg", "Loading…"); const n = need(), r = await post("/api/creators/list", { cat: n.cat, lang: n.lang, city: n.city }, "brand"); if (r.error) return say("smsg", r.error, true); say("smsg", r.creators.length ? `${r.creators.length} creators match.` : "No one matches yet. This list is new. Post a brief below, or open your own list above."); $("crs").innerHTML = r.creators.map((c) => `<div class="cr">${face(c)}</div>`).join(""); };

  const day = (n) => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10); $("b-u").min = day(0); $("b-u").max = day(60); $("b-u").value = day(14);
  $("b-p").onchange = () => ($("b-aw").hidden = $("b-p").value === "product");
  const brandKey = () => { let k = ""; try { k = localStorage.getItem("boot:brandkey") || ""; if (!k) { k = [...crypto.getRandomValues(new Uint8Array(16))].map((x) => x.toString(16).padStart(2, "0")).join(""); localStorage.setItem("boot:brandkey", k); } } catch { /* storage off */ } return k; };
  $("bf").onsubmit = async (e) => { e.preventDefault(); say("bmsg", "Posting…"); const r = await post("/api/creators/brief", { title: $("b-t").value, need: $("b-n").value, cat: $("b-c").value, lang: $("b-l").value, city: $("b-ci").value, until: $("b-u").value, pay: $("b-p").value, amount: $("b-a").value, key: brandKey() }, "brand");
    if (r.need === "verify") { say("bmsg", ""); return verify(r.host); } if (r.error) return say("bmsg", r.error, true); say("bmsg", "Your brief is live. Creators who want it will show here."); $("bf").reset(); $("b-u").value = day(14); mine(); };
  async function verify(host) {
    const v = $("vf"), key = brandKey(), r = await A.post("/api/verify/start", { host, key }); v.hidden = false; if (r.error) { v.innerHTML = `<p class="msg e">${esc(r.error)}</p>`; return; }
    const tag = `<meta name="boot-verify" content="${r.code}">`;
    v.innerHTML = `<h2>Prove ${esc(host)} is yours</h2><p>So nobody can post in your brand's name. Add this line to your homepage, inside &lt;head&gt;. In Shopify: Online Store, Themes, Edit code, theme.liquid.</p><pre>${esc(tag)}</pre><button class="btn" type="button">I've added it. Check now</button><p class="msg" role="status"></p>`;
    v.querySelector("button").onclick = async () => { const m = v.querySelector(".msg"); m.textContent = "Checking your homepage…"; const c = await A.post("/api/verify/check", { host, key }); if (c.verified) { v.hidden = true; $("bf").requestSubmit(); } else m.textContent = c.error || "Not found yet."; }; v.scrollIntoView({ behavior: "smooth" });
  }

  // ---- briefs and the creator's own card ----
  let sent = [];
  async function loadBriefs() { const r = await A.post("/api/creators/briefs"); if (r.error) { $("brs").innerHTML = `<p class="mut">${esc(r.error)}</p>`; return; }
    $("brs").innerHTML = r.briefs.length ? r.briefs.map((b) => `<div class="cr"><b>${esc(b.title)}</b><span>${b.amount ? inr(b.amount) : ""}</span><p>${[b.brand, PAY[b.pay], b.cat, b.city, b.lang, "answer by " + new Date(b.until).toLocaleDateString("en-IN", { day: "numeric", month: "short" })].filter(Boolean).map(esc).join(" · ")} · <a href="https://${esc(b.site)}" target="_blank" rel="noopener noreferrer nofollow">${esc(b.site)}</a></p><p style="color:inherit">${esc(b.need)}</p><p>${sent.includes(b.id) ? "You've told them you're interested." : `<button class="btn line" type="button" data-in="${b.id}">I'm interested</button>`}</p></div>`).join("") : `<p>No open briefs right now. Add yourself below, and brands can find you.</p>`; }
  $("brs").addEventListener("click", async (e) => { const b = e.target.closest("[data-in]"); if (!b) return; b.disabled = true; const r = await post("/api/creators/interested", { id: +b.dataset.in }, "creator"); if (r.error) { b.outerHTML = `<span>${esc(r.error)}</span>`; if (r.need === "creator") $("cf").scrollIntoView({ behavior: "smooth" }); return; } sent.push(+b.dataset.in); loadBriefs(); });
  const picked = (id) => [...$(id).querySelectorAll(":checked")].map((x) => x.value);
  $("cf").onsubmit = async (e) => { e.preventDefault(); say("cmsg", "Saving…"); const r = await post("/api/creators/join", { handle: $("c-h").value, platform: $("c-p").value, cats: picked("c-cats"), langs: picked("c-langs"), city: $("c-city").value, band: $("c-b").value, takes: $("c-t").value, rate: $("c-r").value, about: $("c-a").value, agree: $("c-ok").checked }, "creator"); if (r.error) return say("cmsg", r.error, true); say("cmsg", "Saved."); mine(); };
  function status(c) {
    $("cst").innerHTML = c.status === "live" ? `<p><b>You're listed.</b> Brands can see @${esc(c.handle)}.</p><button class="btn line" type="button" id="lv">Remove me from the list</button>`
      : c.status === "refused" ? "<p>We couldn't confirm that account is yours, so it isn't listed. Check the handle and save again.</p>"
      : `<h2>One last step</h2><p>From @${esc(c.handle)}, send this code to <a href="https://www.instagram.com/zeroingnow" target="_blank" rel="noopener">@zeroingnow</a> on Instagram${c.platform === "youtube" ? ", with a link to it in your channel's About page" : ""}. It shows us the account is yours. A person checks, so give it a few days.</p><p class="code">${esc(c.code)}</p><button class="btn line" type="button" id="lv">Remove me</button>`;
    const lv = $("lv"); if (lv) lv.onclick = async () => { await A.post("/api/creators/leave"); $("cst").innerHTML = "<p>Removed.</p>"; };
  }
  async function mine() {
    if (!A.account) return; const r = await A.post("/api/creators/mine"); if (r.error) return; sent = r.sent; if (r.creator) { const c = r.creator; status(c); $("c-h").value = c.handle; $("c-p").value = c.platform; $("c-city").value = c.city; $("c-b").value = c.band; $("c-t").value = c.takes; $("c-r").value = c.rate || ""; $("c-a").value = c.about; [["c-cats", c.cats], ["c-langs", c.langs]].forEach(([i, v]) => $(i).querySelectorAll("input").forEach((x) => (x.checked = v.includes(x.value)))); }
    $("mybr").innerHTML = r.briefs.length ? `<h2>Your briefs</h2><div class="card">${r.briefs.map((b) => `<div class="cr"><b>${esc(b.title)}</b><span>${b.status === "open" ? `<button class="btn line" style="margin:0" type="button" data-cl="${b.id}">Close</button>` : esc(b.status)}</span><p>${b.interested.length ? b.interested.length + " interested" : "No answers yet"}</p></div>${b.interested.map((c) => `<div class="cr" style="padding-left:16px">${face(c)}${c.note ? `<p>${esc(c.note)}</p>` : ""}</div>`).join("")}`).join("")}</div>` : "";
    if (A.account.staff) staff();
  }
  $("mybr").addEventListener("click", async (e) => { const b = e.target.closest("[data-cl]"); if (b) { await A.post("/api/creators/close", { id: +b.dataset.cl }); mine(); } });
  async function staff(b = {}) { const r = await A.post("/api/creators/review", b); if (r.error) return; $("staff").hidden = false; $("stl").innerHTML = r.pending.length ? r.pending.map((c) => `<div class="cr">${face(c)}<p>Code to look for in messages: <b>${esc(c.code)}</b></p><p><button class="btn" type="button" data-st="live" data-h="${esc(c.handle)}" data-p="${c.platform}" data-c="${esc(c.code)}">The code came. List them</button> <button class="btn line" type="button" data-st="refused" data-h="${esc(c.handle)}" data-p="${c.platform}" data-c="${esc(c.code)}">Refuse</button></p></div>`).join("") : "<p>No one is waiting.</p>"; }
  $("stl").addEventListener("click", (e) => { const b = e.target.closest("[data-st]"); if (b) staff({ status: b.dataset.st, handle: b.dataset.h, platform: b.dataset.p, code: b.dataset.c }); });

  draw(); if (location.hash === "#creator") side("creator"); A.refresh().then(() => { mine(); });
})();
