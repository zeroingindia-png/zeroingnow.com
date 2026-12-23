// Runs after build.py. Makes the app's small pages for shared links, refreshes the money rates, and opens the doors on the day.
//   node tools/app_build.mjs            (uses today's date)
//   node tools/app_build.mjs --open     (as if it were already 1 January 2027)
import { readFileSync, writeFileSync, mkdirSync, readdirSync, statSync, rmSync } from "node:fs"; import { createRequire } from "node:module"; import { fileURLToPath } from "node:url"; import { join } from "node:path";
const PUBLIC = fileURLToPath(new URL("../public/", import.meta.url)), APP = join(PUBLIC, "app/"), SITE = "https://zeroingnow.com/", need = createRequire(import.meta.url), core = need(join(PUBLIC, "boot/guides-core.js"));
const OPENS = Date.UTC(2026, 11, 31, 18, 30), open = process.argv.includes("--open") || Date.now() >= OPENS; // midnight in India, 1 January 2027
const read = (f) => readFileSync(join(PUBLIC, f), "utf8"), json = (f) => JSON.parse(read(f)), h = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

// 1. one light page for each thing, so a link sent on WhatsApp shows its picture and name. A person is taken straight into the app.
const items = core.assignIds(json("boot/catalog.json").items), by = Object.fromEntries(json("boot/brands/brands.json").brands.map((b) => [b.name, b])), own = json("app/own.json"), key = (u) => u.replace(/^https?:\/\/(www\.)?/, "").split("?")[0].replace(/\/$/, "");
rmSync(join(APP, "t"), { recursive: true, force: true }); mkdirSync(join(APP, "t"), { recursive: true }); let n = 0;
for (const i of items) {
  if (i.gone) continue; const o = own.items[key(i.url)], name = i.name.replace(/\s*\|\s*/g, " · "), who = by[i.brand] || {}, cost = i.price ? `${i.from ? "from " : ""}₹${i.price.toLocaleString("en-IN")}` : "", img = o ? SITE + "app/" + o.img : core.small(i.image, 1200) || SITE + "app/og.jpg";
  const title = `${name}, from ${i.brand}`, about = [who.place, cost, "Turn the tag round to see who is behind it"].filter(Boolean).join(". ") + ".";
  writeFileSync(join(APP, "t", i.gid + ".html"), `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${h(title)} · Zeroing</title><meta name="description" content="${h(about)}"><meta name="robots" content="noindex"><link rel="canonical" href="${SITE}boot/guides/${i.gid}.html"><meta property="og:type" content="website"><meta property="og:site_name" content="Zeroing"><meta property="og:title" content="${h(title)}"><meta property="og:description" content="${h(about)}"><meta property="og:url" content="${SITE}app/t/${i.gid}.html"><meta property="og:image" content="${h(img)}"><meta name="twitter:card" content="summary_large_image"><link rel="icon" href="../icon-192.png"><link rel="stylesheet" href="../app.css"><script src="../t.js"></script></head>
<body><main class="wrap"><section class="stack" style="padding-top:12vh"><p class="sub">${h([i.brand, who.place].filter(Boolean).join(", "))}</p><h1>${h(name)}</h1><p class="price">${h(cost)}</p><p><a class="btn main" href="../#/t/${i.gid}">Open in Zeroing</a></p></section></main></body></html>
`); n++;
}
console.log(`app: ${n} pages for shared links`);

// 2. today's rates for the "about S$45" line. If the service is down, the last ones stay.
try {
  const r = await (await fetch("https://open.er-api.com/v6/latest/INR", { signal: AbortSignal.timeout(12000) })).json();
  if (r.result === "success" && r.base_code === "INR") { const next = Object.fromEntries(Object.keys(own.rates).map((c) => [c, r.rates[c]])); if (Object.entries(next).every(([c, v]) => v > 0 && v / own.rates[c] < 2 && v / own.rates[c] > .5)) { own.rates = next; own.ratesOn = r.time_last_update_utc; writeFileSync(join(APP, "own.json"), JSON.stringify(own)); console.log("app: rates of", r.time_last_update_utc); } }
} catch (e) { console.log("app: kept the last rates,", e.message); }

// 3. the doors. Anything between <!--app--> and <!--/app--> on the website waits for the day.
const pages = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? (/[\\/](boot|app|graphify-out)$/.test(p) ? [] : pages(p)) : f.endsWith(".html") ? [p] : []; }); let doors = 0;
for (const p of pages(PUBLIC)) { const t = readFileSync(p, "utf8"), u = open ? t.replace(/\s*<!--noapp-->[\s\S]*?<!--\/noapp-->/g, "").replace(/<!--\/?app-->/g, "").replace("&copy; 2026 Zeroing", "&copy; 2026 to 2027 Zeroing") : t.replace(/\s*<!--app-->[\s\S]*?<!--\/app-->/g, "").replace(/<!--\/?noapp-->/g, ""); if (u !== t) { writeFileSync(p, u); doors++; } }
if (open) {
  const f = join(APP, "index.html"); writeFileSync(f, readFileSync(f, "utf8").replace(/<meta name="robots" content="noindex">\n?/, ""));
  const s = read("sitemap.xml"); if (!s.includes(SITE + "app/<")) writeFileSync(join(PUBLIC, "sitemap.xml"), s.replace("</urlset>", `<url><loc>${SITE}app/</loc><lastmod>${new Date().toISOString().slice(0, 10)}</lastmod></url>\n</urlset>`));
  const l = read("llms.txt"); if (!l.includes(SITE + "app/")) writeFileSync(join(PUBLIC, "llms.txt"), l.trimEnd() + `\n\n## Zeroing, the app\n- [Zeroing app](${SITE}app/): free, no account. Find things made in India, turn the tag round to see who is behind them, and buy in the maker's own shop. Opened on 1 January 2027.\n`);
}
console.log(`app: ${open ? "doors open" : "doors shut until 1 January 2027"}, ${doors} pages touched`);
