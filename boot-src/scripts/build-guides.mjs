// Builds a static, crawlable guide page for every catalogue item into app/guides/, from app/catalog.json only.
// Run: node scripts/build-guides.mjs   (the pages ship with the app to zeroingnow.com/boot/guides/)
import { createRequire } from "node:module";
import { readFileSync, writeFileSync, mkdirSync, rmSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { top, tabs, hero } from "./shell.mjs";
const require = createRequire(import.meta.url);
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const core = require(join(root, "app/guides-core.js"));
const { esc, guideModel, guideHtml, assignIds, icon, rupees } = core;

const SITE = "https://zeroingnow.com/boot/guides/";
const ONLY = Object.fromEntries(readFileSync(new URL("../research/usp.txt", import.meta.url), "utf8").trim().split("\n").map((l) => l.split("|"))); // one line for each maker
const catalog = assignIds(JSON.parse(readFileSync(join(root, "app/catalog.json"), "utf8")).items);
const out = join(root, "app/guides");
if (existsSync(out)) rmSync(out, { recursive: true });
mkdirSync(out, { recursive: true });

const head = (title, desc, canonical, extra = "") => `<!doctype html>
<html lang="en-IN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(desc)}"><link rel="canonical" href="${esc(canonical)}">
<meta name="theme-color" content="#f7f4ee"><link rel="icon" href="../icon-192.png"><link rel="stylesheet" href="guide.css"><link rel="stylesheet" href="../shell.css"><link rel="stylesheet" href="../reviews.css">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}">${/og:image/.test(extra) ? "" : `<meta property="og:image" content="https://zeroingnow.com/boot/art/og-boot.jpg"><meta name="twitter:card" content="summary_large_image">`}${extra}</head><body>
${top("../", '<a class="all" href="./">All guides</a>')}<main>`;
const foot = `</main><footer><p>Boot reads public pages and quotes them. A guide is not a verdict on a brand. <a href="https://zeroingnow.com/standards">Read the standard</a> · <a href="../#find">Open Boot</a></p></footer>${tabs("../")}</body></html>\n`;

const link = (c) => `./${c.gid}.html`;
for (const it of catalog) {
  const m = guideModel(it, catalog);
  const live = `<a class="btn line" href="../?url=${encodeURIComponent(it.url)}#product">Read the page for me</a>`;
  const ld = { "@context": "https://schema.org", "@type": "Product", name: it.name, brand: { "@type": "Brand", name: it.brand }, category: it.category, url: SITE + it.gid + ".html" };
  if (it.why) ld.description = it.why;
  if (it.price != null) ld.offers = { "@type": "Offer", price: String(it.price), priceCurrency: "INR", url: it.url };
  const desc = `${it.name} by ${it.brand}${it.price != null ? `, ${rupees(it.price)}` : ""}: what it is, who makes it, the price, what to check on the label and questions to ask. Plus similar picks from other Indian brands.`;
  const extra = `<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, "\\u003c")}</script>`;
  writeFileSync(join(out, it.gid + ".html"), head(`${it.name} by ${it.brand} · Boot guide`, desc, SITE + it.gid + ".html", extra) + guideHtml(m, { link, live }).replace(/<p class="by">.*?<\/p>/, (x) => x + (ONLY[core.slug(it.brand)] ? `<p class="only">${esc(ONLY[core.slug(it.brand)])}</p>` : "")) + `<section class="prb" data-price-record="${esc(it.url)}" hidden></section><script src="../prices.js" defer></script><section class="rv" data-reviews="guide:${it.gid}" data-cat="${esc(it.category)}"></section><script src="../config.js"></script><script src="../reviews.js" defer></script>` + foot);
}

// The index: every guide, grouped by category, with the category's icon.
const cats = [...new Set(catalog.map((i) => i.category))];
const index = cats.map((c) => {
  const items = catalog.filter((i) => i.category === c && !i.gone).sort((a, b) => a.brand.localeCompare(b.brand) || a.name.localeCompare(b.name));
  const at = {}; for (const i of items) i.turn = at[i.brand] = (at[i.brand] || 0) + 1; items.sort((a, b) => a.turn - b.turn || a.brand.localeCompare(b.brand)); // one from each maker, then round again
  return `<section class="rs" id="${esc(core.slug(c))}"><h2>${icon(c)} ${esc(c)} <small>${items.length}</small>${items.length > 12 ? `<button type="button" class="all" aria-expanded="false" aria-label="See all: ${esc(c)}">See all</button>` : ""}</h2><ul class="minis">${items.map((i) => core.miniCard(i, link)).join("")}</ul></section>`;
}).join("\n");
// two different counts: every brand we have read about, and the products still on sale today
const MAKERS = JSON.parse(readFileSync(join(root, "app/brands/brands.json"), "utf8")).brands.length, LIVE = catalog.filter((i) => !i.gone).length;
writeFileSync(join(out, "index.html"), head("Guides to things made in India, with prices · Boot", `Plain guides to ${LIVE} things from Indian makers: what each one is, who makes it, today's price, what the label should show, and what to ask.`, SITE, `<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@type": "CollectionPage", name: "Product guides", url: SITE, inLanguage: "en-IN", publisher: { "@type": "Organization", name: "Zeroing", url: "https://zeroingnow.com/" } })}</script>`) +
  `${hero("../", 3, "Good things, explained.", `${MAKERS} Indian brands to explore, and ${LIVE} of their products explained: what each is, today's price and what to ask.`)}
<form class="bf" id="gf" role="search"><input type="search" id="gq" placeholder="Search a product or brand" aria-label="Search guides" autocomplete="off"></form>
<nav class="rail" aria-label="Kinds">${cats.map((c) => `<a href="#${esc(core.slug(c))}">${icon(c, 18)} ${esc(c)}</a>`).join("")}</nav><p class="lede" id="gn" role="status" hidden></p>
<script>addEventListener("DOMContentLoaded",function(){var q=document.getElementById("gq"),n=document.getElementById("gn"),S=[].slice.call(document.querySelectorAll("main>section"));function f(){var w=q.value.toLowerCase().split(/\\s+/).filter(Boolean),t=0;S.forEach(function(s){var k=0;[].forEach.call(s.querySelectorAll("li"),function(l){var x=l.textContent.toLowerCase(),ok=w.every(function(a){return x.indexOf(a.replace(/s$/,""))>-1});l.hidden=!ok;if(ok)k++});s.hidden=!k;s.classList.toggle("open",!!w.length||s.dataset.o==="1");t+=k});n.hidden=!w.length;n.innerHTML=t?t+(t===1?" thing":" things"):'Nothing here by that name. <a href="../#find">Search all of Boot</a>'}q.addEventListener("input",f);S.forEach(function(s){var b=s.querySelector(".all");if(b)b.addEventListener("click",function(){var o=s.dataset.o!=="1";s.dataset.o=o?"1":"";s.classList.toggle("open",o);b.textContent=o?"See less":"See all";b.setAttribute("aria-expanded",o);if(!o)s.scrollIntoView({block:"start"})})});document.getElementById("gf").addEventListener("submit",function(e){e.preventDefault()})})</script>${index}` + foot);

writeFileSync(join(out, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n<url><loc>${SITE}</loc></url>\n${["", "help.html", "twelve.html", "look.html", "sale.html", "how.html", "creators.html", "workshops.html", "connect.html", "shopify.html"].map((u) => `<url><loc>https://zeroingnow.com/boot/${u}</loc></url>`).join("\n")}\n${catalog.map((i) => `<url><loc>${SITE}${i.gid}.html</loc>${i.seen ? `<lastmod>${i.seen}</lastmod>` : ""}</url>`).join("\n")}\n</urlset>\n`);
// The website's row of things (zeroingnow.com, things.js): one thing from every maker who passes the six tests or works with Zeroing, plus everything from the brands that work with us.
{
  const mk = new Map(JSON.parse(readFileSync(join(root, "app/brands/brands.json"), "utf8")).brands.map((b) => [b.name, b])), live = catalog.filter((i) => !i.gone && i.image && mk.get(i.brand)?.only), take = (i) => { const b = mk.get(i.brand); return [i.gid, i.name.split(" · ")[0], b.id, i.brand, (b.place || "").split(",")[0], b.only, core.small(i.image, 480)]; };
  const best = (l) => [...l].sort((a, b) => (b.tags || []).includes("gift") - (a.tags || []).includes("gift") || (b.gold?.[0] || 0) - (a.gold?.[0] || 0) || a.name.localeCompare(b.name))[0], by = {};
  for (const i of live) (by[i.brand] ||= []).push(i);
  const makers = Object.values(by).filter((l) => { const b = mk.get(l[0].brand); return b.z100 || b.linked || l[0].zeroing; }).map((l) => take(best(l)));
  writeFileSync(join(root, "app/things.json"), JSON.stringify({ live: LIVE, makers, ours: live.filter((i) => i.zeroing).map(take) }));
}
writeFileSync(join(out, "guide.css"), readFileSync(join(root, "scripts/guide.css"), "utf8"));
console.log(`guides: ${catalog.length} pages + index + sitemap`);
