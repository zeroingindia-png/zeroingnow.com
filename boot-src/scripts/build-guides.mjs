// Builds a static, crawlable guide page for every catalogue item into app/guides/, from app/catalog.json only.
// Run: node scripts/build-guides.mjs   (the pages ship with the app to zeroingnow.com/boot/guides/)
import { createRequire } from "node:module";
import { readFileSync, writeFileSync, mkdirSync, rmSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const core = require(join(root, "app/guides-core.js"));
const { esc, guideModel, guideHtml, assignIds, icon, rupees } = core;

const SITE = "https://zeroingnow.com/boot/guides/";
const catalog = assignIds(JSON.parse(readFileSync(join(root, "app/catalog.json"), "utf8")).items);
const out = join(root, "app/guides");
if (existsSync(out)) rmSync(out, { recursive: true });
mkdirSync(out, { recursive: true });

const head = (title, desc, canonical, extra = "") => `<!doctype html>
<html lang="en-IN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(desc)}"><link rel="canonical" href="${esc(canonical)}">
<meta name="theme-color" content="#f7f4ee"><link rel="icon" href="../icon-192.png"><link rel="stylesheet" href="guide.css"><link rel="stylesheet" href="../reviews.css">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}">${extra}</head><body>
<header class="top"><a class="mark" href="../#find" aria-label="Boot, home">boot<i></i></a><a class="all" href="./">All guides</a></header><main>`;
const foot = `</main><footer><p>Boot reads public pages and quotes them. A guide is not a verdict on a brand. <a href="https://zeroingnow.com/standards">Read the standard</a> · <a href="../#find">Open Boot</a></p></footer></body></html>\n`;

const link = (c) => `./${c.gid}.html`;
for (const it of catalog) {
  const m = guideModel(it, catalog);
  const live = `<a class="btn line" href="../?url=${encodeURIComponent(it.url)}#product">Check this page now</a>`;
  const ld = { "@context": "https://schema.org", "@type": "Product", name: it.name, brand: { "@type": "Brand", name: it.brand }, category: it.category, url: SITE + it.gid + ".html" };
  if (it.why) ld.description = it.why;
  if (it.price != null) ld.offers = { "@type": "Offer", price: String(it.price), priceCurrency: "INR", url: it.url };
  const desc = `${it.name} by ${it.brand}${it.price != null ? `, ${rupees(it.price)}` : ""}: what it is, who makes it, the price, what to check on the label and questions to ask. Plus similar picks from other Indian brands.`;
  const extra = `<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, "\\u003c")}</script>`;
  writeFileSync(join(out, it.gid + ".html"), head(`${it.name} by ${it.brand} · Boot guide`, desc, SITE + it.gid + ".html", extra) + guideHtml(m, { link, live }) + `<section class="prb" data-price-record="${esc(it.url)}" hidden></section><script src="../prices.js" defer></script><section class="rv" data-reviews="guide:${it.gid}" data-cat="${esc(it.category)}"></section><script src="../config.js"></script><script src="../reviews.js" defer></script>` + foot);
}

// The index: every guide, grouped by category, with the category's icon.
const cats = [...new Set(catalog.map((i) => i.category))];
const index = cats.map((c) => {
  const items = catalog.filter((i) => i.category === c).sort((a, b) => a.brand.localeCompare(b.brand) || a.name.localeCompare(b.name));
  return `<section id="${esc(core.slug(c))}"><h2>${icon(c)} ${esc(c)} <small>${items.length}</small></h2><ul class="minis">${items.map((i) => core.miniCard(i, link)).join("")}</ul></section>`;
}).join("\n");
writeFileSync(join(out, "index.html"), head("Product guides · Boot", `Plain guides to ${catalog.length} products from ${new Set(catalog.map((i) => i.brand)).size} homegrown Indian brands: what each is, who makes it, the price, what the label should show and what to ask.`, SITE) +
  `<h1>Product guides</h1><p class="lede">${catalog.length} things from ${new Set(catalog.map((i) => i.brand)).size} homegrown Indian brands. Each guide says what it is, who makes it, the price, what the label should show, what to ask, and what's similar.</p>
<nav class="cats">${cats.map((c) => `<a href="#${esc(core.slug(c))}">${icon(c, 18)} ${esc(c)}</a>`).join("")}</nav>${index}` + foot);

writeFileSync(join(out, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n<url><loc>${SITE}</loc></url>\n${catalog.map((i) => `<url><loc>${SITE}${i.gid}.html</loc>${i.seen ? `<lastmod>${i.seen}</lastmod>` : ""}</url>`).join("\n")}\n</urlset>\n`);
writeFileSync(join(out, "guide.css"), readFileSync(join(root, "scripts/guide.css"), "utf8"));
console.log(`guides: ${catalog.length} pages + index + sitemap`);
