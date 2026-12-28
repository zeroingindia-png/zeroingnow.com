// Builds the brand directory (app/brands/) from research/brands/*.json and the catalogue.
// Run after build-guides: node scripts/build-brands.mjs. Order is A to Z: no brand can buy or earn a place.
import { top, tabs, hero } from "./shell.mjs";
import { createRequire } from "node:module";
import { readFileSync, writeFileSync, mkdirSync, rmSync, existsSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const { esc, slug, assignIds, miniCard, icon, OWNERS, LINKED, pic } = require(join(root, "app/guides-core.js"));
const SITE = "https://zeroingnow.com/boot/brands/";
const dir = join(root, "research/brands");
const hold = new Map(JSON.parse(readFileSync(join(root, "research/held.json"), "utf8")).map((h) => [h.name, h.why]));
const catalog = assignIds(JSON.parse(readFileSync(join(root, "app/catalog.json"), "utf8")).items).filter((i) => !i.gone);
// a product photograph where Boot lists the brand, else the picture the brand sets for shared links, else a drawn tile
// what only this maker does, in one line, from the facts sourced on its page
const ONLY = Object.fromEntries(readFileSync(join(root, "research/usp.txt"), "utf8").trim().split("\n").map((l) => l.split("|")));
const PICS = JSON.parse(readFileSync(join(root, "research/pictures.json"), "utf8"));
// makers with no picture get a material that fits their craft; it is a texture we drew, never a product
const GROUND = [[/\bgames?\b|\btoys?\b/i, "wood"], [/leather|bag|footwear|shoe|sandal|jutti|wallet/i, "leather"], [/coffee/i, "coffee"], [/denim|jeans/i, "denim"], [/embroider|applique|kantha|chikan|mirror|crochet|doll|puppet/i, "stitch"], [/paper|book|type design|stationery|print/i, "fibre"], [/brass|copper|bell.?metal|metalwork|metalsmith/i, "brass"], [/clay|ceramic|pottery|earthen|terracotta/i, "clay"], [/wood|bamboo|game|toy|cane|areca|palm|coconut/i, "wood"], [/weav|handloom|loom|khadi|textile|saree|sari|cloth|cotton|wool|silk|linen/i, "loom"], [/soap|skin|hair|attar|perfume|fragrance|serum|cream|oil/i, "petal"], [/seed|grain|millet|flour|tea|spice|chocolate|cacao|food|snack|pickle|honey/i, "grain"]];
const KIND = { Pets: "leather", Garden: "fibre", "Music and sport": "wood", Cleaning: "fibre", Clothing: "loom", Accessories: "leather", Skincare: "petal", "Hair and body": "petal", Wellness: "petal", Food: "grain", Home: "clay", Stationery: "fibre", "Toys and kids": "wood", "Art and culture": "stitch", "Experiences and services": "clay" };
const ground = (b) => (GROUND.find(([re]) => re.test(`${b.craft} ${b.makes}`)) || [0, KIND[b.category] || "loom"])[1];
const photo = (b, w, cls = "") => `<span class="ph ${cls} g-${ground(b)}">${icon(b.category, 44)}${pic(b.items.find((i) => i.image)?.image || PICS[b.id], w)}</span>`;
// a woman is named among the founders in the linked sources
const WOMEN = new Set(["11.11 / eleven eleven", "Bare Necessities", "Blue Tokai", "Bluecat Paper", "Bunai", "Chidiyaa", "Chumbak", "Doodlage", "Earth Rhythm", "Ethicus", "Fizzy Goblet", "Forest Essentials", "Freedom Tree", "Juicy Chemistry", "Ka-Sha", "Khara Kapas", "Kiniho", "Nicobar", "Nor Black Nor White", "P-TAL", "Sarita Handa", "Sirohi", "Studio Coppre", "Suta", "The Good Gift (The Good Doll)", "Upasana", "Vilvah", "Zishta", "Zouk", "Thenga", "Kara Weaves", "Runway Nagaland", "Boito", "Meiraas", "Kadam Haat", "Avani", "House of Ekam", "Tara Books", "MeMeraki", "Tharangini Studio", "Kreeda", "Boond Fragrances", "Spiti Ecosphere", "Porgai Artisans", "Bandhej", "Kullvi Whims", "Kashmir Loom", "Tamul Plates"]);
const has = (r, re) => (r.flags || []).some((f) => re.test(f));

const brands = readdirSync(dir).filter((f) => f.endsWith(".json"))
  .flatMap((f) => JSON.parse(readFileSync(join(dir, f), "utf8"))).filter((r) => !hold.has(r.name))
  .map((r) => {
    const weak = has(r, /weak sourcing/i);
    return { ...r, id: slug(r.name), items: catalog.filter((i) => i.brand === r.name),
      story: weak ? "" : r.story, founders: weak || has(r, /founders? (sources )?differ/i) ? [] : r.founders || [],
      city: has(r, /city (unclear|taken)/i) ? "" : r.city, founded: weak ? null : r.founded,
      women: WOMEN.has(r.name) || has(r, /women/i), social: has(r, /social enterprise|collective/i) || ["Sadhna", "Okhai", "Rehwa Society", "Khamir", "Sasha", "Porgai Artisans", "Anahad Foundation", "Avani", "Cananor Guild"].includes(r.name),
      note: OWNERS[r.name] || (LINKED[r.name] ? [LINKED[r.name], ""] : null) };
  }).sort((a, b) => a.name.localeCompare(b.name, "en", { sensitivity: "base" }));
// The Zeroing 100: a brand is in when all six hold. No score, no rank, no fee.
// their own pages may say more; our record of the craft is still too general to count
const VAGUE = new Set(["Freedom Tree", "Raw Mango", "Suta"]);
const TESTS = { "independent": (b) => !OWNERS[b.name] && !LINKED[b.name], "people named": (b) => b.founders.length > 0, "a place": (b) => !!(b.city || b.state),
  "a craft, material or skill named": (b) => !!b.craft && !VAGUE.has(b.name), "a story with a source": (b) => !!b.story && (b.sources || []).some((s) => /story/.test(s.fact)), "someone other than the brand has written about it": (b) => !has(b, /brand source only/i) };
const SHELF = new Set(readdirSync(dir).filter((f) => f.endsWith(".json") && !["desk-dec.json", "existing-a.json", "existing-b.json", "extra.json", "new-craft.json", "new-daily.json", "niche-checked.json", "niche-culture.json", "niche-east.json", "niche-last.json", "niche-more.json", "niche-south-west.json"].includes(f)).flatMap((f) => JSON.parse(readFileSync(join(dir, f), "utf8"))).map((b) => b.name)); // added to fill the shelves; the 100 was closed before they came. Any new file is outside it by itself
const passes = (b) => !SHELF.has(b.name) && Object.values(TESTS).every((t) => t(b)), missing = (b) => Object.entries(TESTS).filter(([, t]) => !t(b)).map(([n]) => n);
const place = (b) => [b.city, b.state].filter((x, i, a) => x && a.indexOf(x) === i).join(", ");

const TR = JSON.parse(readFileSync(join(root, "research/trade.json"), "utf8")), trade = (b) => TR.items[b.id] || {};
const TERMS = JSON.parse(readFileSync(join(root, "research/terms.json"), "utf8"));
const terms = (b) => { const t = TERMS.items[b.id]; if (!t) return ""; return `<section><h2>Before you pay</h2><dl class="kv">${t.returns ? `<dt>Returns</dt><dd><a href="${esc(t.rfrom)}" target="_blank" rel="noopener">${esc(t.returns)} ↗</a></dd>` : ""}${"cod" in t ? `<dt>Cash on delivery</dt><dd><a href="${esc(t.cfrom)}" target="_blank" rel="noopener">${t.cod ? "Offered" : "Not offered"} ↗</a></dd>` : ""}</dl><p class="note">A short version of the brand's own policy, read ${day(TERMS.read)}. Conditions apply, so open it before you order.</p></section>`; };
const TNAMES = { bulk: "Bulk, wholesale or corporate orders", custom: "Custom or made-to-order work", abroad: "Ships outside India" };
const day = (d) => new Date(d + "T00:00:00Z").toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
const bulkMsg = (b) => `Hello ${b.name} team,\n\nI found you on Zeroing.\n\nWhat I need: \nHow many: \nBy when: \nWhich city: \n\nPlease tell me your price, the smallest order you take, and how long it needs.\n\nThank you,\n`;
const mailTo = (b, to) => `mailto:${to}?subject=${encodeURIComponent("A big order, from Zeroing")}&body=${encodeURIComponent(bulkMsg(b))}`;
const buyers = (b) => { const t = trade(b), k = Object.keys(TNAMES).filter((x) => t[x]); if (!k.length && !t.contact) return ""; const msg = `Hello ${b.name} team,\n\nI found you on Boot by Zeroing. I'm looking for: \nQuantity: \nNeeded by: \nDelivery to (city, country): \n\nCould you tell me your price, minimum order and how long it takes?\n\nThank you,\n`;
  return `<section><h2>For buyers</h2>${k.length ? `<ul class="srcs">${k.map((x) => `<li><a href="${esc(t[x])}" target="_blank" rel="noopener">${TNAMES[x]} ↗</a></li>`).join("")}</ul><p class="note">${TR.told?.[b.id] ? `Told to us by the brand, ${day(TR.told[b.id])}.` : `From the brand's own website, read ${day(TR.read)}.`} Prices and minimums are theirs to give.</p>` : ""}
<details class="enq"><summary>Write to them</summary><pre>${esc(msg)}</pre>${t.email ? `<p><a class="mailto" href="${esc(mailTo(b, t.email))}">Email ${esc(t.email)}</a></p>` : ""}${t.contact ? `<p><a href="${esc(t.contact)}" target="_blank" rel="noopener">${/instagram\.com/.test(t.contact) ? "Their Instagram" : "Open their contact page"} ↗</a></p>` : ""}<p class="note">Your message goes only to this brand. Boot doesn't collect it or pass it to anyone else.</p></details></section>`; };
const out = join(root, "app/brands");
if (existsSync(out)) rmSync(out, { recursive: true });
mkdirSync(out, { recursive: true });
const fit = (d, n) => { if (d.length <= n) return d; const k = d.slice(0, n + 1), e = k.lastIndexOf(". "); return e > n * 0.55 ? k.slice(0, e + 1) : k.slice(0, n - 1).replace(/[\s,;:–-]+\S*$/, "") + "…"; };   // search results cut near 158 letters
const page = (title, desc, url, body, { wide = false, ld = null } = {}) => `<!doctype html>
<html lang="en-IN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(fit(desc, 160))}"><link rel="canonical" href="${esc(url)}">
<meta name="theme-color" content="#f6f2ea"><link rel="icon" href="../icon-192.png"><link rel="stylesheet" href="../guides/guide.css"><link rel="stylesheet" href="../shell.css">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:image" content="https://zeroingnow.com/boot/art/og-100.jpg"><meta name="twitter:card" content="summary_large_image">${ld ? `<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, "\\u003c")}</script>` : ""}</head><body${wide ? ' class="wide"' : ""}>
${top("../", '<a class="all" href="./">All brands</a>')}<main>${body}</main>
<footer><p>Facts come from the public sources linked on each page. No brand pays to be listed, and the order is A to Z. <a href="https://zeroingnow.com/standards">Read the standard</a> · <a href="../#check">Is this your brand? Tell us what to fix</a> · <a href="https://zeroingnow.com/app/">Open the Zeroing app</a></p></footer>${tabs("../")}</body></html>`;

const HAS = new Set(JSON.parse(readFileSync(join(root, "app/catalog.json"), "utf8")).items.filter((i) => !i.gone).map((i) => i.brand)); // makers with things to look at in the app
const card = (b, w, sub = b.makes) => `<li><a href="${b.id}.html">${photo(b, 400)}<span class="w">${esc(w)}</span><b>${esc(b.name)}</b><span class="only">${esc(ONLY[b.id] || "")}</span><span class="m">${esc(sub)}</span></a></li>`;
for (const b of brands) {
  const url = SITE + b.id + ".html";
  const rows = [["Makes", b.makes], ["Where", place(b)], ["Started", b.founded], ["Founded by", b.founders.join(", ")], ["Craft or material", b.craft]];
  const seen = new Set();
  const src = (b.sources || []).filter((s) => !seen.has(s.href) && seen.add(s.href));
  const own = b.note ? `<section><h2>${OWNERS[b.name] ? "Who owns it now" : "Our connection"}</h2><p>${esc(b.note[0])}.${b.note[1] ? ` <a href="${esc(b.note[1])}" target="_blank" rel="noopener">Source ↗</a>` : ""}</p></section>` : "";
  const near = brands.filter((x) => x !== b && b.state && x.state === b.state), kin = brands.filter((x) => x !== b && x.category === b.category && !near.includes(x));
  const turn = (a) => { const k = brands.indexOf(b); return a.length ? [...a.slice(k % a.length), ...a.slice(0, k % a.length)] : a; }; // a different neighbour on every page, so nobody is always first
  const more = [...turn(near).slice(0, 3), ...turn(kin)].slice(0, 6);
  const body = `<article class="guide bpage">${photo(b, 1000, "bhero")}<p class="crumb"><span>${esc([b.category, place(b)].filter(Boolean).join(" · "))}</span></p><h1>${esc(b.name)}</h1>
<p class="bstory">${esc(ONLY[b.id] || b.makes)}</p>${b.story ? `<p class="bmore">${esc(b.story)}</p>` : ""}<div class="act"><a class="btn" href="${esc(b.url)}" target="_blank" rel="noopener">Visit their site ↗</a><button type="button" class="btn line fol" data-follow="${esc(b.name)}" aria-pressed="false">Follow ${esc(b.name)}</button>${HAS.has(b.name) ? `<a class="btn line" href="https://zeroingnow.com/app/#/m/${b.id}">See what they make</a>` : ""}</div><p class="note">You buy from the brand on its own site. Boot takes no cut.</p><script src="../prices.js" defer></script>
${b.items.length ? `<section><h2>What they make</h2><ul class="minis">${b.items.slice(0, 6).map((i) => miniCard(i, (c) => `../guides/${c.gid}.html`)).join("")}</ul></section>` : ""}
<section><h2>The basics</h2><dl class="kv">${rows.filter(([, v]) => v).map(([k, v]) => `<dt>${k}</dt><dd>${esc(v)}</dd>`).join("")}</dl>${rows.some(([, v]) => !v) ? `<p class="note">Not confirmed yet: ${rows.filter(([, v]) => !v).map(([k]) => ({ "Founded by": "founders", Started: "starting year", Where: "town" })[k] || k.toLowerCase()).join(", ")}.</p>` : ""}</section>${own}
${terms(b)}${buyers(b)}
<h2 style="margin-top:32px">Meet more makers</h2><ul class="blist">${more.map((x) => card(x, place(x))).join("")}</ul>
<details class="fold"><summary>Where these facts come from</summary><ul class="srcs">${src.map((s) => `<li><a href="${esc(s.href)}" target="_blank" rel="noopener">${esc(s.title)} ↗</a></li>`).join("")}</ul></details></article>`;
  const ld = { "@context": "https://schema.org", "@type": "Organization", name: b.name, url: b.url, description: b.makes };
  if (b.founded) ld.foundingDate = String(b.founded);
  if (b.founders.length) ld.founder = b.founders.map((n) => ({ "@type": "Person", name: n }));
  const desc = `${b.name}: ${b.makes}${place(b) ? `, from ${place(b)}` : ""}. Who is behind it, what it makes and where to buy direct.`;
  writeFileSync(join(out, b.id + ".html"), page(`${b.name}: who makes it, and where · Boot`, desc, url, body, { ld }));
}

const uniq = (a) => [...new Set(a.filter(Boolean))].sort();
const opts = (a) => a.map((x) => `<option>${esc(x)}</option>`).join("");
const cats = uniq(brands.map((b) => b.category)), states = uniq(brands.map((b) => b.state));
const WANT = [["", "Everyone"], ["z100", "The Zeroing 100"], ["bulk", "Takes bulk orders"], ["custom", "Makes to order"], ["abroad", "Ships abroad"], ["cod", "Cash on delivery"], ["women", "Women founders"], ["social", "Collectives"], ["indie", "Independent"]];
const index = `${hero("../", 1, "Who made it?", `${brands.length} Indian makers and brands. What they make, where, and the people behind them.`)}
<form class="bf" id="bf" role="search"><input type="search" id="bq" placeholder="Search a brand, craft or city" aria-label="Search brands" autocomplete="off">
<select id="bc" aria-label="Kind"><option value="">Every kind</option>${opts(cats)}</select><select id="bs" aria-label="State"><option value="">Every state</option>${opts(states)}</select></form>
<div class="rail" role="group" aria-label="What you need">${WANT.map(([v, n]) => `<button type="button" data-want="${v}" aria-pressed="${v === ""}">${n}</button>`).join("")}</div>
<div class="brow"><p class="bcount" id="bn" role="status">${brands.length} brands</p><button type="button" id="any">Surprise me</button></div>
<ul class="blist" id="bl">${brands.map((b) => `<li data-c="${esc(b.category)}" data-s="${esc(b.state || "")}" data-w="${[b.women && "women", b.social && "social", !OWNERS[b.name] && "indie", passes(b) && "z100", TERMS.items[b.id]?.cod && "cod", ...Object.keys(TNAMES).filter((x) => trade(b)[x])].filter(Boolean).join(" ")}"><a href="${b.id}.html">${photo(b, 400)}<span class="w">${esc([b.category, place(b)].filter(Boolean).join(" · "))}</span><b>${esc(b.name)}</b><span class="only">${esc(ONLY[b.id] || "")}</span><span class="m">${esc(b.makes)}</span>${OWNERS[b.name] ? `<span class="o">${esc(b.note[0])}</span>` : ""}</a></li>`).join("\n")}</ul>
<button type="button" class="btn" id="mb" hidden>Show more</button>
<p class="lede" id="bnone" hidden>No brand matches yet. Try a wider search, or <a href="../#find">suggest one</a>.</p>
<script>(function(){var g=function(i){return document.getElementById(i)},L=[].slice.call(document.querySelectorAll("#bl li"));var W="",M=24;function f(e){if(e!==1)M=24;var q=g("bq").value.trim().toLowerCase(),c=g("bc").value,s=g("bs").value,w=W,n=0;L.forEach(function(l){var ok=(!q||l.textContent.toLowerCase().indexOf(q)>-1)&&(!c||l.dataset.c===c)&&(!s||l.dataset.s===s)&&(!w||(" "+l.dataset.w+" ").indexOf(" "+w+" ")>-1);if(ok)n++;l.hidden=!ok||n>M});g("mb").hidden=n<=M;g("bn").textContent=n+(n===1?" brand":" brands");g("bnone").hidden=n>0}g("bf").addEventListener("input",f);document.querySelectorAll("[data-want]").forEach(function(b){b.addEventListener("click",function(){W=b.dataset.want;document.querySelectorAll("[data-want]").forEach(function(x){x.setAttribute("aria-pressed",x===b)});f()})});g("mb").addEventListener("click",function(){M+=24;f(1)});g("any").addEventListener("click",function(){var v=L.filter(function(l){return !l.hidden});if(v.length)location.href=v[Math.floor(Math.random()*v.length)].querySelector("a").href});g("bf").addEventListener("submit",function(e){e.preventDefault()});var u=(location.search.match(/[?&]want=(\\w+)/)||[])[1],h=u&&document.querySelector('[data-want="'+u+'"]');if(h)h.click();else f()})()</script>`;
writeFileSync(join(out, "index.html"), page(`Homegrown Indian brands list: ${brands.length} names, A to Z · Boot`, `${brands.length} Indian brands: what each makes, where it is from, who founded it and who owns it now. Buy direct from each brand.`, SITE, index, { wide: true, ld: { "@context": "https://schema.org", "@type": "CollectionPage", name: "Indian brands, A to Z", url: SITE, inLanguage: "en-IN", publisher: { "@type": "Organization", name: "Zeroing", url: "https://zeroingnow.com/" } } }));
const Z = brands.filter(passes), kinds = uniq(Z.map((b) => b.category));
const zpage = `${hero("../", 4, "Made by name.", `The Zeroing 100${Z.length < 100 ? `: ${Z.length} so far` : ""}. Indian makers of craft, clothing, food, art and experiences.`)}
<div class="know"><div><b id="kn">How many do you know?</b><span id="ks">Tap ✓ on each one you've heard of</span></div><button type="button" class="btn" id="kshare" hidden>Share</button></div>
<nav class="rail" aria-label="Kinds">${kinds.map((k) => `<a href="#${slug(k)}">${icon(k, 18)} ${esc(k)}</a>`).join("")}</nav>
${kinds.map((k) => `<section class="zsec" id="${slug(k)}"><h2>${esc(k)}</h2><ul class="blist">${Z.filter((b) => b.category === k).map((b) => card(b, place(b), b.craft).replace("<li>", `<li class="zl"><button type="button" class="kn" data-k="${b.id}" aria-pressed="false" aria-label="I know ${esc(b.name)}">✓</button>`)).join("")}</ul></section>`).join("\n")}
<section><h2>What they share</h2><ul class="six"><li>Independently owned</li><li>A named founder</li><li>A place it calls home</li><li>A craft or material of its own</li><li>A story we could trace</li><li>Noticed by others too</li></ul><p class="note">In A to Z order within each kind, and free to be listed. Checked from public sources, last reviewed on 23 December 2026. Details can change: <a href="../#check">send a correction</a>. Brands with a business connection to Zeroing are not eligible.</p></section>
<section class="out"><h2>Who should be next?</h2><p>Tell us about a maker who belongs here.</p><a class="btn" href="../#find">Suggest a brand</a></section>
<script>(function(){var K="boot:know",S;try{S=JSON.parse(localStorage.getItem(K))||[]}catch(e){S=[]}var B=[].slice.call(document.querySelectorAll(".kn")),T=B.length,n=document.getElementById("kn"),s=document.getElementById("ks"),h=document.getElementById("kshare");function d(){var c=0;B.forEach(function(b){var y=S.indexOf(b.dataset.k)>-1;b.setAttribute("aria-pressed",y);if(y)c++});h.hidden=!c;if(c){n.textContent="You know "+c+" of "+T;s.textContent=c<10?"Plenty left to meet":c<40?"You've been paying attention":"You could teach this list"}else{n.textContent="How many do you know?";s.textContent="Tap \u2713 on each one you've heard of"}return c}B.forEach(function(b){b.addEventListener("click",function(){var i=S.indexOf(b.dataset.k);if(i>-1)S.splice(i,1);else S.push(b.dataset.k);try{localStorage.setItem(K,JSON.stringify(S))}catch(e){}d()})});h.addEventListener("click",function(){var c=d(),t="I know "+c+" of these "+T+" Indian makers. How many do you know?",u="https://zeroingnow.com/boot/brands/100.html";if(navigator.share)navigator.share({text:t,url:u}).catch(function(){});else window.open("https://wa.me/?text="+encodeURIComponent(t+" "+u),"_blank","noopener")});d()})()</script>`;
writeFileSync(join(out, "100.html"), page("The Zeroing 100: Indian makers with a name, a place and a craft", `${Z.length} Indian brands in craft, clothing, food, art and experiences, checked from public sources against six stated tests. No ranking, no fee.`, SITE + "100.html", zpage, { wide: true, ld: { "@context": "https://schema.org", "@type": "ItemList", name: "The Zeroing 100: Made by Name", itemListOrder: "https://schema.org/ItemListUnordered", numberOfItems: Z.length, itemListElement: Z.map((b, i) => ({ "@type": "ListItem", position: i + 1, name: b.name, url: SITE + b.id + ".html" })) } }));
writeFileSync(join(out, "brands.json"), JSON.stringify({ note: "Free to use with credit to Boot by Zeroing (zeroingnow.com/boot/brands). Every fact has a public source on the brand's page.", brands: brands.map((b) => ({ name: b.name, id: b.id, url: b.url, category: b.category, place: place(b), founded: b.founded, founders: b.founders, makes: b.makes, craft: b.craft, only: ONLY[b.id], photo: PICS[b.id], story: b.story, z100: passes(b) || undefined, trade: Object.keys(TNAMES).filter((x) => trade(b)[x]), email: trade(b).email, owner: OWNERS[b.name]?.[0], linked: LINKED[b.name], sources: [...new Set((b.sources || []).map((s) => s.href))] })) }));
writeFileSync(join(out, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${["", "100.html", ...brands.map((b) => b.id + ".html")].map((u) => `<url><loc>${SITE}${u}</loc></url>`).join("\n")}\n</urlset>\n`);
console.log(`all six tests: ${brands.filter(passes).length}`); for (const b of brands) if (!OWNERS[b.name] && !LINKED[b.name] && !passes(b)) console.log("  not yet:", b.name, "→", missing(b).join("; "));
console.log(`brands: ${brands.length} pages (${brands.filter((b) => !OWNERS[b.name] && !LINKED[b.name]).length} eligible for the Zeroing 100), ${states.length} states`);
{ const f = join(root, "app/index.html"), h = readFileSync(f, "utf8"); writeFileSync(f, h.replace(/(id="dirn">)\d+( Indian brands)/, `$1${brands.length}$2`)); } // Boot's front page says how many there are
