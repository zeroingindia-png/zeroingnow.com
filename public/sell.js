/* Sell on Zeroing: the listing maker. Everything typed stays in this browser until the maker sends or copies it. The picture is never stored. */
(() => {
  "use strict";
  const form = document.getElementById("mk-form"); if (!form) return;
  const $ = (id) => document.getElementById(id), KEY = "zeroing:listing", hi = () => document.documentElement.lang.startsWith("hi"), say = (e, x) => (hi() ? x : e);
  const F = { who: ["Who made it", "किसने बनाया"], town: ["Where", "कहाँ"], of: ["Made of", "किससे बना"], how: ["How", "कैसे"], size: ["Size", "नाप"], care: ["Care", "देखभाल"], back: ["If it's faulty", "ख़राब निकले तो"] };
  const NEED = ["name", "price", "who", "town", "of", "how", "size", "care", "back"];
  // Words that sound good and say nothing, and what to write in their place
  const THIN = [
    [/\b(premium|best|high|top)[ -]?quality\b|\bluxur(y|ious)\b|\bworld[- ]class\b/i, "\"Premium\" doesn't tell a buyer anything. Name the material or the method.", "\"प्रीमियम\" से कुछ पता नहीं चलता। सामग्री या तरीक़ा लिखिए।"],
    [/\beco[- ]?friendly\b|\bsustainable\b|\bgreen\b(?= (product|brand|choice))|\bplanet[- ]friendly\b/i, "Say the exact thing you do. For example, \"no plastic in the box\".", "ठीक-ठीक क्या करते हैं, वह लिखिए। जैसे, \"डिब्बे में प्लास्टिक नहीं\"।"],
    [/\bchemical[- ]free\b|\btoxin[- ]free\b|\b100% (natural|safe)\b/i, "Everything is made of chemicals, even water. List what is in it instead.", "पानी भी एक केमिकल है। इसमें क्या-क्या है, वह लिखिए।"],
    [/\b(clinically|scientifically|dermatologically) (proven|tested)\b|\bcures?\b|\bheals?\b/i, "A claim like this needs a report you can link. If there isn't one, leave it out.", "ऐसे दावे के लिए रिपोर्ट चाहिए। रिपोर्ट न हो तो यह न लिखें।"],
    [/\borganic\b/i, "If it is certified, add the certificate's name and number.", "प्रमाणपत्र है तो उसका नाम और नंबर लिखिए।"],
  ];
  const v = (k) => String(form.elements[k]?.value || "").trim();
  const tip = (k) => {
    const t = v(k); if (!t) return ""; for (const [re, e, x] of THIN) if (re.test(t)) return say(e, x);
    if (k === "town" && /^(made in )?(india|bharat|भारत)\.?$/i.test(t)) return say("India is big. Which town?", "भारत बड़ा है। कौन सा शहर या गाँव?");
    if (k === "who" && /^(our )?(artisans?|craftsmen|makers|team|local artisans|skilled artisans|कारीगर)\.?$/i.test(t)) return say("Can you name one person, or the workshop?", "किसी एक व्यक्ति या वर्कशॉप का नाम बता सकते हैं?");
    if (k === "back" && /\bno (returns?|refunds?|exchange)\b/i.test(t) && !/fault|damage|wrong|defect/i.test(t)) return say("Say what you do when it arrives broken. Buyers have rights here.", "टूटा हुआ पहुँचे तो क्या करेंगे, वह लिखिए। यहाँ ख़रीदार के अधिकार हैं।");
    return "";
  };
  const money = () => { const n = Number(v("price").replace(/[^\d.]/g, "")); return n > 0 ? "₹" + n.toLocaleString("en-IN") : ""; };
  const text = () => [v("name"), v("brand") && say("Brand: ", "ब्रांड: ") + v("brand"), money() && say("Price with tax: ", "टैक्स सहित दाम: ") + money(), ...Object.keys(F).map((k) => v(k) && `${say(...F[k])}: ${v(k)}`), v("link")].filter(Boolean).join("\n");
  function draw() {
    const im = $("mk-im").querySelector("span"); if (im) im.textContent = say("Your picture", "आपकी तस्वीर");
    $("pv-name").textContent = v("name") || say("Your thing", "आपकी चीज़"); $("pv-who").textContent = v("who") || say("Who made it", "किसने बनाया"); $("pv-price").textContent = [money(), v("brand")].filter(Boolean).join(" · ");
    $("pv-rows").replaceChildren(...Object.keys(F).filter((k) => k !== "who").map((k) => { const d = document.createElement("div"), a = document.createElement("dt"), b = document.createElement("dd"); a.textContent = say(...F[k]); b.textContent = v(k) || say("Not said yet", "अभी नहीं बताया"); if (!v(k)) d.className = "no"; d.append(a, b); return d; }));
    let soft = 0; for (const k of ["name", "who", "town", "of", "how", "back"]) { const t = tip(k), p = $("tip-" + k); if (t) soft++; if (p.textContent !== t) p.textContent = t; p.hidden = !t; const el = form.elements[k]; if (t) el.setAttribute("aria-describedby", p.id); else el.removeAttribute("aria-describedby"); }
    const n = NEED.filter((k) => v(k)).length, m = $("mk-n"), t = n === NEED.length ? (soft ? say("All answered. Look at the notes once more.", "सब भर गया। एक बार सुझाव फिर देख लीजिए।") : say("All nine answered. This is a full label.", "सभी नौ जवाब हो गए। लेबल पूरा है।")) : say(`${n} of ${NEED.length} answered`, `${NEED.length} में से ${n} जवाब`);
    if (m.textContent !== t) m.textContent = t;
    $("mk-send").href = `mailto:contact@zeroingnow.com?subject=${encodeURIComponent("A listing: " + (v("name") || "new"))}&body=${encodeURIComponent(text() + "\n\n" + say("I will attach the pictures to this email.", "तस्वीरें इसी ईमेल के साथ भेज रहे हैं।"))}`;
  }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(Object.fromEntries([...NEED, "brand", "link"].map((k) => [k, v(k)])))); } catch { /* private mode: the page still works */ } };
  try { const d = JSON.parse(localStorage.getItem(KEY) || "{}"); for (const k of [...NEED, "brand", "link"]) if (typeof d?.[k] === "string") form.elements[k].value = d[k]; } catch { /* nothing kept */ }
  let url = ""; const noPic = () => { if (url) URL.revokeObjectURL(url); url = ""; const s = document.createElement("span"); s.textContent = say("Your picture", "आपकी तस्वीर"); $("mk-im").replaceChildren(s); };
  $("mk-pic").addEventListener("change", (e) => { const f = e.target.files?.[0]; noPic(); if (!f || !f.type.startsWith("image/")) return; url = URL.createObjectURL(f); const i = new Image(); i.alt = say("Your picture", "आपकी तस्वीर"); i.onerror = noPic; i.src = url; $("mk-im").replaceChildren(i); });
  form.addEventListener("input", () => { draw(); save(); }); form.addEventListener("submit", (e) => e.preventDefault());
  const ok = (t) => { $("mk-ok").textContent = t; };
  $("mk-copy").addEventListener("click", async () => { try { await navigator.clipboard.writeText(text()); ok(say("Copied. Paste it into your own shop too.", "कॉपी हो गया। इसे अपनी दुकान में भी लगाइए।")); } catch { ok(say("That didn't copy. Use the email button.", "कॉपी नहीं हुआ। ईमेल वाला बटन दबाइए।")); } });
  let old = null; $("mk-new").addEventListener("click", (e) => { const b = e.currentTarget; if (old) { for (const k in old) form.elements[k].value = old[k]; old = null; b.textContent = say("Start another", "एक और बनाइए"); ok(say("It's back.", "वापस आ गया।")); } else if (text()) { const brand = v("brand"); old = Object.fromEntries([...NEED, "brand", "link"].map((k) => [k, v(k)])); form.reset(); form.elements.brand.value = brand; noPic(); b.textContent = say("Undo", "वापस लाइए"); ok(say("A clean label.", "नया लेबल।")); form.elements.name.focus(); } draw(); save(); });
  form.addEventListener("input", () => { if (old) { old = null; $("mk-new").textContent = say("Start another", "एक और बनाइए"); } });
  const open = () => { const d = document.getElementById(location.hash.slice(1)); if (d?.tagName === "DETAILS") d.open = true; }; open(); addEventListener("hashchange", open);
  new MutationObserver(draw).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] }); draw();
})();
