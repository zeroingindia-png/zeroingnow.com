// Close to home, and close to the people who make things: what your own district is known for, who makes near you, the makers you follow,
// and an honest note on every maker about what we have read and what we haven't. The district and the follows stay on this phone.
window.ZNear = (Z) => {
  "use strict";
  const { PAGE, h, L, hi, disk, state, makerRow, only, card, rail, oneEach, stir, svg, toast, count, share, BOOT, HOME, T, go, draw, day } = Z;
  Object.assign((window.ZHI ||= {}), {
    "What is made near you?": "आपके आसपास क्या बनता है?", "Tell us your district once. It stays on this phone.": "अपना ज़िला एक बार बताइए। यह इसी फ़ोन में रहेगा।", "Your district": "आपका ज़िला", "Show me": "दिखाइए", "Near you": "आपके आसपास", "Made near {d}": "{d} के आसपास बना",
    "{d} is known for": "{d} इनके लिए जाना जाता है", "Makers in {d}": "{d} के बनाने वाले", "Makers in {s}": "{s} के बनाने वाले", "Things from {s}": "{s} की चीज़ें", "See {d} on the map": "नक़्शे पर {d} देखिए", "Change district": "ज़िला बदलिए", "See all from here": "यहाँ का सब कुछ देखिए",
    "We don't have a maker from {d} yet.": "{d} का कोई बनाने वाला अभी हमारे पास नहीं है।", "Do you know someone there who makes something well?": "क्या आप वहाँ किसी को जानते हैं जो कुछ अच्छा बनाता है?", "Send them this": "उन्हें यह भेजिए", "Tell a friend from {d}": "{d} के किसी दोस्त को बताइए", "{d} is known for {x}. What is your district known for?": "{d} {x} के लिए जाना जाता है। आपका ज़िला किस चीज़ के लिए जाना जाता है?",
    "You make something in {d}? Zeroing is looking for makers there. It's free to be listed.": "आप {d} में कुछ बनाते हैं? Zeroing वहाँ के बनाने वालों को ढूँढ रहा है। यहाँ आना मुफ़्त है।", "We don't know that place. Try the district's name.": "यह जगह हमें नहीं मिली। ज़िले का नाम लिखकर देखिए।",
    "Follow this maker": "इन्हें फ़ॉलो कीजिए", "Following": "फ़ॉलो कर रहे हैं", "Makers you follow": "जिन्हें आप फ़ॉलो करते हैं", "New from makers you follow": "जिन्हें आप फ़ॉलो करते हैं, उनकी नई चीज़ें", "You'll see their new things on the first page.": "उनकी नई चीज़ें आपको पहले पन्ने पर दिखेंगी।", "Removed from your list.": "आपकी सूची से हटा दिया।", "Their things": "उनकी चीज़ें",
    "You don't follow anyone yet. Open a maker and press Follow.": "अभी आप किसी को फ़ॉलो नहीं करते। किसी बनाने वाले का पन्ना खोलिए और फ़ॉलो दबाइए।", "See the makers": "बनाने वाले देखिए", "This browser doesn't let us save.": "यह ब्राउज़र सहेजने नहीं देता।",
    "What we know, and what we don't": "हमें क्या पता है, और क्या नहीं", "We have read": "हमने पढ़ा है", "We have not": "हमने नहीं किया", "Their own website, prices last read on {d}": "उनकी अपनी वेबसाइट; दाम पिछली बार {d} को पढ़े", "Their own website": "उनकी अपनी वेबसाइट", "What others have written about them": "औरों ने उनके बारे में क्या लिखा", "Who started it, by name": "किसने शुरू किया, नाम के साथ", "Their rules for sending things back": "चीज़ लौटाने के उनके नियम",
    "Been to their workshop": "उनकी कार्यशाला देखी", "Bought and used their things": "उनकी चीज़ें ख़रीदकर इस्तेमाल कीं", "Found a founder's name we can show": "संस्थापक का नाम मिला, जो दिखा सकें", "Found their return rules. Ask before you pay": "लौटाने के नियम मिले। पैसे देने से पहले पूछ लीजिए", "No one pays to be here, or to be shown first.": "यहाँ आने या पहले दिखने के लिए कोई पैसे नहीं देता।", "Zeroing works with this brand, so judge it for yourself.": "Zeroing इस ब्रांड के साथ काम करता है, इसलिए ख़ुद परखिए।", "Is something wrong? Tell us": "कुछ ग़लत है? हमें बताइए",
  });
  const V = (() => { try { return new URL(document.querySelector('script[src*="near.js"]').src).search; } catch { return ""; } })();
  let F = null, D = {}, asked = null; // the districts and who works in which: fetched only when someone has a district or is choosing one
  const lists = () => (asked ||= Promise.all(["find.json", "makers.json"].map((f) => fetch(BOOT + "india/" + f + V).then((r) => (r.ok ? r.json() : Promise.reject(new Error(f)))))).then(([f, m]) => { F = f; for (const s in m.m) for (const x in m.m[s]) if (x) for (const k of m.m[s][x]) D[k[0]] = x; return true; }).catch(() => { asked = null; return false; }));
  const spell = (w) => String(w).toLowerCase().normalize("NFKD").replace(/[^a-z0-9\u0900-\u097f]+/g, ""), slug = (s) => String(s || "").toLowerCase().replace(/[^a-z]+/g, "-");
  const mine = () => { const v = disk.get("zeroing:home", ""); return typeof v === "string" ? v : ""; };
  const place = () => { const [s, d] = mine().split("/"); if (!F || !s) return null; const f = F.find((x) => x[0] === s && x[1] === d); return f ? { s, d, name: hi() ? f[3] || f[2] : f[2], known: f[4].map((x) => (hi() ? x[1] || x[0] : x[0])) } : null; };
  const from = (p) => { const all = L().makers.filter((m) => slug(state(m.place)) === p.s), here = all.filter((m) => D[m.id] === p.d); return { here, near: all.filter((m) => !here.includes(m)), st: all.length ? state(all[0].place) : "", things: (ms) => ms.flatMap((m) => L().from[m.name] || []).filter((i) => i.image) }; };
  const rows = (ms) => `<ul class="list crafts">${ms.map((m) => makerRow(m, [T(m.category)], only(m) || m.makes)).join("")}</ul>`;
  const form = () => `<form data-near class="nearf"><label class="sub" for="nrd">${T("Your district")}</label><div class="row"><input class="pickr" id="nrd" list="nrl" autocomplete="off" maxlength="60" required><datalist id="nrl"></datalist><button class="btn">${T("Show me")}</button></div><p class="sub sm" id="nrm" role="status">${T("Tell us your district once. It stays on this phone.")}</p></form>`;
  const known = (p) => (p.known.length ? `<p class="big nkn">${h(p.known.join(", "))}</p>` : "");

  // the first page: one quiet question, then a few things from close by
  const front = () => {
    if (!mine()) return `<h2>${T("What is made near you?")}</h2>${form()}`;
    const p = place(); if (!p) return F ? `<h2>${T("What is made near you?")}</h2>${form()}` : "";
    const f = from(p), l = oneEach(stir(f.things(f.here))).concat(oneEach(stir(f.things(f.near)))).slice(0, 10);
    return `<div class="hd"><h2>${h(T("{d} is known for", { d: p.name }))}</h2><a class="lnk" href="#/near">${T("Near you")}</a></div>${known(p)}${l.length ? `<ul class="rail" tabindex="0" aria-label="${T("Near you")}">${l.map(card).join("")}</ul>` : ""}`;
  };
  const paint = () => { const b = document.getElementById("near"); if (b && !b.contains(document.activeElement)) b.innerHTML = front(); };

  PAGE.near = () => {
    const title = T("Near you"), top = `<h1 tabindex="-1" class="big">${T("What is made near you?")}</h1>`;
    if (mine() && !F) { lists().then((ok) => ok && location.hash.startsWith("#/near") && draw()); return { title, html: `<section>${top}</section>` }; }
    const p = place(); if (!p) return { title, html: `<section>${top}${form()}</section>` };
    const f = from(p), st = f.st ? T(f.st) : "", th = oneEach(stir(f.things(f.here).concat(f.things(f.near))));
    return { title: p.name, html: `<section><p class="sub">${h(T("{d} is known for", { d: p.name }))}</p><h1 tabindex="-1" class="big">${h(p.known.join(", ") || p.name)}</h1><div class="row" style="margin-top:18px"><a class="btn" href="#/map/${p.s}/${p.d}">${h(T("See {d} on the map", { d: p.name }))}</a><button type="button" class="btn" data-nearshare>${h(T("Tell a friend from {d}", { d: p.name }))}</button></div></section>
${f.here.length ? `<section><h2>${h(T("Makers in {d}", { d: p.name }))}</h2>${rows(f.here)}</section>` : `<section class="box line"><h2>${h(T("We don't have a maker from {d} yet.", { d: p.name }))}</h2><p>${T("Do you know someone there who makes something well?")}</p><button type="button" class="btn" data-nearask>${T("Send them this")}</button></section>`}
${th.length ? `<section><div class="hd"><h2>${h(T("Things from {s}", { s: st }))}</h2><a class="lnk" href="#/from/${encodeURIComponent(f.st)}">${T("See all from here")}</a></div><ul class="grid">${th.slice(0, 12).map(card).join("")}</ul></section>` : ""}
${f.near.length ? `<section><h2>${h(T("Makers in {s}", { s: st }))}</h2>${rows(f.near.slice(0, 12))}</section>` : ""}<section><button type="button" class="btn sml" data-nearoff>${T("Change district")}</button></section>` };
  };

  // following a maker: a name and the day you began, so only what came after counts as new
  const mk = () => { const v = disk.get("zeroing:makers", {}); return v && typeof v === "object" && !Array.isArray(v) ? v : {}; }, fol = () => Object.keys(mk()).map((id) => L().mk[id]).filter(Boolean), fresh = () => { const o = mk(); return fol().flatMap((m) => (L().from[m.name] || []).filter((i) => i.image && i.added && i.added > o[m.id])); };
  PAGE.following = () => { const f = fol(), n = fresh(); return { title: T("Makers you follow"), html: `<section><h1 tabindex="-1">${T("Makers you follow")}</h1>${f.length ? rows(f) : `<p class="info" style="margin-top:16px">${T("You don't follow anyone yet. Open a maker and press Follow.")}</p><p><a class="btn main" href="#/makers">${T("See the makers")}</a></p>`}</section>${f.length ? `<section><h2>${T(n.length ? "New from makers you follow" : "Their things")}</h2><ul class="grid">${(n.length ? n : oneEach(stir(f.flatMap((m) => (L().from[m.name] || []).filter((i) => i.image))))).slice(0, 24).map(card).join("")}</ul></section>` : ""}` }; };
  const folRail = () => { const f = fol(); if (!f.length) return ""; const n = fresh(); return rail(T(n.length ? "New from makers you follow" : "Makers you follow"), "", (n.length ? n : oneEach(stir(f.flatMap((m) => (L().from[m.name] || []).filter((i) => i.image))))).slice(0, 12), "#/following"); };

  // what we know about a maker, and what we don't, in the same size of type
  const note = (m) => {
    const site = (u) => { try { return new URL(u).hostname.replace(/^www\./, ""); } catch { return ""; } }, home = site(m.url), other = (m.sources || []).some((s) => site(s) && site(s) !== home), l = L().from[m.name] || [], seen = l.map((i) => i.seen).filter(Boolean).sort().at(-1), back = L().back[m.id], li = (a) => a.filter(Boolean).map((x) => `<li>${h(x)}</li>`).join("");
    const yes = li([seen ? T("Their own website, prices last read on {d}", { d: day(seen) }) : T("Their own website"), other && T("What others have written about them"), m.founders?.length && T("Who started it, by name"), back && T("Their rules for sending things back")]), no = li([T("Been to their workshop"), T("Bought and used their things"), !m.founders?.length && T("Found a founder's name we can show"), !back && T("Found their return rules. Ask before you pay")]);
    return `<section class="trust"><h2>${T("What we know, and what we don't")}</h2><div class="tru"><div><h3>${T("We have read")}</h3><ul>${yes}</ul></div>${m.linked ? "" : `<div><h3>${T("We have not")}</h3><ul>${no}</ul></div>`}</div><p class="sub">${T(m.linked ? "Zeroing works with this brand, so judge it for yourself." : "No one pays to be here, or to be shown first.")} <a href="../contact.html">${T("Is something wrong? Tell us")}</a></p></section>`;
  };

  const wrap = (name, fn) => { const was = PAGE[name]; PAGE[name] = (...a) => { const p = was(...a); try { p.html = fn(p.html, ...a) || p.html; } catch (x) { console.warn("zeroing:", x.message); } return p; }; };
  wrap("home", (html) => { const i = html.indexOf("</section>") + 10; if (mine() && !F) lists().then(paint); return html.slice(0, i) + folRail() + `<section id="near" class="near">${front()}</section>` + html.slice(i); });
  wrap("m", (html, id) => { const m = L().mk[id]; if (!m) return html; const on = !!mk()[id], cut = html.indexOf(`<button type="button" class="btn" data-sharem=`), end = html.indexOf("</section>") + 10; return html.slice(0, cut) + `<button type="button" class="btn" data-fol="${h(id)}" aria-pressed="${on}">${T(on ? "Following" : "Follow this maker")}</button>` + html.slice(cut, end) + note(m) + html.slice(end); });

  document.addEventListener("focusin", (e) => { if (e.target.id !== "nrd") return; lists().then((ok) => { const d = document.getElementById("nrl"); if (ok && d && !d.children.length) d.innerHTML = F.map((x) => `<option value="${h(hi() ? x[3] || x[2] : x[2])}">`).join(""); }); });
  document.addEventListener("submit", async (e) => { if (!e.target.matches?.("[data-near]")) return; e.preventDefault(); const w = spell(document.getElementById("nrd").value), ok = await lists(), at = document.getElementById("nrm"); const hit = ok && w && (F.find((x) => spell(x[2]) === w || spell(x[3] || "") === w) || (w.length > 3 && F.find((x) => spell(x[2]).startsWith(w)))); if (!hit) { if (at) at.textContent = T("We don't know that place. Try the district's name."); return; }
    if (!disk.set("zeroing:home", hit[0] + "/" + hit[1])) return toast(T("This browser doesn't let us save.")); count("near_set", { state: hit[0] }); if (location.hash.startsWith("#/near")) draw(); else go("#/near"); });
  document.addEventListener("click", (e) => {
    const q = (s) => e.target.closest?.(s); let b;
    if ((b = q("[data-fol]"))) { const o = { ...mk() }, id = b.dataset.fol, on = !o[id]; if (on) o[id] = Z.now$(); else delete o[id]; if (!disk.set("zeroing:makers", o)) return toast(T("This browser doesn't let us save.")); b.setAttribute("aria-pressed", on); b.textContent = T(on ? "Following" : "Follow this maker"); toast(T(on ? "You'll see their new things on the first page." : "Removed from your list.")); count("maker_follow", { on }); }
    else if (q("[data-nearoff]")) { disk.set("zeroing:home", ""); draw(); }
    else if (q("[data-nearshare]")) { const p = place(); count("near_share", {}); share(p.name, T("{d} is known for {x}. What is your district known for?", { d: p.name, x: p.known.join(", ") }), "https://zeroingnow.com/boot/india/"); }
    else if (q("[data-nearask]")) { const p = place(); count("near_ask", {}); share("Zeroing", T("You make something in {d}? Zeroing is looking for makers there. It's free to be listed.", { d: p.name }), "https://zeroingnow.com/sell"); }
  });
};
