// Signing in to Zeroing: an email, the six numbers sent to it, and a few questions about what you are looking for.
// Looking round never needs it. Once signed in, your saved things, bag and orders come with you to any phone, if you agree.
window.ZJoin = (Z) => {
  "use strict";
  const { PAGE, T, h, disk, L, hi, toast, count, draw, svg, I, ENGINE, BOOT, Shelves, frame } = Z, view = document.getElementById("view"), $ = (x) => document.getElementById(x);
  const SES = "boot:session", token = () => { try { return localStorage.getItem(SES) || ""; } catch { return ""; } }, setToken = (t) => { try { t ? localStorage.setItem(SES, t) : localStorage.removeItem(SES); } catch { /* storage off */ } };
  const post = (path, body = {}) => fetch(ENGINE + path, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ...body, ...(token() ? { token: token() } : {}) }), signal: AbortSignal.timeout ? AbortSignal.timeout(20000) : undefined }).then((r) => r.json()).catch(() => ({ error: "Your internet may have dropped. Try again.", down: true }));
  const KEYS = { "boot:saved": "saved", "zeroing:bag": "bag", "zeroing:orders": "orders", "zeroing:care": "care" }, SYNC = "zeroing:sync", list = (k) => { const a = disk.get(k, []); return Array.isArray(a) ? a.filter((x) => x && typeof x === "object") : []; };
  let me = null, codes = false, known = false, about = null, step = "mail", mail = "", proof = "", wait = 0, clock = 0, next = "";
  const WHO = [["me", "Me"], ["women", "A woman"], ["men", "A man"], ["kids", "A child"], ["home", "Someone's home"]], SPEND = [500, 1000, 2500, 5000, 10000];

  // ---------- what comes with you ----------
  const rawSet = disk.set; let timer = 0, quiet = false; disk.set = (k, v) => { const ok = rawSet(k, v); if (ok && !quiet && KEYS[k] && me && disk.get(SYNC, false)) { clearTimeout(timer); timer = setTimeout(push, 1500); } return ok; };
  const mine = () => ({ saved: list("boot:saved"), bag: list("zeroing:bag"), orders: list("zeroing:orders"), care: disk.get("zeroing:care", {}) || {} });
  const push = () => { clearTimeout(timer); timer = 0; return post("/api/you/save", { things: mine() }); };
  addEventListener("visibilitychange", () => { if (document.hidden && timer) push(); });
  const join = (a, b, key) => { const s = new Set(); return [...a, ...b].filter((x) => { const k = key(x); return k && !s.has(k) && s.add(k); }); };
  function merge(t) { if (!t) return; quiet = true; const c = disk.get("zeroing:care", {}) || {};
    disk.set("boot:saved", join(list("boot:saved"), t.saved || [], (x) => x.k)); disk.set("zeroing:bag", join(list("zeroing:bag"), t.bag || [], (x) => x.g)); disk.set("zeroing:orders", join(list("zeroing:orders"), t.orders || [], (x) => [x.b, x.d, x.p].join()).sort((a, b) => String(b.d).localeCompare(String(a.d))));
    if (!(c.on || []).length && !c.from && !c.max && !c.d && t.care) disk.set("zeroing:care", t.care); quiet = false; }
  async function look() { const r = await post("/api/account/me"); known = !r.down; if (r.down) return; codes = !!r.codes; if (token() && !r.account) setToken(""); me = r.account || null; if (me) { const y = await post("/api/you/load"); if (!y.error) { about = y.about; if (y.things) { rawSet(SYNC, true); merge(y.things); } } } }
  const ready = look().then(() => { if (!L()) return; frame(); if (/^#\/(me|join|bag|orders)/.test(location.hash)) draw({ keep: true }); });

  // ---------- the pages ----------
  const chips = (name, l, on, many) => `<div class="chips wrapc" role="group">${l.map(([k, t]) => `<button type="button" class="chip" data-jc="${name}" data-v="${k}"${many ? " data-many" : ""} aria-pressed="${on.includes(String(k))}">${t}</button>`).join("")}</div>`;
  const shelves = () => Shelves.DEPTS.filter((d) => L().items.some((i) => Shelves.shelfOf(i)[0] === d.id)).map((d) => [d.id, h(hi() ? d.hi : d.name)]), er = '<p class="warnb" id="jer" role="alert" hidden></p>';
  const asks = (a) => `<h2 class="h3">${T("Who do you shop for?")}</h2>${chips("shops", WHO.map(([k, t]) => [k, T(t)]), a.shops || [], true)}<h2 class="h3">${T("What do you look for?")}</h2>${chips("likes", shelves(), a.likes || [], true)}<h2 class="h3">${T("How much, usually, for one thing?")}</h2>${chips("budget", SPEND.map((n) => [n, T("Up to {p}", { p: Z.rs(n) })]), a.budget ? [String(a.budget)] : [])}<label for="jl">${T("Anything you can't find anywhere?")}</label><textarea class="pickr" id="jl" rows="2" maxlength="200">${h(a.looking || "")}</textarea><label for="jt">${T("Your town")}</label><input class="pickr" id="jt" maxlength="40" autocomplete="address-level2" value="${h(a.town || "")}">`;
  const toProve = () => !!(me && codes && !me.proven); // an account from before codes began
  PAGE.join = (_, F) => {
    if (F.next && /^[a-z]{2,8}$/.test(F.next)) next = F.next; const page = (t, html) => ({ title: T("Sign in"), html: `<section class="join"><h1 tabindex="-1">${t}</h1>${html}</section>` }), skip = next === "bag" ? `<button type="button" class="lnk" data-j="skip">${T("Continue without signing in")}</button>` : "";
    if (step === "code") return page(T("Type the code"), `<p class="sub">${T("Sent to {e}. It works for 10 minutes.", { e: `<b>${h(mail)}</b>` })}</p><form data-jf="code" novalidate><label class="sr" for="jc">${T("Six-digit code")}</label><input class="pickr six" id="jc" inputmode="numeric" pattern="[0-9]*" maxlength="6" autocomplete="one-time-code">${er}<button class="btn main">${T("Continue")}</button></form><div class="row"><button type="button" class="lnk" data-j="again">${T("Send it again")}</button><button type="button" class="lnk" data-j="mail">${T(me ? "Not now" : "Use another email")}</button></div><p class="sub sm">${T("Nothing yet? Look in spam too.")}</p>`);
    if (me && step !== "about") return page(T("Your details"), `<p class="sub">${h(me.email)}</p>${toProve() ? `<div class="box"><h2>${T("Check your email")}</h2><p>${T("You are signed in on this phone only. Type a code from your email once, and your account opens on any phone.")}</p><button type="button" class="btn main" data-j="prove">${T("Send me a code")}</button></div>` : `<p class="sub sm">${T("Email checked.")}</p>`}<form data-jf="edit" novalidate><label for="jn">${T("Your name")}</label><input class="pickr" id="jn" maxlength="40" autocomplete="name" value="${h(me.name)}"><label for="jp">${T("Phone (optional)")}</label><input class="pickr" id="jp" type="tel" inputmode="tel" maxlength="20" autocomplete="tel" value="${h(me.phone)}">${asks(about || {})}<label class="tick"><input type="checkbox" id="js"${disk.get(SYNC, false) ? " checked" : ""}><span>${T("Keep my saved things, bag and orders with my account.")}</span></label><label class="tick"><input type="checkbox" id="jw"${me.news ? " checked" : ""}><span>${T("Email me now and then about new makers.")}</span></label>${er}<button class="btn main">${T("Save")}</button></form><div class="row"><button type="button" class="btn sml" data-j="out">${T("Sign out")}</button><button type="button" class="lnk sub" data-j="del">${T("Delete my account")}</button></div>`);
    if (known && !codes) return page(T("Sign in"), `<p>${T("Signing in opens soon. Everything else works without it.")}</p><a class="btn main" href="#/store">${T("Go to the shop")}</a>`);
    if (step === "about") return page(T("What are you looking for?"), `<p class="sub">${T("Your answers shape your shelves, and help us choose which makers to add.")}</p><form data-jf="about" novalidate><label for="jn">${T("Your name")}</label><input class="pickr" id="jn" maxlength="40" autocomplete="name"><label for="jp">${T("Phone (optional)")}</label><input class="pickr" id="jp" type="tel" inputmode="tel" maxlength="20" autocomplete="tel">${asks({})}<label class="tick"><input type="checkbox" id="js"><span>${T("Keep my saved things, bag and orders with my account.")}</span></label><label class="tick"><input type="checkbox" id="jw"><span>${T("Email me now and then about new makers.")}</span></label><label class="tick"><input type="checkbox" id="ja"><span>${T("I'm 18 or older, and I've read")} <a href="../legal.html#privacy" target="_blank" rel="noopener">${T("what Zeroing keeps")}</a>.</span></label>${er}<button class="btn main">${T("Create my account")}</button></form>`);
    return page(T("Sign in"), `<p class="sub">${next === "bag" ? T("So your bag and orders are here next time, on any phone.") : T("Your bag, orders and saved things, on any phone.")}</p><form data-jf="mail" novalidate><label for="je">${T("Email")}</label><input class="pickr" id="je" type="email" inputmode="email" maxlength="200" autocomplete="email" value="${h(mail)}">${er}<button class="btn main">${T("Send me a code")}</button></form><p class="sub sm">${T("New or returning, it's the same. There is no password.")}</p>${skip}`);
  };
  PAGE.join.after = () => { const c = $("jc"); if (c) c.focus({ preventScroll: true }); };
  const bad = (m, id) => { const e = $("jer"); if (e) { e.textContent = T(m); e.hidden = false; } if (id) $(id)?.focus(); return false; };
  const done = () => { step = "mail"; proof = ""; const to = next; next = ""; toast(T("Your email is checked. You're signed in.")); location.hash = to === "bag" ? "#/bag" : to === "lists" ? "#/lists" : "#/me"; };
  const picked = () => { const all = (n) => [...view.querySelectorAll(`[data-jc="${n}"][aria-pressed=true]`)].map((b) => b.dataset.v); return { shops: all("shops"), likes: all("likes"), budget: Number(all("budget")[0]) || 0, looking: $("jl").value.trim(), town: $("jt").value.trim() }; };
  async function sendCode() { const r = await post("/api/account/code", { email: mail }); if (r.off) { codes = false; known = true; draw(); return false; } if (r.error && !r.wait) { count("code_failed", { down: !!r.down }); return bad(r.error, "je"); } return true; }
  async function inside(r) { setToken(r.token); me = r.account; count("signed_in", {}); const y = await post("/api/you/load"); if (!y.error) { about = y.about; if (y.things) { rawSet(SYNC, true); merge(y.things); push(); } } }
  let busy = false; view.addEventListener("submit", async (e) => {
    const f = e.target.closest("[data-jf]"); if (!f) return; e.preventDefault(); if (busy) return; busy = true; const b = f.querySelector("button.main"); b.disabled = true; const k = f.dataset.jf;
    try {
      if (k === "mail") { mail = $("je").value.trim(); if (!/^\S+@\S+\.\S{2,}$/.test(mail)) return bad("Check your email address, e.g. name@example.com", "je"); if (await sendCode()) { step = "code"; count("code_sent", {}); draw(); } }
      else if (k === "code") { const c = $("jc").value.replace(/\D/g, ""); if (c.length !== 6) return bad("Type the six numbers from the email.", "jc"); const r = await post("/api/account/enter", { email: mail, code: c }); if (r.error) { $("jc").value = ""; return bad(r.error, "jc"); } if (r.token) { await inside(r); done(); } else { proof = r.proof; step = "about"; draw(); } }
      else {
        const phone = $("jp").value.trim(), name = $("jn").value.trim(), a = picked(), sync = $("js").checked, news = $("jw").checked;
        if (k === "about") { if (!$("ja").checked) return bad("Tick the box to say you're 18 or older and have read what we keep.", "ja"); const r = await post("/api/account/create", { app: "zeroing", kind: "shopper", email: mail, proof, name, phone, news, agree: true }); if (r.again) { step = "mail"; draw(); return bad(r.error); } if (r.error) return bad(r.error, /phone/i.test(r.error) ? "jp" : ""); setToken(r.token); me = r.account; count("account_made", { likes: a.likes.length }); }
        else { const r = await post("/api/account/update", { name, phone, news }); if (r.error) return bad(r.error, /phone/i.test(r.error) ? "jp" : ""); me = r.account; }
        rawSet(SYNC, sync); const s = await post("/api/you/save", { about: a, things: sync ? mine() : false }); if (s.error) { if (k !== "about") return bad(s.error); toast(T(s.error)); } about = a;
        const c = disk.get("zeroing:care", {}) || {}; if (!c.d && !c.max && !(c.on || []).length && a.budget) disk.set("zeroing:care", { ...c, max: a.budget }); // the shelves start from what they told us
        if (k === "about") done(); else toast(T("Saved."));
      }
    } finally { busy = false; b.disabled = false; }
  });
  view.addEventListener("input", (e) => { if (e.target.id === "jc") { const v = e.target.value.replace(/\D/g, "").slice(0, 6); e.target.value = v; if (v.length === 6) e.target.form.requestSubmit(); } });
  view.addEventListener("click", async (e) => {
    const c = e.target.closest("[data-jc]"); if (c) { const on = c.getAttribute("aria-pressed") !== "true"; if (!("many" in c.dataset)) for (const x of view.querySelectorAll(`[data-jc="${c.dataset.jc}"]`)) x.setAttribute("aria-pressed", "false"); c.setAttribute("aria-pressed", on); return; }
    const b = e.target.closest("[data-j]"); if (!b) return; const k = b.dataset.j;
    if (k === "mail") { step = "mail"; return draw(); }
    if (k === "prove") { b.disabled = true; mail = me.email; if (await sendCode()) { step = "code"; count("code_sent", { old: true }); draw(); } else b.disabled = false; return; }
    if (k === "again") { b.disabled = true; const r = await post("/api/account/code", { email: mail }); r.error ? bad(r.error) : toast(T("A new code is on its way.")); setTimeout(() => { b.disabled = false; }, (r.wait || 40) * 1000); return; }
    if (k === "skip") { try { sessionStorage.setItem("zeroing:noask", "1"); } catch { /* fine */ } skipped = true; next = ""; count("signin_skipped", {}); location.hash = "#/bag"; return; }
    if (k === "out") { if (timer) await push(); await post("/api/account/logout"); leave(); return; }
    if (k === "del") { if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = T("Tap again to delete it for good"); return; } const r = await post("/api/account/delete"); if (r.error) return bad(r.error); leave(); toast(T("Your account is gone.")); }
  });
  function leave() { const was = disk.get(SYNC, false); setToken(""); me = null; about = null; step = "mail"; mail = ""; rawSet(SYNC, false); if (was) for (const k of Object.keys(KEYS)) rawSet(k, k === "zeroing:care" ? {} : []); /* a shared phone keeps nothing of theirs */ location.hash = "#/me"; draw(); }

  // ---------- where it shows ----------
  let skipped = (() => { try { return sessionStorage.getItem("zeroing:noask") === "1"; } catch { return false; } })();
  const wrap = (name, fn) => { const was = PAGE[name]; PAGE[name] = Object.assign((...a) => { const p = was(...a); try { p.html = fn(p.html, ...a) || p.html; } catch (e) { console.warn("zeroing:", e.message); } return p; }, was); };
  wrap("me", (html) => { const box = me ? `<div class="box acct"><div><h2>${h(me.name || me.email)}</h2>${me.name ? `<p class="sub sm">${h(me.email)}</p>` : ""}</div><a class="btn ${toProve() ? "main" : "sml"}" href="#/join">${T(toProve() ? "Check your email" : "Your details")}</a></div>` : codes ? `<div class="box acct"><div><h2>${T("Sign in")}</h2><p class="sub sm">${T("Your bag, orders and saved things, on any phone.")}</p></div><a class="btn main" href="#/join">${T("Sign in with email")}</a></div>` : "";
    return box ? html.replace(/(<\/h1>)<p class="sub"[^>]*>[^<]*<\/p>/, `$1${box}`) : html; });
  // before the first checkout, once: skippable, because the brand's own checkout asks for an email anyway
  document.addEventListener("click", (e) => { const a = e.target.closest?.("[data-pay]"); if (!a || me || !codes || skipped) return; e.preventDefault(); e.stopImmediatePropagation(); step = "mail"; location.hash = "#/join?next=bag"; }, true);
  return { ready, get me() { return me; } };
};
