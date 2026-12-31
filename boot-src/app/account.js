// Boot account: four checks free, then an email address and the six-digit code Boot sends to it, Google, or a password for people who set one.
(() => {
  const HERE = document.currentScript?.src || "";
  // the password part is fetched only when someone uses it
  const helper = () => window.ZPass ? Promise.resolve(window.ZPass) : new Promise((ok, no) => { const x = document.createElement("script"); x.src = HERE.replace(/account\.js/, "pass.js"); x.onload = () => ok(window.ZPass); x.onerror = no; document.head.appendChild(x); });
  const API = () => window.BOOT_ENGINE || "";
  const get = (k) => { try { return localStorage.getItem(k) || ""; } catch { return ""; } }, set = (k, v) => { try { v ? localStorage.setItem(k, v) : localStorage.removeItem(k); } catch { /* storage off */ } };
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const b64u = (b) => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  const track = (e, p) => { try { window.posthog && window.posthog.capture(e, p); } catch { /* fine */ } };
  let device = get("boot:device");
  if (device.length < 16) { device = b64u(crypto.getRandomValues(new Uint8Array(18))); set("boot:device", device); }
  let state = { account: null, free_left: 4 };
  const ids = () => ({ device, ...(get("boot:session") ? { token: get("boot:session") } : {}) });
  const post = async (path, body = {}) => { try { return await (await fetch(API() + path, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ...ids(), ...body }) })).json(); } catch { return { error: "Couldn't reach Boot. Check your connection and try again." }; } };

  async function refresh() { const r = await post("/api/account/me"); if (!r.error && "account" in r) { if (!r.account && get("boot:session")) set("boot:session", ""); state = r; } draw(); return state; }

  const css = `dialog.ac{border:0;padding:0;width:100%;max-width:460px;max-height:92vh;margin:auto auto 0;border-radius:22px 22px 0 0;background:var(--bg);color:var(--ink)}dialog.ac::backdrop{background:rgba(20,18,15,.45)}
.ac .in{padding:22px 20px calc(24px + env(safe-area-inset-bottom))}.ac h2{margin:0 44px 6px 0;font-size:1.4rem}.ac p{color:var(--sub);line-height:1.5;margin:0 0 12px}.ac .x{float:right;width:44px;height:44px;margin:-8px -8px 0 0;border:0;border-radius:50%;background:var(--fill);color:var(--ink);font-size:1.3rem;cursor:pointer}
.ac label.f{display:block;border:0;padding:0;font-size:.85rem;color:var(--sub);margin:12px 0 4px}.ac input[type=text],.ac input[type=url],.ac input[type=email],.ac input[type=tel],.ac input[type=password]{width:100%;font:inherit;color:inherit;background:var(--card);border:1px solid var(--line);border-radius:12px;padding:12px 14px;min-height:48px}
.ac .ck{align-items:center;min-height:44px;display:grid;grid-template-columns:24px 1fr;gap:10px;margin:8px 0;font-size:.93rem;line-height:1.45;cursor:pointer}.ac .ck input{width:22px;height:22px;margin:0;accent-color:var(--ink)}
.ac .pw{position:relative}.ac .pw input{padding-right:78px}.ac .pw button{position:absolute;right:4px;bottom:2px;min-width:64px;min-height:44px;border:0;background:none;color:var(--sub);font:inherit;font-size:.9rem;cursor:pointer}.ac .hint{font-size:.88rem;margin:10px 0 0}.ac .btn{width:100%;margin-top:8px}.ac .alt{display:block;font-family:inherit;font-size:1rem;width:100%;background:none;border:0;padding:14px 0 4px;color:var(--ink);font-weight:600;text-decoration:underline;text-decoration-color:var(--line);text-underline-offset:4px;cursor:pointer}
.ac .alt[disabled]{color:var(--sub);text-decoration:none;cursor:default}.ac .er{color:var(--red);min-height:1.4em;margin:10px 0 0;font-size:.93rem}.ac input.six{font:600 1.7rem/1.2 ui-monospace,Menlo,Consolas,monospace;letter-spacing:.42em;text-align:center;padding:14px 0 14px .42em}
@media (min-width:700px){dialog.ac{margin:auto;border-radius:22px}}`;
  let dlg, done;
  function sheet(html) {
    if (!dlg) { const s = document.createElement("style"); s.textContent = css; document.head.appendChild(s); dlg = document.createElement("dialog"); dlg.className = "ac"; dlg.setAttribute("aria-labelledby", "ac-t"); document.body.appendChild(dlg);
      dlg.addEventListener("click", (e) => { const y = e.target.closest("[data-eye]"); if (y) { const i = dlg.querySelector("#" + y.dataset.eye), on = i.type === "password"; i.type = on ? "text" : "password"; y.setAttribute("aria-pressed", on); y.textContent = on ? "Hide" : "Show"; return; } if (e.target === dlg || e.target.closest(".x")) close(false); }); dlg.addEventListener("cancel", (e) => { e.preventDefault(); close(false); }); }
    dlg.innerHTML = `<div class="in"><button class="x" type="button" aria-label="Close">×</button>${html}<p class="er" role="alert"></p></div>`;
    if (!dlg.open) dlg.showModal();
  }
  const err = (m) => { const e = dlg.querySelector(".er"); if (e) e.textContent = m; };
  function close(ok) { if (dlg?.open) dlg.close(); const d = done; done = null; d && d(ok); }
  const signedIn = (r) => { set("boot:session", r.token); state = { ...state, account: r.account }; draw(); };
  const busy = (b, on) => { b.disabled = on; };

  const brandFields = (a) => `<label class="f" for="ac-n">Brand name</label><input id="ac-n" type="text" required maxlength="60" autocomplete="organization" value="${esc(a?.name || "")}"><label class="f" for="ac-s">Website, or Instagram</label><input id="ac-s" type="text" required inputmode="url" autocapitalize="none" spellcheck="false" maxlength="200" placeholder="yourbrand.in or @yourbrand" autocomplete="url" value="${esc(a?.site || "")}">`;
  const mailField = (v) => `<label class="f" for="ac-e">Email</label><input id="ac-e" type="email" required inputmode="email" maxlength="200" autocomplete="email" placeholder="name@example.com" value="${esc(v || "")}">`;
  const phoneField = (v, need) => `<label class="f" for="ac-t2">Phone</label><input id="ac-t2" type="tel"${need ? " required" : ""} inputmode="tel" maxlength="20" autocomplete="tel" placeholder="98765 43210" value="${esc(v || "")}">`;
  const passField = (id, label, now, hint) => `<label class="f" for="${id}">${label}</label><div class="pw ph-no-capture"><input id="${id}" type="password" maxlength="200" autocomplete="${now ? "current" : "new"}-password" autocapitalize="none" spellcheck="false"><button type="button" data-eye="${id}" aria-pressed="false" aria-label="Show the password">Show</button></div>${hint ? `<p class="hint">${hint}</p>` : ""}`;
  const raw = (id) => dlg.querySelector(id)?.value || "";
  const val = (id) => dlg.querySelector(id)?.value.trim() || "";
  const mailOk = () => /^\S+@\S+\.\S{2,}$/.test(val("#ac-e")) || (err("Check your email address, e.g. name@example.com"), false);
  const phoneOk = () => val("#ac-t2").replace(/\D/g, "").length >= 8 || (err("Check your phone number. Indian numbers have 10 digits; for others, start with + and the country code."), false);
  const onEnter = (id, fn) => dlg.querySelector(id).addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); fn(); } });
  const intro = (kind) => (kind === "brand" ? "Brand tools need a brand account. It's free." : kind === "creator" || kind === "maker" ? "It's free. Brands see your public page, never these details." : "It's free, and checks stay free.");
  // Continue with Google: a trip to Google's own page and back, with nothing of Google's running on ours
  const toGoogle = (id, back) => { const r = (n) => btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(n)))).replace(/[+/=]/g, ""), w = { state: r(18), nonce: r(24), back }; try { sessionStorage.setItem("zeroing:g", JSON.stringify(w)); } catch { return false; } location.href = "https://accounts.google.com/o/oauth2/v2/auth?" + new URLSearchParams({ client_id: id, redirect_uri: location.origin + "/app/in/", response_type: "id_token", scope: "openid email profile", state: w.state, nonce: w.nonce, prompt: "select_account" }); return true; };
  const fromGoogle = () => { try { const n = JSON.parse(sessionStorage.getItem("zeroing:gnote") || "null"); sessionStorage.removeItem("zeroing:gnote"); return n; } catch { return null; } };
  let sentTo = "";

  // Step one: an email. The same step signs you in or starts a new account.
  function startSheet(kind, why, email) {
    if (state.codes === false) return aboutSheet(kind, "", "", why); // no sender yet: an account starts with your details
    sheet(`<h2 id="ac-t">Your email</h2><p>${esc(why || intro(kind))}</p>${state.google ? `<button class="btn line goog" type="button" id="ac-g"><svg viewBox="0 0 48 48" width="20" height="20" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.700 1.200 9.200 3.600l6.900-6.900C35.900 2.400 30.500 0 24 0 14.600 0 6.500 5.400 2.600 13.200l8 6.200C12.400 13.700 17.700 9.500 24 9.500z"/><path fill="#4285F4" d="M47 24.600c0-1.600-.2-3.100-.4-4.600H24v9h12.900c-.6 3-2.300 5.500-4.800 7.200l7.700 6C44.400 38 47 31.800 47 24.600z"/><path fill="#FBBC05" d="M10.500 28.600a14.500 14.500 0 0 1 0-9.200l-8-6.200a24 24 0 0 0 0 21.600l8-6.200z"/><path fill="#34A853" d="M24 48c6.500 0 11.900-2.100 15.900-5.800l-7.700-6c-2.200 1.500-4.900 2.300-8.200 2.300-6.300 0-11.600-4.200-13.500-9.900l-8 6.200C6.500 42.600 14.600 48 24 48z"/></svg><span>Continue with Google</span></button><p class="hint" style="text-align:center">or</p>` : ""}${mailField(email || sentTo)}<p class="hint">We'll send a six-digit code.</p><button class="btn" type="button" id="ac-go">Send me a code</button><button class="alt" type="button" id="ac-pw">Use a password</button>${kind === "shopper" ? '<button class="alt" type="button" id="ac-br">I run a brand</button>' : ""}`);
    const go = async () => { if (!mailOk()) return; const b = dlg.querySelector("#ac-go"), e = val("#ac-e"); busy(b, true); err(""); const r = await post("/api/account/code", { email: e });
      if (r.off) { state.codes = false; return aboutSheet(kind, e, "", why); } if (r.error && !r.wait) { err(r.error); return busy(b, false); }
      sentTo = e; codeSheet(e, (x) => { if (x.token) { signedIn(x); track("account_signed_in", {}); if (kind === "brand" && x.account.kind !== "brand") return upgradeSheet(); close(true); } else aboutSheet(kind, e, x.proof); }, () => startSheet(kind, why, e)); };
    dlg.querySelector("#ac-go").onclick = go; onEnter("#ac-e", go); if (state.google) dlg.querySelector("#ac-g").onclick = () => { try { sessionStorage.setItem("boot:kind", kind); } catch { /* fine */ } track("google_start", {}); if (!toGoogle(state.google, "/boot/#more")) err("Google sign-in didn't work this time. Use a code by email instead."); }; else dlg.querySelector("#ac-e").focus();
    dlg.querySelector("#ac-pw").onclick = () => passSheet(kind, why, val("#ac-e"));
    const br = dlg.querySelector("#ac-br"); if (br) br.onclick = () => startSheet("brand", "", val("#ac-e"));
  }
  // For someone who has set a password. A code by email always works too, so there is nothing to reset.
  function passSheet(kind, why, email) {
    sheet(`<h2 id="ac-t">Sign in with a password</h2><form novalidate>${mailField(email || sentTo).replace('autocomplete="email"', 'autocomplete="username"')}${passField("ac-k", "Password", true)}<button class="btn" id="ac-go">Sign in</button></form><button class="alt" type="button" id="ac-code">Forgot it, or never set one? Get a code</button>`);
    dlg.querySelector("form").onsubmit = async (e) => { e.preventDefault(); if (!mailOk()) return; const pw = raw("#ac-k"), m = val("#ac-e"), b = dlg.querySelector("#ac-go"); if (!pw) return err("Type your password."); busy(b, true); err("");
      let r; try { r = await post("/api/account/login", { email: m, key: await (await helper()).key(m, pw) }); } catch { r = { error: "That didn't work. Try again." }; }
      if (r.error) { err(r.error); busy(b, false); dlg.querySelector("#ac-k").select(); return; } sentTo = m; signedIn(r); track("account_signed_in", { password: true }); if (kind === "brand" && r.account.kind !== "brand") return upgradeSheet(); close(true); };
    dlg.querySelector("#ac-code").onclick = () => startSheet(kind, why, val("#ac-e")); dlg.querySelector(email || sentTo ? "#ac-k" : "#ac-e").focus();
  }
  // Set, change or take off the password.
  function keySheet(proof) {
    const a = state.account, had = !!a.pass, ask = had && !proof;
    sheet(`<h2 id="ac-t">${had ? "Change your password" : "Set a password"}</h2><p>${had ? "Your other phones will be signed out." : "Sign in with it on any phone. A code by email goes on working."}</p><form novalidate><input class="hidden" type="email" autocomplete="username" value="${esc(a.email)}" hidden>${ask ? passField("ac-o", "Your password now", true) : ""}${passField("ac-k", had ? "New password" : "Password", false, "At least 8 letters or numbers. A few words you'll remember work well.")}<button class="btn" id="ac-go">Save</button></form>${ask ? '<button class="alt" type="button" id="ac-forgot">I\u2019ve forgotten it</button>' : ""}${had ? '<button class="alt" type="button" id="ac-off">Take the password off</button>' : ""}`);
    const byCode = async () => { const c = await post("/api/account/code", { email: a.email }); if (c.error && !c.wait) return err(c.error); codeSheet(a.email, (x) => keySheet(x.proof), () => close(false), true); };
    const save = async (off) => { const b = dlg.querySelector("#ac-go"), pw = raw("#ac-k"); err(""); let h; try { h = await helper(); } catch { return err("That didn't work. Try again."); } if (ask && !raw("#ac-o")) return err("Type your password now."); const bad = off ? "" : h.weak(pw, a.email); if (bad) return err(bad); busy(b, true);
      const r = await post("/api/account/password", { ...(off ? { off: true } : { key: await h.key(a.email, pw) }), ...(ask ? { old: await h.key(a.email, raw("#ac-o")) } : {}), ...(proof ? { proof } : {}) });
      if (r.need === "code") return byCode(); if (r.error) { err(r.error); return busy(b, false); } state = { ...state, account: r.account }; draw(); track("password_" + (off ? "off" : "set"), {}); sheet(`<h2 id="ac-t">${off ? "Password taken off" : "Password saved"}</h2><p>${off ? "Sign in with a code by email." : "Use it next time you sign in."}</p><button class="btn" type="button" id="ac-go">Done</button>`); dlg.querySelector("#ac-go").onclick = () => close(true); };
    dlg.querySelector("form").onsubmit = (e) => { e.preventDefault(); save(false); }; const g = dlg.querySelector("#ac-forgot"), o = dlg.querySelector("#ac-off"); if (g) g.onclick = byCode; if (o) o.onclick = () => save(true); dlg.querySelector(ask ? "#ac-o" : "#ac-k").focus();
  }
  // Step two: the six numbers. Sends itself once all six are in.
  let clock;
  function codeSheet(email, then, back, change) {
    sheet(`<h2 id="ac-t">Type the code</h2><p>We sent six numbers to <b data-noi18n>${esc(email)}</b>. They work for 10 minutes.</p><label class="f" for="ac-c">Code</label><input class="six" id="ac-c" type="text" inputmode="numeric" pattern="[0-9]*" maxlength="6" autocomplete="one-time-code"><button class="btn" type="button" id="ac-go">Continue</button><button class="alt" type="button" id="ac-again" disabled>Send it again</button><button class="alt" type="button" id="ac-back">Use another email</button>`);
    const i = dlg.querySelector("#ac-c"), b = dlg.querySelector("#ac-go"), again = dlg.querySelector("#ac-again"); let left = 40, run = false;
    clearInterval(clock); const tick = () => { if (!again.isConnected) return clearInterval(clock); again.disabled = left > 0; again.innerHTML = left > 0 ? `<span>Send it again in</span> <span data-noi18n>${left}</span>` : "Send it again"; if (left-- <= 0) clearInterval(clock); }; tick(); clock = setInterval(tick, 1000);
    const go = async () => { if (run) return; if (i.value.length !== 6) return err("Type the six numbers from the email."); run = true; busy(b, true); err(""); const r = await post("/api/account/enter", { email, code: i.value, ...(change ? { change: true } : {}) }); run = false; if (r.error) { err(r.error); busy(b, false); i.select(); return; } clearInterval(clock); then(r); };
    i.addEventListener("input", () => { i.value = i.value.replace(/\D/g, "").slice(0, 6); if (i.value.length === 6) go(); }); onEnter("#ac-c", go); b.onclick = go; i.focus();
    again.onclick = async () => { again.disabled = true; const r = await post("/api/account/code", { email }); err(r.error || ""); left = r.wait || 40; clearInterval(clock); tick(); clock = setInterval(tick, 1000); };
    dlg.querySelector("#ac-back").onclick = back;
  }
  // Step three, for someone new: who they are.
  function aboutSheet(kind, email, proof, why) {
    const brand = kind === "brand";
    sheet(`<h2 id="ac-t">${brand ? "Your brand" : "About you"}</h2><p>${esc(proof ? "One last step." : why || intro(kind))}</p>
${brand ? brandFields() : '<label class="f" for="ac-n">What should we call you? (optional)</label><input id="ac-n" type="text" maxlength="40" autocomplete="nickname">'}
${proof ? "" : mailField(email)}${phoneField("", true)}${proof ? passField("ac-k", "Password (optional)", false, "To sign in without a code. At least 8 letters or numbers.") : ""}<p class="hint">Only to reach you about your account. We never show or sell your email or phone.</p>${proof ? "" : '<p class="hint">Emailed codes aren\'t switched on yet, so this account works only on this phone.</p>'}
<label class="ck"><input type="checkbox" id="ac-w"><span>Send me news from Zeroing now and then. (optional)</span></label>
<label class="ck"><input type="checkbox" id="ac-a"><span>I'm 18 or older, and I've read <a href="#privacy" id="ac-p">what Boot keeps</a>.</span></label>
<button class="btn" type="button" id="ac-go">Create my account</button>${brand || proof ? "" : '<button class="alt" type="button" id="ac-br">I run a brand</button>'}`);
    dlg.querySelector("#ac-go").onclick = async (e) => {
      const name = val("#ac-n"), site = val("#ac-s"), b = e.target;
      if (brand && (!name || !/^@.|\./.test(site))) return err("Give your brand's name, and your website or Instagram, e.g. yourbrand.in or @yourbrand");
      if ((!proof && !mailOk()) || !phoneOk()) return;
      if (!dlg.querySelector("#ac-a").checked) return err("Tick the box to say you're 18 or older and have read what we keep.");
      const pw = raw("#ac-k"); let h = null; if (pw) { try { h = await helper(); } catch { return err("That didn't work. Try again."); } const w = h.weak(pw, email); if (w) return err(w); }
      busy(b, true); err(""); const r = await post("/api/account/create", { kind, name, site, agree: true, email: proof ? email : val("#ac-e"), phone: val("#ac-t2"), news: dlg.querySelector("#ac-w").checked, ...(proof ? { proof } : {}) });
      if (r.again) return startSheet(kind, r.error, email); if (r.error) { err(r.error); return busy(b, false); }
      signedIn(r); track("account_created", { kind, code: !!proof, password: !!pw });
      if (pw) { const k = await post("/api/account/password", { key: await h.key(email, pw) }); if (k.account) { state = { ...state, account: k.account }; draw(); } }
      close(true);
    };
    const br = dlg.querySelector("#ac-br"); if (br) br.onclick = () => aboutSheet("brand", val("#ac-e"), "");
    dlg.querySelector("#ac-p").onclick = (e) => { e.preventDefault(); close(false); if (!document.querySelector('[data-tab="more"]')) { location.href = "/boot/#privacy"; return; } document.querySelector('[data-tab="more"]').click(); setTimeout(() => document.getElementById("privacy")?.scrollIntoView(), 60); };
  }
  function upgradeSheet() {
    sheet(`<h2 id="ac-t">Add your brand</h2><p>This opens the brand tools on your account.</p>${brandFields(state.account)}<button class="btn" type="button" id="ac-go">Save</button>`);
    dlg.querySelector("#ac-go").onclick = async (e) => { busy(e.target, true); const r = await post("/api/account/update", { kind: "brand", name: dlg.querySelector("#ac-n").value, site: dlg.querySelector("#ac-s").value }); if (r.error) { err(r.error); return busy(e.target, false); } state = { ...state, account: r.account }; draw(); close(true); };
  }
  function detailsSheet() {
    const a = state.account; sheet(`<h2 id="ac-t">My details</h2><p>Never public. A person at Zeroing opens them only to write to you, and each time is written down.</p>${mailField(a.email)}${phoneField(a.phone)}<label class="ck"><input type="checkbox" id="ac-w"${a.news ? " checked" : ""}><span>Send me news from Zeroing now and then. (optional)</span></label><button class="btn" type="button" id="ac-go">Save</button>`);
    dlg.querySelector("#ac-go").onclick = async (e) => { if (!mailOk() || !phoneOk()) return; const want = { email: val("#ac-e"), phone: val("#ac-t2"), news: dlg.querySelector("#ac-w").checked };
      const save = async (proof) => { const r = await post("/api/account/update", { ...want, ...(proof ? { proof } : {}) }); if (r.error && r.need !== "code") return r.error; if (r.error) { const c = await post("/api/account/code", { email: want.email }); if (c.error && !c.wait) return c.error; codeSheet(want.email, async (x) => { const m = await save(x.proof); if (m) err(m); }, detailsSheet, true); return ""; } state = { ...state, account: r.account }; draw(); close(true); return ""; };
      busy(e.target, true); const m = await save(); if (m) { err(m); busy(e.target, false); } };
  }
  // an account made before codes began: one code, and it opens on any phone
  async function proveSheet() { const e = state.account.email, r = await post("/api/account/code", { email: e }); if (r.error && !r.wait) { detailsSheet(); return err(r.error); } codeSheet(e, (x) => { if (x.token) signedIn(x); close(true); }, () => close(false)); }
  function removeSheet() {
    sheet(`<h2 id="ac-t">Delete your account?</h2><p>This removes your account, listings, pictures and the messages you sent with this email, straight away. It can't be undone.</p><p>Reviews and comments stay: they are public and don't carry your account. Take them down from the phone you wrote them on, or write to us. Files saved on this phone stay too.</p><button class="btn" type="button" id="ac-go">Delete my account</button><button class="alt" type="button" id="ac-no">Keep it</button>`);
    dlg.querySelector("#ac-no").onclick = () => close(false);
    dlg.querySelector("#ac-go").onclick = async (e) => { busy(e.target, true); const r = await post("/api/account/delete"); if (r.error) { err(r.error); return busy(e.target, false); } set("boot:session", ""); await refresh(); close(true); };
  }
  // need("account") or need("brand"): opens the right sheet, resolves true once the person can go on
  const need = (what, why) => new Promise((res) => { done = res; track("account_wall", { need: what }); if (what === "brand" && state.account) upgradeSheet(); else startSheet(["brand", "creator", "maker"].includes(what) ? what : "shopper", why); });

  function draw() {
    const box = document.getElementById("acct"), a = state.account;
    if (box) box.innerHTML = a
      ? `<b data-noi18n>${esc(a.name || "Your account")}</b><p class="note">${a.kind === "brand" ? "Brand account" : a.kind === "creator" ? "Creator account" : a.kind === "maker" ? "Maker account" : "Shopper account"}${a.site ? ` · <span data-noi18n>${esc(a.site)}</span>` : ""}</p>${state.codes && !a.proven ? '<p class="fix">You are signed in on this phone only. Check your email once, and your account opens on any phone.</p><div class="btns"><button class="btn" type="button" data-ac="prove">Check my email</button></div>' : ""}<div class="btns two">${a.kind === "brand" ? "" : '<button class="btn line" type="button" data-ac="brand">Add my brand</button>'}${a.staff ? '<a class="btn line" href="desk.html">The team’s desk</a>' : ""}<button class="btn line" type="button" data-ac="details">My details</button>${state.codes && a.proven ? `<button class="btn line" type="button" data-ac="key">${a.pass ? "Change password" : "Set a password"}</button>` : ""}<button class="btn line" type="button" data-ac="out">Sign out</button><button class="btn line" type="button" data-ac="outall">Sign out on every device</button><button class="btn line" type="button" data-ac="del">Delete my account</button></div>`
      : `<p class="fix">4 product checks are free. After that, a free account keeps checks going. Brand tools need a brand account.</p><div class="btns"><button class="btn" type="button" data-ac="new">${state.codes === false ? "Create an account" : "Sign in or join with email"}</button></div>`;
    const left = document.getElementById("freeleft");
    if (left) { left.classList.toggle("hidden", !!a); left.textContent = state.free_left > 1 ? `${state.free_left} free checks, then a free account.` : state.free_left === 1 ? "1 free check left, then a free account." : "Create a free account to keep checking."; }
    const bn = document.getElementById("brandneed"); if (bn) bn.classList.toggle("hidden", a?.kind === "brand");
  }
  document.addEventListener("click", async (e) => {
    const b = e.target.closest("[data-ac]"); if (!b) return; const w = b.dataset.ac; done = null;
    if (w === "prove") { b.disabled = true; proveSheet().finally(() => { b.disabled = false; }); } else if (w === "new") startSheet("shopper"); else if (w === "newbrand") state.account ? upgradeSheet() : startSheet("brand"); else if (w === "in") state.codes === false ? sheet(`<h2 id="ac-t">Sign in</h2><p>Codes by email aren't switched on yet. You can keep using Boot on the phone you're signed in on.</p>`) : startSheet("brand"); else if (w === "brand") upgradeSheet(); else if (w === "del") removeSheet(); else if (w === "details") detailsSheet(); else if (w === "key") keySheet();
    else if (w === "outall") { await post("/api/account/logout", { all: true }); set("boot:session", ""); refresh(); }
    else if (w === "out") { await post("/api/account/logout"); set("boot:session", ""); refresh(); }
  });
  window.BootAccount = { ids, need, post, refresh, get account() { return state.account; } };
  // the Zeroing app sends people here to sign in, and gets them back afterwards
  const goBack = new URLSearchParams(location.search).get("signin") === "app";
  const back = async () => { if (!goBack) return; if (state.account || await need("account", "Lists you share with everyone carry a name, so sign in first. One account works in Boot and in Zeroing.")) location.href = "../app/#/lists"; };
  async function withNote() { const n = fromGoogle(); if (!n) return; let kind = "shopper"; try { kind = sessionStorage.getItem("boot:kind") || kind; sessionStorage.removeItem("boot:kind"); } catch { /* fine */ }
    const r = n.note ? await post("/api/account/google", { note: n.note, nonce: n.nonce }) : { error: "Google sign-in didn't work this time. Use a code by email instead." };
    if (r.error) return startSheet(kind, r.error, r.email); if (r.token) { signedIn(r); track("account_signed_in", { google: true }); if (kind === "brand" && r.account.kind !== "brand") upgradeSheet(); return; } aboutSheet(kind, r.email, r.proof); const f = dlg.querySelector("#ac-n"); if (f && kind !== "brand") f.value = r.name || ""; }
  if (API()) refresh().then(withNote).then(back); else draw();
})();
