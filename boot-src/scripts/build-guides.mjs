// Builds a static, crawlable guide page for every catalogue item into app/guides/, from app/catalog.json only.
// Run: node scripts/build-guides.mjs   (the pages ship with the app to zeroingnow.com/boot/guides/)
import { createRequire } from "node:module";
import { readFileSync, writeFileSync, mkdirSync, rmSync, existsSync, readdirSync } from "node:fs";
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
  let extraImg = ""; const ld = { "@context": "https://schema.org", "@type": "Product", name: it.name, brand: { "@type": "Brand", name: it.brand }, category: it.category, url: SITE + it.gid + ".html" };
  const im = core.small(it.image, 1200); if (im && !/logo|favicon|placeholder|no-?image/i.test(im)) { ld.image = im; extraImg = `<meta property="og:image" content="${esc(im)}"><meta name="twitter:card" content="summary_large_image">`; } // the shop's own picture, so image search and link previews show the thing
  if (it.why) ld.description = it.why;
  if (it.price != null) ld.offers = { "@type": "Offer", price: String(it.price), priceCurrency: "INR", url: it.url, seller: { "@type": "Organization", name: it.brand }, itemCondition: "https://schema.org/NewCondition", ...(it.out ? { availability: "https://schema.org/OutOfStock" } : {}) };
  const desc = `${it.name} by ${it.brand}${it.price != null ? `, ${rupees(it.price)}` : ""}: what it is, who makes it, the price, what to check on the label and questions to ask. Plus similar picks from other Indian brands.`;
  const extra = `<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, "\\u003c")}</script>${extraImg}`;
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
// Pages for what people type into a search engine. Each lists real things with the reason beside each one, and is made only when there is enough to show.
{
  const { createRequire } = await import("node:module"), need = createRequire(import.meta.url), why = need("../app/why.js"), Sh = need("../app/shelves.js"), dir = join(root, "app/search"), URLS = "https://zeroingnow.com/boot/search/"; rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true });
  const KINDS = [["sustainable", "Sustainable", "sustainable", "“Sustainable” is easy to write and hard to check. So we list only things whose page says what it does: made by hand, made from waste, natural dyes, or something else you can ask about."], ["handmade", "Handmade", "handmade", "Every thing here says on its page that it was made by hand."], ["organic", "Organic", "organic", "Every thing here says “organic” on its page. Ask the maker which certificate they hold."], ["upcycled", "Upcycled and recycled", "upcycled", "Made from cloth, paper, flowers or other things that were on their way out."], ["healthy", "Healthier", "healthy", "We can't tell you what is healthy for you. These pages list everything inside, or say what is left out."], ["no-added-sugar", "No added sugar:", "no added sugar", "The pages say no sugar was added. Check the label for jaggery, dates or honey."], ["millet", "Millet and whole grain", null, "Ragi, jowar, bajra, amaranth and other whole grains."], ["vegan", "Vegan", "vegan", "The maker's page says it is vegan."], ["natural-dye", "Naturally dyed", "natural dye", "Coloured with plants and minerals, says the page."], ["new", "New", "new", "Added to our shelves in the last two months."]];
  const live = catalog.filter((i) => !i.gone && !i.out), pages = [], low = (t) => t[0].toLowerCase() + t.slice(1), idx = {};
  for (const [id, word, q, say] of KINDS) { const W = q ? why.want(q) : { fit: (i) => why.of(i).some(([x]) => x === "grain"), n: () => 1, say: () => why.BY.grain.en, quote: (i) => why.of(i).find(([x]) => x === "grain")?.[1] || "" }, all = live.filter(W.fit).sort((a, b) => W.n(b) - W.n(a) || core.mix(a.url, 11) - core.mix(b.url, 11));
    const cuts = [["", "things", all], ["gifts", "gifts", all.filter((i) => i.tags.includes("gift") && !/Pets|Cleaning/.test(i.category))], ...Sh.DEPTS.map((d) => [d.id, low(d.name), all.filter((i) => Sh.shelfOf(i)[0] === d.id)])];
    for (const [k, noun, l] of cuts) if (l.length >= 6 && new Set(l.map((i) => i.brand)).size >= 3) (idx[id] ||= []).push({ id, k, word, noun, l, say, W, q, slug: k ? `${id}-${k}` : id }); }
  const every = Object.values(idx).flat(), name = (p) => `${p.word} ${p.noun}`, spread = (l) => { const n = {}; return l.map((i, x) => [(n[i.brand] = (n[i.brand] || 0) + 1), x, i]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map((x) => x[2]); };
  for (const p of every) { const l = spread(p.l).slice(0, 60), makers = new Set(p.l.map((i) => i.brand)).size, url = URLS + p.slug + ".html", near = [...idx[p.id].filter((x) => x !== p), ...every.filter((x) => x.k === p.k && x.id !== p.id)].slice(0, 12), prices = p.l.map((i) => i.price).filter(Boolean).sort((a, b) => a - b), t = `${name(p)} made in India, and why each is here`, ask = [p.q || "millet", p.k === "gifts" ? "gift" : ""].filter(Boolean).join(" ");
    const ld = [{ "@context": "https://schema.org", "@type": "CollectionPage", name: t, url, inLanguage: "en-IN", description: p.say, mainEntity: { "@type": "ItemList", numberOfItems: l.length, itemListElement: l.map((i, n) => ({ "@type": "ListItem", position: n + 1, name: i.name, url: SITE + i.gid + ".html" })) } }, { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [["Boot", "https://zeroingnow.com/boot/"], ["Search", URLS], [name(p), url]].map(([n, u], k) => ({ "@type": "ListItem", position: k + 1, name: n, item: u })) }];
    writeFileSync(join(dir, p.slug + ".html"), head(`${t} · Boot`.length > 66 ? `${name(p)} made in India · Boot` : `${t} · Boot`, `${p.l.length} ${low(name(p))} from ${makers} Indian makers${prices.length > 1 ? `, ${rupees(prices[0])} to ${rupees(prices.at(-1))}` : ""}. Each one shows the reason it is here, in the maker's own words where we have them.`, url, ld.map((x) => `<script type="application/ld+json">${JSON.stringify(x).replace(/</g, "\\u003c")}</script>`).join("")) +
      `<h1>${esc(name(p))}, made in India</h1><p class="lede">${esc(p.say)}</p><form class="bf" action="../" method="get" role="search"><input type="search" name="q" value="${esc(ask)}" aria-label="Search Boot" autocomplete="off"></form><p class="note">${p.l.length} things from ${makers} makers. <a href="https://wa.me/?text=${encodeURIComponent(`${name(p)} made in India, with the reason beside each one: ${url}`)}" rel="noopener">Share this list</a></p><ul class="minis whys">${l.map((i) => `<li><a class="mini wp" href="../guides/${i.gid}.html">${i.image ? core.pic(i.image, 400) : `<span class="noph" aria-hidden="true">${icon(i.category, 52)}</span>`}<span class="mb">${esc(i.brand)}</span><span class="mn">${esc(i.name)}</span>${i.price != null ? `<span class="mp">${i.from ? "from " : ""}${rupees(i.price)}</span>` : ""}<span class="yw">${esc(p.W.say(i))}${p.W.quote(i) ? `<q>${esc(p.W.quote(i))}</q>` : ""}</span></a></li>`).join("")}</ul>${near.length ? `<h2>Close to this</h2><p class="rail2">${near.map((x) => `<a href="${x.slug}.html">${esc(name(x))}</a>`).join("")}</p>` : ""}` + foot); pages.push(url); }
  writeFileSync(join(dir, "index.html"), head("Search things made in India by what they do · Boot", "Sustainable, handmade, upcycled, organic, healthier or new: lists of things made in India, each with the reason it is there.", URLS, `<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@type": "CollectionPage", name: "Search by what it does", url: URLS, inLanguage: "en-IN" })}</script>`) + `<h1>Search by what it does</h1><p class="lede">Words like sustainable and healthy prove nothing on their own. Here, every thing shows why it is on the list.</p><form class="bf" action="../" method="get" role="search"><input type="search" name="q" placeholder="Sustainable bag, healthy snack, new sari" aria-label="Search Boot" autocomplete="off"></form>${Object.values(idx).map((g) => `<h2>${esc(g[0].word.replace(/:$/, ""))}</h2><p class="rail2">${g.map((p) => `<a href="${p.slug}.html">${esc(p.k ? p.noun[0].toUpperCase() + p.noun.slice(1) : "Everything")} <small>${p.l.length}</small></a>`).join("")}</p>`).join("")}` + foot);
  for (const f of readdirSync(dir)) { const p = join(dir, f), t = readFileSync(p, "utf8"); writeFileSync(p, t.replace('href="guide.css"', 'href="../guides/guide.css"').replace('<a class="all" href="./">All guides</a>', '<a class="all" href="./">All lists</a>')); }
  writeFileSync(join(dir, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${[URLS, ...pages].map((u) => `<url><loc>${u}</loc></url>`).join("\n")}\n</urlset>\n`); console.log(`search pages: ${pages.length}`);
}
writeFileSync(join(out, "guide.css"), readFileSync(join(root, "scripts/guide.css"), "utf8"));
console.log(`guides: ${catalog.length} pages + index + sitemap`);
