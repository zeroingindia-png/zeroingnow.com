// My promise for the year: write it, type it or start from an idea, add a picture and a name, share the card, and mark each month it was kept.
// The words, the picture and the marks stay on this phone. Nothing is sent anywhere until the person shares the card themselves.
window.ZPromise = (Z) => {
  "use strict";
  const { PAGE, T, h, disk, hi, toast, count, draw, share, svg, I, HOME, promised, year, now$, day } = Z, $ = (x) => document.getElementById(x), view = $("view");
  // [English, Hindi, where to begin]. The words in { } are marked when the idea is used, so they are easy to change.
  const IDEAS = [
    ["I will learn who made {my favourite sari}.", "इस साल पता लगाना है कि {मेरी पसंदीदा साड़ी} किसने बनाई।", "#/crafts"],
    ["Before I buy, I will ask one question: {who made this?}", "ख़रीदने से पहले एक सवाल पूछना है: {इसे किसने बनाया?}", "#/makers"],
    ["I will give {Amma} something that took a week to make.", "{अम्मा} को ऐसी चीज़ देनी है जिसे बनने में एक हफ़्ता लगा हो।", "#/time"],
    ["I will buy {one} thing I plan to keep for ten years.", "{एक} ऐसी चीज़ लेनी है जो दस साल साथ रहे।", "#/time"],
    ["I will mend {my old kurta} before I buy a new one.", "नया लेने से पहले {अपना पुराना कुर्ता} ठीक करवाना है।", "#/slow"],
    ["I will wear handloom every {Monday}.", "हर {सोमवार} हथकरघा पहनना है।", "#/find?q=handloom"],
    ["I will meet one maker in {my own city}.", "{अपने शहर} में एक बनाने वाले से मिलना है।", "#/makers"],
    ["I will write a letter to {an old friend}, on paper.", "{एक पुराने दोस्त} को काग़ज़ पर चिट्ठी लिखनी है।", "#/find?q=notebook"],
    ["I will drink my {morning chai} from a cup made by hand.", "{सुबह की चाय} हाथ से बने प्याले में पीनी है।", "#/find?q=cup"],
    ["I will learn one craft: {block printing}.", "एक हुनर सीखना है: {ठप्पे की छपाई}।", "#/crafts"],
    ["This Diwali, every gift will have {a maker's name}.", "इस दिवाली हर तोहफ़े के साथ {बनाने वाले का नाम} होगा।", "#/choose"],
    ["I will read the back of the pack, even when {I'm in a hurry}.", "पैक का पिछला हिस्सा पढ़ना है, तब भी जब {जल्दी हो}।", "../boot/"],
    ["I will ask {Nani} how they made things when she was young.", "{नानी} से पूछना है कि उनके बचपन में चीज़ें कैसे बनती थीं।", "#/crafts"],
    ["I will buy less, and love {all of it}.", "कम ख़रीदना है, और {सब कुछ} दिल से।", "#/slow"],
    ["I will grow {tulsi} on my window.", "अपनी खिड़की पर {तुलसी} उगानी है।", "#/find?q=planter"],
    ["I will wait {three days} before I buy anything.", "कुछ भी लेने से पहले {तीन दिन} रुकना है।", "#/saved"],
    ["I will cook {my grandmother's dal} and write down how.", "{दादी की दाल} बनानी है और विधि लिखकर रखनी है।", "#/find?q=spice"],
    ["I will send one kind message to {a small maker}.", "{किसी छोटे बनाने वाले} को एक अच्छा संदेश भेजना है।", "#/makers"],
    ["I will finish {the thing I started in 2023}.", "{वह काम जो 2023 में शुरू किया था} पूरा करना है।", "#/slow"],
    ["I will take my own bag to {every shop}.", "{हर दुकान} अपना थैला लेकर जाना है।", "#/find?q=bag"],
    ["Our wedding will have things made in {our own state}.", "हमारी शादी में {अपने राज्य} की बनी चीज़ें होंगी।", "#/lists"],
  ];
  const PAPERS = ["White", "Haldi", "Rose", "Leaf", "Sky"], INKS = ["Red", "Blue", "Black"], INKC = ["#a8323a", "#2b4170", "#24211d"], say = (i) => IDEAS[i][hi() ? 1 : 0], plain = (x) => x.replace(/[{}]/g, "");
  let st = null, pad = null, how = "write", from = null, editing = false, im = null, photo = null, keepPic = true;
  const KEY = "zeroing:promise", PIC = "zeroing:promisepic", opts = () => ({ post: false, paper: 0, name: "", place: "", lay: "behind", px: .5, py: .35, z: 1, ...(promised()?.o || {}) }), put = (more) => { const p = promised(); return !!p && disk.set(KEY, { ...p, ...more }); };
  const setO = (more) => put({ o: { ...opts(), ...more } });
  const ready = () => (window.ZWrite ? Promise.resolve(true) : new Promise((ok) => { const s = document.createElement("script"); s.src = "write.js" + (() => { try { return new URL(document.querySelector('script[src*="app.js"]').src).search; } catch { return ""; } })(); s.onload = () => ok(true); s.onerror = () => { toast(T("Your internet may have dropped. Try again.")); ok(false); }; document.head.append(s); }));
  const three = () => { const n = disk.get("zeroing:ideas", 0) || 0; return [0, 1, 2].map((k) => (n * 3 + k) % IDEAS.length); };
  const ideas = () => three().map((i) => `<li><button type="button" data-idea="${i}">${h(plain(say(i)))}</button></li>`).join("");
  const dots = (name, list, colors, on) => `<div class="inks" role="group" aria-label="${T(name)}">${list.map((n, i) => `<button type="button" data-${name === "Ink" ? "pink" : "paper"}="${i}" aria-pressed="${i === on}" aria-label="${T(n)}" style="--c:${colors[i]}"></button>`).join("")}</div>`;

  function writePage() {
    const p = promised(), y = year(), tab = (k, t) => `<button type="button" class="chip" data-how="${k}" aria-pressed="${how === k}">${T(t)}</button>`;
    return { title: T("My promise for {y}", { y }), html: `<section class="prm"><div class="say"><h1 tabindex="-1">${p ? T("Change your promise") : dayMonth() === "01-01" ? T("Today, everyone writes a promise.") : T("Write a promise for {y}.", { y })}</h1><p class="sub">${T("It stays on this phone.")}</p></div>
<div class="hows" role="group" aria-label="${T("How to write it")}">${tab("write", "Write")}${tab("type", "Type")}${tab("idea", "Ideas")}</div>
<div class="wtag"><i class="hole"></i><p class="sub sm">${T("My promise for {y}", { y })}</p><canvas id="ink" role="img" aria-label="${T("The tag to write on. You can also type below.")}"></canvas></div>
<div id="typed" ${how === "write" ? "hidden" : ""}><label class="sr" for="wt">${T("Your promise")}</label><textarea class="pickr" id="wt" rows="2" maxlength="140" placeholder="${T("This year I will…")}">${h(st?.text || "")}</textarea></div>
<div id="ideas" ${how === "idea" ? "" : "hidden"}><ul class="idl">${ideas()}</ul><button type="button" class="lnk" data-p="more">${T("More")}</button></div>
<div class="row between">${dots("Ink", INKS, INKC, st?.ink || 0)}<button type="button" class="lnk" data-p="undo" ${how === "write" ? "" : "hidden"}>${T("Undo")}</button></div>
<div class="pbar"><button type="button" class="btn main" data-p="keep">${T("Next")}</button></div></section>` };
  }
  const dayMonth = () => now$().slice(5);
  function months(p) {
    const now = now$().slice(0, 7), on = p.m || {}, n = Object.keys(on).filter((k) => k.startsWith(p.y + "-")).length, cur = now.startsWith(p.y + "-");
    return `<section class="mon"><h2>${T("Did you keep it?")}</h2><p class="sub">${cur ? T("{n} of 12 months", { n }) : T("Mark each month, from 1 January.")}</p><ol>${[...Array(12)].map((_, i) => { const k = `${p.y}-${String(i + 1).padStart(2, "0")}`, nm = new Date(Date.UTC(p.y, i, 5)).toLocaleDateString(hi() ? "hi-IN" : "en-IN", { month: "short", timeZone: "UTC" }), can = k <= now; return `<li><button type="button" data-mon="${k}" aria-pressed="${!!on[k]}" ${can ? "" : "disabled"}>${nm}</button></li>`; }).join("")}</ol></section>`;
  }
  function cardPage(p) {
    const o = opts(), idea = Number.isInteger(p.idea) && IDEAS[p.idea], pic = !!photo, r = (k, t, a, b) => `<label class="rng"><span>${T(t)}</span><input type="range" min="${a}" max="${b}" step=".01" value="${o[k]}" data-r="${k}"></label>`, sw = (k, v, t) => `<button type="button" class="chip" data-o="${k}" data-v="${v}" aria-pressed="${String(o[k]) === String(v)}">${T(t)}</button>`;
    return { title: T("My promise for {y}", { y: p.y }), html: `<section class="prm made"><div class="say"><h1 tabindex="-1">${T("Make it yours")}</h1></div>
<div class="crd"><canvas id="card" role="img" aria-label="${h(T("Your card. {t}", { t: p.text || T("Your promise, in your own hand.") }))}" class="${pic ? "mv" : ""}"></canvas></div>
<div class="ctl"><input type="file" id="pf" accept="image/*" class="sr" tabindex="-1" aria-hidden="true"><div class="row"><button type="button" class="btn" data-p="pic">${T(pic ? "Change the picture" : "Add your picture")}</button>${pic ? `<button type="button" class="lnk" data-p="nopic">${T("Take it off")}</button>` : ""}</div><p class="sub sm">${T("Your picture stays on this phone until you share it.")}</p>
${pic ? `<div class="hows" role="group" aria-label="${T("Where the picture goes")}">${sw("lay", "behind", "Fill the card")}${sw("lay", "on", "On the tag")}</div><details><summary>${T("Move the picture")}</summary><div class="stack">${r("z", "Closer", 1, 3)}${r("px", "Left and right", 0, 1)}${r("py", "Up and down", 0, 1)}</div></details>` : ""}
<div class="two"><label><span>${T("Your name")}</span><input class="pickr" data-f="name" maxlength="28" autocomplete="given-name" value="${h(o.name)}"></label><label><span>${T("Your town")}</span><input class="pickr" data-f="place" maxlength="24" autocomplete="off" value="${h(o.place)}"></label></div>
<div class="row between">${dots("Paper", PAPERS, ["#fffdf9", "#f3e3c3", "#f6d9d0", "#d9e4d0", "#d6e0ef"], o.paper)}<div class="hows" role="group" aria-label="${T("Shape")}">${sw("post", false, "Story")}${sw("post", true, "Post")}</div></div></div>
<div class="pbar"><button type="button" class="btn main" data-p="share">${svg(I.share)}${T("Share")}</button></div>
<div class="acts"><div class="row"><button type="button" class="btn" data-p="edit">${T("Change the words")}</button><button type="button" class="btn" data-p="ask">${T("Ask a friend")}</button></div></div>
${idea ? `<a class="btn" href="${idea[2]}">${T("Begin here")}</a>` : ""}
${months(p)}<p class="sub sm">${h(T("Written on {d}.", { d: day(p.d) }))} <button type="button" class="lnk" data-p="gone">${T("Remove it from this phone")}</button></p></section>` };
  }
  PAGE.promise = () => { const p = promised(); if (!p) editing = false; if (p && !editing) { if (photo === null) photo = disk.get(PIC, "") || ""; return cardPage(p); } if (!st) st = { s: [], text: "", ink: 0 }; return writePage(); };

  const paint = () => { const cv = $("card"), p = promised(); if (!cv || !p || !window.ZWrite) return; const o = opts(); ZWrite.card(cv, { s: p.s || [], text: p.text || "", ink: p.ink || 0 }, { ...o, im, label: T("My promise for {y}", { y: p.y }), foot: T("What will you promise?") }); };
  const loadPic = () => new Promise((ok) => { if (!photo) { im = null; return ok(); } if (im?.src === photo) return ok(); const x = new Image(); x.onload = () => { im = x; ok(); }; x.onerror = () => { im = null; photo = ""; disk.set(PIC, ""); ok(); }; x.src = photo; });
  PAGE.promise.after = async () => {
    if (!(await ready())) return;
    if ($("ink")) { await ZWrite.fonts(); if (!$("ink")) return; pad = ZWrite.pad($("ink"), st, () => { const t = $("wt"); if (t) t.value = ""; from = null; }); return; }
    if ($("card")) { await Promise.all([ZWrite.fonts(), loadPic()]); paint(); drag($("card")); }
  };
  function drag(cv) {
    if (!cv) return; let a = null; const at = (e) => [e.clientX, e.clientY];
    cv.addEventListener("pointerdown", (e) => { if (!im || e.button > 0) return; a = at(e); try { cv.setPointerCapture(e.pointerId); } catch { /* fine */ } });
    cv.addEventListener("pointermove", (e) => { if (!a || !im) return; const [x, y] = at(e), b = cv.getBoundingClientRect(), o = opts(), lim = (v) => Math.max(0, Math.min(1, v)); setO({ px: lim(o.px - (x - a[0]) / b.width / (o.z * .8)), py: lim(o.py - (y - a[1]) / b.height / (o.z * .8)) }); a = [x, y]; paint(); });
    const end = () => { if (a) { a = null; const o = opts(); for (const x of view.querySelectorAll("[data-r]")) x.value = o[x.dataset.r]; } }; cv.addEventListener("pointerup", end); cv.addEventListener("pointercancel", end);
  }
  const mode = (k) => { how = k; for (const b of view.querySelectorAll("[data-how]")) b.setAttribute("aria-pressed", b.dataset.how === k); $("typed").hidden = k === "write"; $("ideas").hidden = k !== "idea"; view.querySelector("[data-p=undo]").hidden = k !== "write"; if (k === "type") $("wt").focus({ preventScroll: true }); };
  async function take(file) {
    if (!file) return; if (!(await ready())) return; let d; try { d = await ZWrite.small(file); } catch { return toast(T("We couldn't open that picture. Try another one.")); }
    photo = d; im = null; keepPic = disk.set(PIC, d); setO({ px: .5, py: .35, z: 1 }); count("promise_pic", {}); draw({ keep: true }); if (!keepPic) toast(T("This phone is short of space, so share the card before you close the app."));
  }
  async function send() {
    const p = promised(); if (!p || !(await ready())) return; paint(); const o = opts(), b = await new Promise((r) => $("card").toBlob(r, "image/jpeg", .93)), f = new File([b], `my-promise-${p.y}.jpg`, { type: "image/jpeg" }); count("promise_share", { pic: !!im, post: o.post });
    if (navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f] }); return; } catch (e) { if (e?.name === "AbortError") return; } }
    const l = document.createElement("a"); l.href = URL.createObjectURL(b); l.download = f.name; l.click(); setTimeout(() => URL.revokeObjectURL(l.href), 9e3); toast(T("Saved as a picture."));
  }
  view.addEventListener("click", (e) => {
    const b = e.target.closest?.("[data-p],[data-how],[data-idea],[data-pink],[data-paper],[data-o],[data-mon]"); if (!b) return; const d = b.dataset, press = (s) => { for (const x of view.querySelectorAll(s)) x.setAttribute("aria-pressed", x === b); };
    if (d.how) return mode(d.how);
    if (d.idea) { from = +d.idea; const t = say(from), i = t.indexOf("{"), j = t.indexOf("}") - 1, w = $("wt"); st.s.length = 0; w.value = st.text = plain(t); pad?.show(); w.focus({ preventScroll: true }); w.setSelectionRange(i, j); $("typed").scrollIntoView({ block: "center" }); return; }
    if (d.pink) { st.ink = +d.pink; press("[data-pink]"); return pad?.show(); }
    if (d.paper) { setO({ paper: +d.paper }); press("[data-paper]"); return paint(); }
    if (d.o) { setO({ [d.o]: d.o === "post" ? d.v === "true" : d.v }); press(`[data-o="${d.o}"]`); return paint(); }
    if (d.mon) { const p = promised(), m = { ...(p.m || {}) }; if (m[d.mon]) delete m[d.mon]; else m[d.mon] = 1; if (!put({ m })) return; count("promise_month", {}); b.closest(".mon").outerHTML = months(promised()); view.querySelector(`[data-mon="${d.mon}"]`)?.focus({ preventScroll: true }); return; }
    if (d.p === "more") { disk.set("zeroing:ideas", ((disk.get("zeroing:ideas", 0) || 0) + 1) % 7); view.querySelector(".idl").innerHTML = ideas(); return; }
    if (d.p === "undo") { st.s.pop(); return pad?.show(); }
    if (d.p === "keep") {
      if (!st.s.length && !st.text.trim()) return toast(T("Write something first.")); const p = promised(), same = p && p.y === year();
      if (!disk.set(KEY, { y: year(), d: now$(), s: st.s, text: st.text.trim(), ink: st.ink, idea: st.text ? from : null, o: opts(), m: same ? p.m || {} : {} })) return toast(T("This browser doesn't let us save. Try outside private mode."));
      count("promise", { how: st.s.length ? "hand" : from !== null ? "idea" : "typed" }); editing = false; return draw();
    }
    if (d.p === "edit") { const p = promised(); st = { s: (p.s || []).map((x) => [...x]), text: p.text || "", ink: p.ink || 0 }; from = Number.isInteger(p.idea) ? p.idea : null; how = st.text ? "type" : "write"; editing = true; return draw(); }
    if (d.p === "gone") { if (b.dataset.sure) { disk.set(KEY, null); disk.set(PIC, ""); st = null; from = null; photo = null; im = null; how = "write"; return draw(); } b.dataset.sure = 1; b.textContent = T("Tap again to remove it"); return; }
    if (d.p === "pic") return $("pf").click();
    if (d.p === "nopic") { photo = ""; im = null; disk.set(PIC, ""); return draw({ keep: true }); }
    if (d.p === "ask") { count("promise_ask", {}); return share(T("A promise for {y}", { y: year() }), T("I wrote a promise for {y}. Write yours?", { y: year() }), `${HOME}app/#/promise`); }
    if (d.p === "share") return send();
  });
  view.addEventListener("change", (e) => { if (e.target.id === "pf") { const f = e.target.files[0]; e.target.value = ""; take(f); } });
  view.addEventListener("input", (e) => {
    const t = e.target; if (t.id === "wt") { st.text = t.value; if (st.text) st.s.length = 0; return pad?.show(); }
    if (t.dataset.r) { setO({ [t.dataset.r]: +t.value }); return paint(); } if (t.dataset.f) { setO({ [t.dataset.f]: t.value.trim() }); return paint(); }
  });
};
