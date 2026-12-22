// Builds the brand directory (app/brands/) from research/brands/*.json and the catalogue.
// Run after build-guides: node scripts/build-brands.mjs. Order is A to Z: no brand can buy or earn a place.
import { createRequire } from "node:module";
import { readFileSync, writeFileSync, mkdirSync, rmSync, existsSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const { esc, slug, assignIds, miniCard, icon, OWNERS, LINKED } = require(join(root, "app/guides-core.js"));
const SITE = "https://zeroingnow.com/boot/brands/";
const dir = join(root, "research/brands");
const hold = new Map(JSON.parse(readFileSync(join(root, "research/held.json"), "utf8")).map((h) => [h.name, h.why]));
const catalog = assignIds(JSON.parse(readFileSync(join(root, "app/catalog.json"), "utf8")).items);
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
const TESTS = { "independent": (b) => !OWNERS[b.name] && !LINKED[b.name], "people named": (b) => b.founders.length > 0, "a place": (b) => !!(b.city || b.state),
  "a craft, material or skill named": (b) => !!b.craft, "a story with a source": (b) => !!b.story && (b.sources || []).some((s) => /story/.test(s.fact)), "someone other than the brand has written about it": (b) => !has(b, /brand source only/i) };
const passes = (b) => Object.values(TESTS).every((t) => t(b)), missing = (b) => Object.entries(TESTS).filter(([, t]) => !t(b)).map(([n]) => n);
const place = (b) => [b.city, b.state].filter((x, i, a) => x && a.indexOf(x) === i).join(", ");

const TR = JSON.parse(readFileSync(join(root, "research/trade.json"), "utf8")), trade = (b) => TR.items[b.id] || {};
const TNAMES = { bulk: "Bulk, wholesale or corporate orders", custom: "Custom or made-to-order work", abroad: "Ships outside India" };
const day = (d) => new Date(d + "T00:00:00Z").toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
const buyers = (b) => { const t = trade(b), k = Object.keys(TNAMES).filter((x) => t[x]); if (!k.length && !t.contact) return ""; const msg = `Hello ${b.name} team,\n\nI found you on Boot by Zeroing. I'm looking for: \nQuantity: \nNeeded by: \nDelivery to (city, country): \n\nCould you tell me your price, minimum order and how long it takes?\n\nThank you,\n`;
  return `<section><h2>For buyers</h2>${k.length ? `<ul class="srcs">${k.map((x) => `<li><a href="${esc(t[x])}" target="_blank" rel="noopener">${TNAMES[x]} ↗</a></li>`).join("")}</ul><p class="note">From the brand's own website, read ${day(TR.read)}. Prices and minimums are theirs to give.</p>` : ""}
<details class="enq"><summary>Write to them</summary><pre>${esc(msg)}</pre>${t.contact ? `<p><a href="${esc(t.contact)}" target="_blank" rel="noopener">Open their contact page ↗</a></p>` : ""}<p class="note">Your message goes only to this brand. Boot doesn't collect it or pass it to anyone else.</p></details></section>`; };
const out = join(root, "app/brands");
if (existsSync(out)) rmSync(out, { recursive: true });
mkdirSync(out, { recursive: true });
const page = (title, desc, url, body, { wide = false, ld = null } = {}) => `<!doctype html>
<html lang="en-IN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(desc)}"><link rel="canonical" href="${esc(url)}">
<meta name="theme-color" content="#f6f2ea"><link rel="icon" href="../icon-192.png"><link rel="stylesheet" href="../guides/guide.css">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}">${ld ? `<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, "\\u003c")}</script>` : ""}</head><body${wide ? ' class="wide"' : ""}>
<header class="top"><a class="mark" href="../#find" aria-label="Boot, home">boot<i></i></a><a class="all" href="./">All brands</a></header><main>${body}</main>
<footer><p>Facts come from the public sources linked on each page. No brand pays to be listed, and the order is A to Z. <a href="https://zeroingnow.com/standards">Read the standard</a> · <a href="../#check">Is this your brand? Tell us what to fix</a></p></footer></body></html>`;

for (const b of brands) {
  const url = SITE + b.id + ".html";
  const rows = [["Makes", b.makes], ["Where", place(b)], ["Started", b.founded], ["Founded by", b.founders.join(", ")], ["Craft or material", b.craft]];
  const seen = new Set();
  const src = (b.sources || []).filter((s) => !seen.has(s.href) && seen.add(s.href));
  const own = b.note ? `<section><h2>${OWNERS[b.name] ? "Who owns it now" : "Our connection"}</h2><p>${esc(b.note[0])}.${b.note[1] ? ` <a href="${esc(b.note[1])}" target="_blank" rel="noopener">Source ↗</a>` : ""}</p></section>` : "";
  const body = `<article class="guide bpage"><p class="crumb">${icon(b.category, 16)} <span>${esc(b.category)}</span></p><h1>${esc(b.name)}</h1>
${b.story ? `<p class="bstory">${esc(b.story)}</p>` : ""}<button type="button" class="fol" data-follow="${esc(b.name)}" aria-pressed="false">Follow ${esc(b.name)}</button><script src="../prices.js" defer></script>
<section><h2>The basics</h2><dl class="kv">${rows.filter(([, v]) => v).map(([k, v]) => `<dt>${k}</dt><dd>${esc(v)}</dd>`).join("")}</dl>${rows.some(([, v]) => !v) ? `<p class="note">Not confirmed yet: ${rows.filter(([, v]) => !v).map(([k]) => ({ "Founded by": "founders", Started: "starting year", Where: "town" })[k] || k.toLowerCase()).join(", ")}.</p>` : ""}</section>${own}
<section class="out"><a class="btn" href="${esc(b.url)}" target="_blank" rel="noopener">Visit ${esc(b.name)} ↗</a><p class="note">You buy from the brand on its own site. Boot takes no cut.</p></section>
${b.items.length ? `<section><h2>On Boot</h2><ul class="minis">${b.items.slice(0, 6).map((i) => miniCard(i, (c) => `../guides/${c.gid}.html`)).join("")}</ul></section>` : ""}
${buyers(b)}
<section><h2>Where these facts come from</h2><ul class="srcs">${src.map((s) => `<li><a href="${esc(s.href)}" target="_blank" rel="noopener">${esc(s.title)} ↗</a></li>`).join("")}</ul></section></article>`;
  const ld = { "@context": "https://schema.org", "@type": "Organization", name: b.name, url: b.url, description: b.makes };
  if (b.founded) ld.foundingDate = String(b.founded);
  if (b.founders.length) ld.founder = b.founders.map((n) => ({ "@type": "Person", name: n }));
  const desc = `${b.name}: ${b.makes}${place(b) ? `, from ${place(b)}` : ""}. Who is behind it, what it makes and where to buy direct.`;
  writeFileSync(join(out, b.id + ".html"), page(`${b.name}: who makes it, and where · Boot`, desc, url, body, { ld }));
}

const uniq = (a) => [...new Set(a.filter(Boolean))].sort();
const opts = (a) => a.map((x) => `<option>${esc(x)}</option>`).join("");
const cats = uniq(brands.map((b) => b.category)), states = uniq(brands.map((b) => b.state));
const index = `<h1>Indian brands, A to Z</h1><p class="lede">${brands.length} Indian brands: what they make, where, and who is behind them. If a bigger company owns one now, we say so. Buyers can see who takes bulk orders, who makes to order and who ships abroad. <a href="100.html">See the Zeroing 100</a></p>
<form class="bf" id="bf" role="search"><input type="search" id="bq" placeholder="Search a brand, craft or city" aria-label="Search brands" autocomplete="off">
<select id="bc" aria-label="Kind"><option value="">Every kind</option>${opts(cats)}</select><select id="bs" aria-label="State"><option value="">Every state</option>${opts(states)}</select>
<select id="bw" aria-label="What you need"><option value="">All brands</option><option value="z100">The Zeroing 100</option><option value="bulk">Takes bulk orders</option><option value="custom">Makes to order</option><option value="abroad">Ships outside India</option><option value="women">Women among the founders</option><option value="social">Collectives and social enterprises</option><option value="indie">Not owned by a bigger company</option></select></form>
<p class="bcount" id="bn" role="status">${brands.length} brands</p>
<ul class="blist" id="bl">${brands.map((b) => `<li data-c="${esc(b.category)}" data-s="${esc(b.state || "")}" data-w="${[b.women && "women", b.social && "social", !OWNERS[b.name] && "indie", passes(b) && "z100", ...Object.keys(TNAMES).filter((x) => trade(b)[x])].filter(Boolean).join(" ")}"><a href="${b.id}.html"><span class="w">${esc([b.category, place(b)].filter(Boolean).join(" · "))}</span><b>${esc(b.name)}</b><span class="m">${esc(b.makes)}</span>${b.note ? `<span class="o">${esc(b.note[0])}</span>` : ""}</a></li>`).join("\n")}</ul>
<p class="lede" id="bnone" hidden>No brand matches yet. Try a wider search, or <a href="../#find">suggest one</a>.</p>
<script>(function(){var g=function(i){return document.getElementById(i)},L=[].slice.call(document.querySelectorAll("#bl li"));function f(){var q=g("bq").value.trim().toLowerCase(),c=g("bc").value,s=g("bs").value,w=g("bw").value,n=0;L.forEach(function(l){var ok=(!q||l.textContent.toLowerCase().indexOf(q)>-1)&&(!c||l.dataset.c===c)&&(!s||l.dataset.s===s)&&(!w||(" "+l.dataset.w+" ").indexOf(" "+w+" ")>-1);l.hidden=!ok;if(ok)n++});g("bn").textContent=n+(n===1?" brand":" brands");g("bnone").hidden=n>0}g("bf").addEventListener("input",f);g("bf").addEventListener("submit",function(e){e.preventDefault()});f()})()</script>`;
writeFileSync(join(out, "index.html"), page("Indian brands, A to Z · Boot by Zeroing", `${brands.length} Indian brands: what each makes, where it is from, who founded it and who owns it now. Buy direct from each brand.`, SITE, index, { wide: true }));
const Z = brands.filter(passes), kinds = uniq(Z.map((b) => b.category));
const zpage = `<h1>The Zeroing 100: Made by Name</h1><p class="lede">${Z.length < 100 ? `${Z.length} so far, on the way to 100. ` : ""}Indian makers of craft, clothing, food, art and experiences, each with a named person, a place and a craft or material.</p>
<section><h2>How a brand gets in</h2><p>All six must be true. There is no score, no ranking and no fee.</p><ol><li>No bigger company owns it.</li><li>The people behind it are named.</li><li>We know where it is based.</li><li>It names the craft, material or skill it works with.</li><li>It has a story about the work, with a source.</li><li>Someone other than the brand has written about it.</li></ol><p class="note">Checked from public sources in December 2026. We haven't visited the workshops, and ownership can change. When we checked again on 23 December, we took ten names off: six belong to larger companies, and four had no named founder we could confirm. If we have something wrong, <a href="../#check">tell us</a> and we will fix it. Brands connected to Zeroing are left out, so Indso, Ampor and Vedi Kade are not on this list. First list: December 2026.</p></section>
${kinds.map((k) => `<section><h2>${esc(k)}</h2><ul class="blist">${Z.filter((b) => b.category === k).map((b) => `<li><a href="${b.id}.html"><span class="w">${esc(place(b))}</span><b>${esc(b.name)}</b><span class="m">${esc(b.craft)}</span></a></li>`).join("")}</ul></section>`).join("\n")}
<section class="out"><h2>Who did we miss?</h2><p>Tell us about a maker who passes all six.</p><a class="btn" href="../#find">Suggest a brand</a></section>`;
writeFileSync(join(out, "100.html"), page("The Zeroing 100: Indian makers with a name, a place and a craft", `${Z.length} Indian brands in craft, clothing, food, art and experiences, checked from public sources against six stated tests. No ranking, no fee.`, SITE + "100.html", zpage, { wide: true, ld: { "@context": "https://schema.org", "@type": "ItemList", name: "The Zeroing 100: Made by Name", itemListOrder: "https://schema.org/ItemListUnordered", numberOfItems: Z.length, itemListElement: Z.map((b, i) => ({ "@type": "ListItem", position: i + 1, name: b.name, url: SITE + b.id + ".html" })) } }));
writeFileSync(join(out, "brands.json"), JSON.stringify({ note: "Free to use with credit to Boot by Zeroing (zeroingnow.com/boot/brands). Every fact has a public source on the brand's page.", brands: brands.map((b) => ({ name: b.name, id: b.id, url: b.url, category: b.category, place: place(b), founded: b.founded, founders: b.founders, makes: b.makes, craft: b.craft, story: b.story, z100: passes(b) || undefined, trade: Object.keys(TNAMES).filter((x) => trade(b)[x]), owner: OWNERS[b.name]?.[0], linked: LINKED[b.name], sources: [...new Set((b.sources || []).map((s) => s.href))] })) }));
writeFileSync(join(out, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${["", "100.html", ...brands.map((b) => b.id + ".html")].map((u) => `<url><loc>${SITE}${u}</loc></url>`).join("\n")}\n</urlset>\n`);
console.log(`all six tests: ${brands.filter(passes).length}`); for (const b of brands) if (!OWNERS[b.name] && !LINKED[b.name] && !passes(b)) console.log("  not yet:", b.name, "→", missing(b).join("; "));
console.log(`brands: ${brands.length} pages (${brands.filter((b) => !OWNERS[b.name] && !LINKED[b.name]).length} eligible for the Zeroing 100), ${states.length} states`);
