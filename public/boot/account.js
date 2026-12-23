// Boot account: two checks free, then sign in with the phone's own screen lock (a passkey) or a recovery code.
// Email and phone are asked for so Boot can reach the person about their account. There is no password.
(() => {
  const API = () => window.BOOT_ENGINE || "";
  const get = (k) => { try { return localStorage.getItem(k) || ""; } catch { return ""; } }, set = (k, v) => { try { v ? localStorage.setItem(k, v) : localStorage.removeItem(k); } catch { /* storage off */ } };
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const b64u = (b) => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  const bytes = (s) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
  const track = (e, p) => { try { window.posthog && window.posthog.capture(e, p); } catch { /* fine */ } };
  let device = get("boot:device");
  if (device.length < 16) { device = b64u(crypto.getRandomValues(new Uint8Array(18))); set("boot:device", device); }
  let state = { account: null, free_left: 4 };
  const ids = () => ({ device, ...(get("boot:session") ? { token: get("boot:session") } : {}) });
  const post = async (path, body = {}) => { try { return await (await fetch(API() + path, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ...ids(), ...body }) })).json(); } catch { return { error: "Couldn't reach Boot. Check your connection and try again." }; } };
  const canPasskey = () => !!(window.PublicKeyCredential && navigator.credentials && window.isSecureContext);

  async function refresh() { const r = await post("/api/account/me"); if (!r.error && "account" in r) { if (!r.account && get("boot:session")) set("boot:session", ""); state = r; } draw(); return state; }

  async function makePasskey(name) {
    const c = await post("/api/account/challenge"); if (c.error) throw new Error(c.error);
    const cred = await navigator.credentials.create({ publicKey: { challenge: bytes(c.challenge), rp: { id: c.rp, name: "Boot by Zeroing" }, user: { id: crypto.getRandomValues(new Uint8Array(16)), name: name || "Boot", displayName: name || "Boot" },
      pubKeyCredParams: [{ type: "public-key", alg: -7 }, { type: "public-key", alg: -257 }], authenticatorSelection: { residentKey: "required", userVerification: "preferred" }, attestation: "none", timeout: 90000 } });
    const r = cred.response; return { id: cred.id, alg: r.getPublicKeyAlgorithm(), publicKey: b64u(r.getPublicKey()), clientDataJSON: b64u(r.clientDataJSON), authenticatorData: b64u(r.getAuthenticatorData()) };
  }
  async function usePasskey() {
    const c = await post("/api/account/challenge"); if (c.error) throw new Error(c.error);
    const cred = await navigator.credentials.get({ publicKey: { challenge: bytes(c.challenge), rpId: c.rp, userVerification: "preferred", timeout: 90000 } });
    const r = cred.response; return { id: cred.id, clientDataJSON: b64u(r.clientDataJSON), authenticatorData: b64u(r.authenticatorData), signature: b64u(r.signature) };
  }

  const css = `dialog.ac{border:0;padding:0;width:100%;max-width:460px;max-height:92vh;margin:auto auto 0;border-radius:22px 22px 0 0;background:var(--bg);color:var(--ink)}dialog.ac::backdrop{background:rgba(20,18,15,.45)}
.ac .in{padding:22px 20px calc(24px + env(safe-area-inset-bottom))}.ac h2{margin:0 44px 6px 0;font-size:1.4rem}.ac p{color:var(--sub);line-height:1.5;margin:0 0 12px}.ac .x{float:right;width:44px;height:44px;margin:-8px -8px 0 0;border:0;border-radius:50%;background:var(--fill);color:var(--ink);font-size:1.3rem;cursor:pointer}
.ac label.f{display:block;border:0;padding:0;font-size:.85rem;color:var(--sub);margin:12px 0 4px}.ac input[type=text],.ac input[type=url],.ac input[type=email],.ac input[type=tel]{width:100%;font:inherit;color:inherit;background:var(--card);border:1px solid var(--line);border-radius:12px;padding:12px 14px;min-height:48px}
.ac .ck{align-items:center;min-height:44px;display:grid;grid-template-columns:24px 1fr;gap:10px;margin:8px 0;font-size:.93rem;line-height:1.45;cursor:pointer}.ac .ck input{width:22px;height:22px;margin:0;accent-color:var(--ink)}
.ac .hint{font-size:.88rem;margin:10px 0 0}.ac .btn{width:100%;margin-top:8px}.ac .alt{display:block;font-family:inherit;font-size:1rem;width:100%;background:none;border:0;padding:14px 0 4px;color:var(--ink);font-weight:600;text-decoration:underline;text-decoration-color:var(--line);text-underline-offset:4px;cursor:pointer}
.ac .er{color:var(--red);min-height:1.4em;margin:10px 0 0;font-size:.93rem}.ac .code{display:block;font:600 1.15rem/1.4 ui-monospace,Menlo,Consolas,monospace;letter-spacing:.04em;background:var(--card);border:1px solid var(--line);border-radius:12px;padding:16px;text-align:center;user-select:all;overflow-wrap:anywhere;margin:0 0 12px}
@media (min-width:700px){dialog.ac{margin:auto;border-radius:22px}}`;
  let dlg, done;
  function sheet(html) {
    if (!dlg) { const s = document.createElement("style"); s.textContent = css; document.head.appendChild(s); dlg = document.createElement("dialog"); dlg.className = "ac"; dlg.setAttribute("aria-labelledby", "ac-t"); document.body.appendChild(dlg);
      dlg.addEventListener("click", (e) => { if (e.target === dlg || e.target.closest(".x")) close(false); }); dlg.addEventListener("cancel", (e) => { e.preventDefault(); close(false); }); }
    dlg.innerHTML = `<div class="in"><button class="x" type="button" aria-label="Close">×</button>${html}<p class="er" role="alert"></p></div>`;
    if (!dlg.open) dlg.showModal();
  }
  const err = (m) => { const e = dlg.querySelector(".er"); if (e) e.textContent = m; };
  function close(ok) { if (dlg?.open) dlg.close(); const d = done; done = null; d && d(ok); }
  const oops = (e) => (e?.name === "NotAllowedError" ? "Cancelled. Try again, or use a recovery code." : e?.name === "InvalidStateError" ? "This phone already has a Boot passkey. Sign in instead." : e?.message || "That didn't work. Try again.");
  const signedIn = (r) => { set("boot:session", r.token); state = { account: r.account }; draw(); };
  const busy = (b, on) => { b.disabled = on; };

  const brandFields = (a) => `<label class="f" for="ac-n">Brand name</label><input id="ac-n" type="text" maxlength="60" autocomplete="organization" value="${esc(a?.name || "")}"><label class="f" for="ac-s">Brand website</label><input id="ac-s" type="url" inputmode="url" maxlength="200" placeholder="yourbrand.in" autocomplete="url" value="${esc(a?.site || "")}">`;
  const contactFields = (a) => `<label class="f" for="ac-e">Email</label><input id="ac-e" type="email" inputmode="email" maxlength="200" autocomplete="email" placeholder="name@example.com" value="${esc(a?.email || "")}"><label class="f" for="ac-t2">Phone</label><input id="ac-t2" type="tel" inputmode="tel" maxlength="20" autocomplete="tel" placeholder="98765 43210" value="${esc(a?.phone || "")}">`;
  const val = (id) => dlg.querySelector(id)?.value.trim() || "";
  const contactOk = () => { if (!/^\S+@\S+\.\S{2,}$/.test(val("#ac-e"))) { err("Check your email address, e.g. name@example.com"); return false; } if (val("#ac-t2").replace(/\D/g, "").length < 8) { err("Check your phone number. Indian numbers have 10 digits; for others, start with + and the country code."); return false; } return true; };
  function createSheet(kind, why) {
    const brand = kind === "brand";
    sheet(`<h2 id="ac-t">${brand ? "Create a brand account" : "Create a free account"}</h2><p>${esc(why || (brand ? "Brand tools need a brand account. It's free." : kind === "creator" || kind === "maker" ? "It's free. Brands see your public page, never these details." : "It's free, and checks stay free."))}</p>
${brand ? brandFields() : '<label class="f" for="ac-n">What should we call you? (optional)</label><input id="ac-n" type="text" maxlength="40" autocomplete="nickname">'}
${contactFields()}<p class="hint">Only to reach you about your account. We never show or sell them. You sign in with your phone's screen lock, so there is no password.</p>
<label class="ck"><input type="checkbox" id="ac-w"><span>Send me news from Zeroing now and then. (optional)</span></label>
<label class="ck"><input type="checkbox" id="ac-a"><span>I'm 18 or older, and I've read <a href="#privacy" id="ac-p">what Boot keeps</a>.</span></label>
<button class="btn" type="button" id="ac-go">${canPasskey() ? "Create with screen lock" : "Create my account"}</button>
${canPasskey() ? '<button class="alt" type="button" id="ac-nc">Use a recovery code instead</button>' : ""}<button class="alt" type="button" id="ac-in">I already have an account</button>${brand ? "" : '<button class="alt" type="button" id="ac-br">I run a brand</button>'}`);
    const go = async (withKey, b) => {
      const name = dlg.querySelector("#ac-n").value.trim(), site = dlg.querySelector("#ac-s")?.value.trim() || "", agree = dlg.querySelector("#ac-a").checked;
      if (!agree) return err("Tick the box to say you're 18 or older and have read what we keep.");
      if (brand && (!name || !/\./.test(site))) return err("Give your brand's name and website, e.g. yourbrand.in");
      if (!contactOk()) return;
      busy(b, true); err("");
      try { const r = await post("/api/account/create", { kind, name, site, agree, email: val("#ac-e"), phone: val("#ac-t2"), news: dlg.querySelector("#ac-w").checked, ...(withKey ? { cred: await makePasskey(name) } : {}) }); if (r.error) throw new Error(r.error);
        signedIn(r); track("account_created", { kind, passkey: !!withKey }); codeSheet(r.code); } catch (e) { err(oops(e)); busy(b, false); }
    };
    dlg.querySelector("#ac-go").onclick = (e) => go(canPasskey(), e.target);
    const nc = dlg.querySelector("#ac-nc"); if (nc) nc.onclick = (e) => go(false, e.target);
    dlg.querySelector("#ac-in").onclick = () => loginSheet(kind);
    const br = dlg.querySelector("#ac-br"); if (br) br.onclick = () => createSheet("brand");
    dlg.querySelector("#ac-p").onclick = (e) => { e.preventDefault(); close(false); if (!document.querySelector('[data-tab="more"]')) { location.href = "./#privacy"; return; } document.querySelector('[data-tab="more"]').click(); setTimeout(() => document.getElementById("privacy")?.scrollIntoView(), 60); };
  }
  function codeSheet(code) {
    sheet(`<h2 id="ac-t">Keep this recovery code</h2><p>It's the only way back in if you lose this phone. We can't show it again or send it to you.</p><code class="code" data-noi18n>${esc(code)}</code>
<button class="btn line" type="button" id="ac-dl">Save as a file</button><button class="btn" type="button" id="ac-ok">I've saved it</button>`);
    dlg.querySelector("#ac-dl").onclick = () => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([`Boot by Zeroing recovery code\n\n${code}\n\nUse it at zeroingnow.com/boot: More, Sign in, Use a recovery code.\nAnyone with this code can open your account.\n`], { type: "text/plain" })); a.download = "boot-recovery-code.txt"; a.click(); };
    dlg.querySelector("#ac-ok").onclick = () => close(true);
  }
  function loginSheet(kind) {
    sheet(`<h2 id="ac-t">Sign in</h2>${canPasskey() ? '<p>Use the screen lock on this phone.</p><button class="btn" type="button" id="ac-go">Sign in with screen lock</button>' : ""}
<label class="f" for="ac-c">Recovery code</label><input id="ac-c" type="text" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="XXXXX-XXXXX-XXXXX-XXXXX"><button class="btn line" type="button" id="ac-cd">Sign in with the code</button><button class="alt" type="button" id="ac-new">Create an account</button>`);
    const go = async (b, body) => { busy(b, true); err(""); try { const r = await post("/api/account/login", await body()); if (r.error) throw new Error(r.error); signedIn(r); track("account_signed_in", {}); if (kind === "brand" && r.account.kind !== "brand") return upgradeSheet(); close(true); } catch (e) { err(oops(e)); busy(b, false); } };
    const p = dlg.querySelector("#ac-go"); if (p) p.onclick = (e) => go(e.target, async () => ({ cred: await usePasskey() }));
    dlg.querySelector("#ac-cd").onclick = (e) => go(e.target, async () => ({ code: dlg.querySelector("#ac-c").value }));
    dlg.querySelector("#ac-new").onclick = () => createSheet(kind);
  }
  function upgradeSheet() {
    sheet(`<h2 id="ac-t">Add your brand</h2><p>This opens the brand tools on your account.</p>${brandFields(state.account)}<button class="btn" type="button" id="ac-go">Save</button>`);
    dlg.querySelector("#ac-go").onclick = async (e) => { busy(e.target, true); const r = await post("/api/account/update", { kind: "brand", name: dlg.querySelector("#ac-n").value, site: dlg.querySelector("#ac-s").value }); if (r.error) { err(r.error); return busy(e.target, false); } state = { account: r.account }; draw(); close(true); };
  }
  function detailsSheet() {
    const a = state.account; sheet(`<h2 id="ac-t">My details</h2><p>Only you can see these.</p>${contactFields(a)}<label class="ck"><input type="checkbox" id="ac-w"${a.news ? " checked" : ""}><span>Send me news from Zeroing now and then. (optional)</span></label><button class="btn" type="button" id="ac-go">Save</button>`);
    dlg.querySelector("#ac-go").onclick = async (e) => { if (!contactOk()) return; busy(e.target, true); const r = await post("/api/account/update", { email: val("#ac-e"), phone: val("#ac-t2"), news: dlg.querySelector("#ac-w").checked }); if (r.error) { err(r.error); return busy(e.target, false); } state = { account: r.account }; draw(); close(true); };
  }
  function removeSheet() {
    sheet(`<h2 id="ac-t">Delete your account?</h2><p>This removes your account and sign-in from Boot straight away. It can't be undone. Files saved on this phone stay.</p><button class="btn" type="button" id="ac-go">Delete my account</button><button class="alt" type="button" id="ac-no">Keep it</button>`);
    dlg.querySelector("#ac-no").onclick = () => close(false);
    dlg.querySelector("#ac-go").onclick = async (e) => { busy(e.target, true); const r = await post("/api/account/delete"); if (r.error) { err(r.error); return busy(e.target, false); } set("boot:session", ""); await refresh(); close(true); };
  }
  // need("account") or need("brand"): opens the right sheet, resolves true once the person can go on
  const need = (what, why) => new Promise((res) => { done = res; track("account_wall", { need: what }); if (what === "brand" && state.account) upgradeSheet(); else createSheet(["brand", "creator", "maker"].includes(what) ? what : "shopper", why); });

  function draw() {
    const box = document.getElementById("acct"), a = state.account;
    if (box) box.innerHTML = a
      ? `<b data-noi18n>${esc(a.name || "Your account")}</b><p class="note">${a.kind === "brand" ? "Brand account" : a.kind === "creator" ? "Creator account" : a.kind === "maker" ? "Maker account" : "Shopper account"}${a.site ? ` · <span data-noi18n>${esc(a.site)}</span>` : ""}</p><div class="btns two">${a.kind === "brand" ? "" : '<button class="btn line" type="button" data-ac="brand">Add my brand</button>'}<button class="btn line" type="button" data-ac="details">My details</button><button class="btn line" type="button" data-ac="out">Sign out</button><button class="btn line" type="button" data-ac="outall">Sign out on every device</button><button class="btn line" type="button" data-ac="del">Delete my account</button></div>`
      : `<p class="fix">4 product checks are free. After that, a free account keeps checks going. Brand tools need a brand account.</p><div class="btns two"><button class="btn" type="button" data-ac="new">Create an account</button><button class="btn line" type="button" data-ac="in">Sign in</button></div>`;
    const left = document.getElementById("freeleft");
    if (left) { left.classList.toggle("hidden", !!a); left.textContent = state.free_left > 1 ? `${state.free_left} free checks, then a free account.` : state.free_left === 1 ? "1 free check left, then a free account." : "Create a free account to keep checking."; }
    const bn = document.getElementById("brandneed"); if (bn) bn.classList.toggle("hidden", a?.kind === "brand");
  }
  document.addEventListener("click", async (e) => {
    const b = e.target.closest("[data-ac]"); if (!b) return; const w = b.dataset.ac; done = null;
    if (w === "new") createSheet("shopper"); else if (w === "newbrand") state.account ? upgradeSheet() : createSheet("brand"); else if (w === "in") loginSheet("shopper"); else if (w === "brand") upgradeSheet(); else if (w === "del") removeSheet(); else if (w === "details") detailsSheet();
    else if (w === "outall") { await post("/api/account/logout", { all: true }); set("boot:session", ""); refresh(); }
    else if (w === "out") { await post("/api/account/logout"); set("boot:session", ""); refresh(); }
  });
  window.BootAccount = { ids, need, post, refresh, get account() { return state.account; } };
  if (API()) refresh(); else draw();
})();
