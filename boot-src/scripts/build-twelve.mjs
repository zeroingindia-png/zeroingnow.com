// Twelve things money can't hurry: writes app/twelve.html from app/twelve.json. Run: node scripts/build-twelve.mjs
// Every line about a maker comes from a page we link to. Both languages are in the page; the header button picks one.
import { readFileSync, writeFileSync } from "node:fs"; import { top, tabs } from "./shell.mjs";
const app = new URL("../app/", import.meta.url), D = JSON.parse(readFileSync(new URL("twelve.json", app), "utf8")), I = D.items;
const e = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]), b = ([en, hi]) => `<span class="en">${e(en)}</span><span class="hn" lang="hi">${e(hi)}</span>`;
const T = "Twelve things money can't hurry", U = "https://zeroingnow.com/boot/twelve.html", desc = "Twelve of the slowest things made in India, the people who make them, and how long each one takes.";
const when = new Date(D.checked + "T00:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }), whenHi = new Date(D.checked + "T00:00:00Z").toLocaleDateString("hi-IN-u-nu-latn", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
const piece = (x, i) => `<article class="pc" id="${x.id}"><div class="ph"><img src="art/t-${x.id}.webp" srcset="art/t-${x.id}-s.webp 560w, art/t-${x.id}.webp 960w" sizes="(min-width:900px) 560px, 100vw" alt="${e("A drawing of the material: " + x.n[0].replace(/^(An?|One) /, "").toLowerCase())}" width="960" height="1200" ${i ? 'loading="lazy"' : ""} decoding="async"></div><div class="tx">
<p class="tm">${b(x.t)}</p><h2>${b(x.n)}</h2><p class="wh"><b>${b(x.w)}</b><span>${b(x.p)}</span><small>${b(x.h)}</small></p><p class="st">${b(x.s)}</p>
<dl>${x.m ? `<div><dt>${b(["What people pay", "लोग कितना देते हैं"])}</dt><dd>${b(x.m)}</dd></div>` : ""}<div><dt>${b(["Where to find it", "कहाँ मिलेगा"])}</dt><dd>${b(x.f)}</dd></div></dl>
<p class="sr2"><span>${b(["Read more:", "और पढ़ें:"])}</span> ${x.src.map(([n, u]) => `<a href="${e(u)}" rel="noopener" target="_blank">${e(n)}</a>`).join(", ")}</p></div></article>`;
const note = `<aside class="nt"><p>${b(["In April 2026 a Kani weaver told Rising Kashmir what a good day pays him: ₹300. Of every ₹100 the shop charges, ₹3 to ₹8 reaches him.", "अप्रैल 2026 में एक कानी बुनकर ने राइज़िंग कश्मीर को बताया कि अच्छे दिन की कमाई ₹300 है। दुकान के हर ₹100 में से ₹3 से ₹8 उस तक पहुँचते हैं।"])}</p><p>${b(["So when you buy something slow, ask one more thing. What did the maker get?", "इसलिए जब कोई धीमी चीज़ ख़रीदें, एक बात और पूछें। बनाने वाले को कितना मिला?"])}</p><a href="https://risingkashmir.com/the-loom-that-cannot-feed-its-weaver" rel="noopener" target="_blank">Rising Kashmir</a></aside>`;
const ld = { "@context": "https://schema.org", "@type": "ItemList", name: T, description: desc, url: U, numberOfItems: I.length, itemListOrder: "https://schema.org/ItemListUnordered", itemListElement: I.map((x, i) => ({ "@type": "ListItem", position: i + 1, url: `${U}#${x.id}`, name: `${x.n[0]}, by ${x.w[0]}` })) };
writeFileSync(new URL("twelve.html", app), `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${T} · Boot</title>
<meta name="description" content="${desc}">
<link rel="canonical" href="${U}">
<link rel="icon" href="icon-192.png">
<meta name="theme-color" content="#15110e">
<style>
@font-face{font-family:"Anek Latin";src:url(fonts/anek-latin-wght.woff2) format("woff2");font-weight:100 800;font-display:swap}@font-face{font-family:"Anek Latin";src:url(fonts/rupee-anek.woff2) format("woff2");font-weight:100 800;font-display:swap;unicode-range:U+20B9}@font-face{font-family:Hind;src:url(fonts/hind-400.woff2) format("woff2");font-weight:400 500;font-display:swap;unicode-range:U+0900-097F,U+200C-200D}@font-face{font-family:Hind;src:url(fonts/hind-600.woff2) format("woff2");font-weight:600 900;font-display:swap;unicode-range:U+0900-097F,U+200C-200D}@font-face{font-family:"Anek Latin";src:url(fonts/signs.woff2) format("woff2");font-weight:100 800;font-display:swap;unicode-range:U+2190-2193,U+2197,U+2248,U+2713}
@font-face{font-family:"Bricolage Grotesque";src:url(fonts/bricolage-wght.woff2) format("woff2");font-weight:200 800;font-display:swap}@font-face{font-family:"Bricolage Grotesque";src:url(fonts/rupee-bricolage.woff2) format("woff2");font-weight:200 800;font-display:swap;unicode-range:U+20B9}@font-face{font-family:"Bricolage Grotesque";src:url(fonts/signs-bold.woff2) format("woff2");font-weight:200 800;font-display:swap;unicode-range:U+2190-2193,U+2197,U+2248,U+2713}
:root{--bg:#15110e;--card:#1e1915;--fill:#2a231d;--ink:#f4ede1;--sub:#c3b8a7;--line:#3a322a;--red:#e46a73;color-scheme:dark}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:400 1.0625rem/1.6 "Anek Latin",Hind,system-ui,sans-serif}a{color:var(--ink);text-underline-offset:3px}
.hn,html.hi .en{display:none}html.hi .hn{display:inline}
</style>
<link rel="stylesheet" href="shell.css">
<style>
main{max-width:none;margin:0;padding:0 0 72px}h1,.tm{font-family:"Instrument Serif",Georgia,serif;font-style:italic;font-weight:400;text-wrap:balance}
.op{position:relative;min-height:min(78vh,720px);display:flex;flex-direction:column;justify-content:flex-end;padding:0 22px 34px;overflow:hidden;isolation:isolate}.op img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:-2}.op::after{content:"";position:absolute;inset:0;z-index:-1;background:linear-gradient(180deg,rgba(21,17,14,.1) 25%,rgba(21,17,14,.82) 72%,#15110e)}
h1{font-size:clamp(3rem,13vw,6.4rem);line-height:.94;letter-spacing:-.015em;margin:0;max-width:16ch}.op p{margin:16px 0 0;font-size:1.15rem;line-height:1.5;max-width:36ch}
.ix{list-style:none;margin:0 auto;padding:26px 22px 8px;max-width:760px}.ix a{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);gap:4px 18px;align-items:baseline;padding:13px 0;min-height:48px;border-top:1px solid var(--line);text-decoration:none}.ix li:last-child a{border-bottom:1px solid var(--line)}.ix i{font:italic 400 1.3rem/1.2 "Instrument Serif",Georgia,serif}.ix a>span{color:var(--sub);text-align:right}
.pc{max-width:1180px;margin:0 auto;padding:64px 0 0;scroll-margin-top:40px}.ph{overflow:hidden;background:var(--card)}.ph img{display:block;width:100%;height:auto;aspect-ratio:4/5;object-fit:cover}.tx{padding:24px 22px 0;max-width:560px}
.tm{font-size:clamp(2.6rem,10.500vw,4.2rem);line-height:.98;letter-spacing:-.01em;margin:0 0 16px}.pc h2{font:600 1.35rem/1.25 "Bricolage Grotesque",Hind,sans-serif;margin:0 0 14px}
.wh{margin:0 0 16px;display:grid;gap:1px}.wh b{font-weight:600;font-size:1.12rem}.wh span,.wh small{color:var(--sub);font-size:1rem}.wh b span{color:var(--ink);font-size:inherit}.st{margin:0 0 20px;font-size:1.12rem;line-height:1.6;max-width:34em}
dl{margin:0;border-top:1px solid var(--line)}dl div{display:grid;gap:2px;padding:12px 0;border-bottom:1px solid var(--line)}dt{color:var(--sub);font-size:.95rem}dd{margin:0}.sr2{margin:14px 0 0;color:var(--sub);font-size:.95rem;line-height:1.9}.sr2 a{color:var(--sub);padding:4px 0}
.nt{max-width:760px;margin:80px auto 16px;padding:0 22px}.nt p{font:400 clamp(1.35rem,4.600vw,1.8rem)/1.35 "Bricolage Grotesque",Hind,sans-serif;margin:0 0 14px;text-wrap:pretty}.nt a{color:var(--sub);font-size:.95rem;display:inline-block;padding:8px 0}
.end{max-width:760px;margin:88px auto 0;padding:0 22px}.end h2{font:600 1.35rem/1.25 "Bricolage Grotesque",Hind,sans-serif;margin:0 0 10px}.end p{color:var(--sub);margin:0 0 14px;max-width:38em}.go{display:grid;gap:10px;margin:22px 0 0}.go>*{display:flex;align-items:center;justify-content:center;min-height:54px;border-radius:14px;font:600 1.05rem "Anek Latin",Hind,sans-serif;text-decoration:none;cursor:pointer;padding:0 18px}.go a{background:var(--ink);color:#15110e;border:0}.go button{background:none;color:var(--ink);border:1px solid var(--sub)}
html.hi h1,html.hi .tm,html.hi .ix i{font-family:Hind,sans-serif!important;font-style:normal;line-height:1.25!important;letter-spacing:0}html.hi h1{font-size:clamp(2.4rem,10vw,4.6rem)}html.hi .tm{font-size:clamp(2rem,8vw,3.1rem)}html.hi .ix i{font-size:1.1rem}
@media (min-width:560px){.go{grid-template-columns:1fr 1fr}}
@media (min-width:900px){.op{padding:0 max(40px,calc(50vw - 590px)) 60px}.pc{display:grid;grid-template-columns:1.05fr 1fr;gap:72px;align-items:center;padding:120px 40px 0}.pc:nth-of-type(even) .ph{order:2}.pc:nth-of-type(even) .tx{justify-self:end}.tx{padding:0;width:100%}.ph{border-radius:6px}.nt{margin:140px auto 20px}.end{margin-top:140px}}
@media (prefers-reduced-motion:no-preference){@supports (animation-timeline:view()){.ph img{animation:slow linear both;animation-timeline:view()}@keyframes slow{from{transform:scale(1.14)}to{transform:scale(1)}}}}
</style>
<meta property="og:title" content="${T}"><meta property="og:description" content="${desc}"><meta property="og:url" content="${U}"><meta property="og:image" content="https://zeroingnow.com/boot/art/og-twelve.jpg"><meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, "\\u003c")}</script>
</head>
<body>
${top("./")}
<main data-noi18n>
<div class="op"><img src="art/t-kani.webp" alt="" width="960" height="1200" fetchpriority="high"><h1>${b([T.replace("'", "’"), "बारह चीज़ें, जिन्हें पैसा जल्दी नहीं करा सकता"])}</h1><p>${b(["The slowest things made in India, the people who make them, and how long each one takes.", "भारत में बनी सबसे धीमी चीज़ें, उन्हें बनाने वाले लोग, और हर एक में लगने वाला समय।"])}</p></div>
<ul class="ix">${I.map((x) => `<li><a href="#${x.id}"><i>${b(x.t)}</i><span>${b(x.n)}</span></a></li>`).join("")}</ul>
${I.slice(0, 3).map(piece).join("\n")}
${note}
${I.slice(3).map((x, i) => piece(x, i + 3)).join("\n")}
<section class="end"><h2>${b(["How we chose them", "हमने इन्हें कैसे चुना"])}</h2><p>${b([`Each has a named maker and a published source for the time it takes. We read award citations, newspapers and museum pages, last checked on ${when}. It isn't a ranking, and nobody paid to be here.`, `हर चीज़ के पीछे एक नाम है, और उसमें लगने वाले समय का एक छपा हुआ स्रोत। हमने पुरस्कार के काग़ज़, अख़बार और संग्रहालयों के पेज पढ़े, आख़िरी बार ${whenHi} को। यह रैंकिंग नहीं है, और यहाँ आने के लिए किसी ने पैसे नहीं दिए।`])}</p><p>${b(["You buy from the makers, not from us. We drew the materials ourselves, so the pictures aren't of the makers' own pieces.", "आप कारीगरों से ख़रीदते हैं, हमसे नहीं। चित्र हमने ख़ुद बनाए हैं, इसलिए ये कारीगरों की अपनी चीज़ों की तस्वीरें नहीं हैं।"])}</p><p>${b(["Is this you, or someone you know? Tell us what to change.", "क्या यह आप हैं, या आपका कोई जानने वाला? बताइए क्या बदलना है।"])} <a href="https://zeroingnow.com/contact.html">${b(["Write to us", "हमें लिखें"])}</a></p>
<div class="go"><a href="./#find">${b(["See what you can buy today", "देखें, आज क्या ख़रीद सकते हैं"])}</a><button type="button" id="share">${b(["Send this to someone", "किसी को भेजें"])}</button></div></section>
</main>
${tabs("./", "find")}
<script src="config.js"></script><script src="twelve.js"></script><script src="i18n.js"></script><script src="consent.js"></script>
</body>
</html>
`);
console.log("twelve.html:", I.length);
