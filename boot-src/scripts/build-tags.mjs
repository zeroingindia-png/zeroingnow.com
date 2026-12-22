// Turns the daily price record into one small file per shop for the price tag. node scripts/build-tags.mjs <prices.json> <out dir>
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
const [, , IN, OUT] = process.argv, R = JSON.parse(readFileSync(IN, "utf8")).items, shops = {}, DAY = 864e5;
export const row = (r) => { const p = (r.p || []).filter((x) => x[1] > 0); if (!p.length || r.gone) return null; const from = Date.parse(r.c) - 30 * DAY, before = p.filter((x) => Date.parse(x[0]) <= from).at(-1), inside = p.filter((x) => Date.parse(x[0]) > from), use = [...(before ? [before] : []), ...inside]; return [Math.min(...use.map((x) => x[1])), use[0][0], r.c, r.m ? 1 : 0]; };
for (const [k, r] of Object.entries(R)) { const i = k.indexOf("/"), v = row(r); if (v && k.slice(i).includes("/products/")) (shops[k.slice(0, i)] ??= {})[k.slice(i).replace(/^.*\/products\//, "/products/")] = v; }
mkdirSync(OUT, { recursive: true }); for (const [h, v] of Object.entries(shops)) writeFileSync(`${OUT}/${h}.json`, JSON.stringify(v)); console.log(`tags: ${Object.keys(shops).length} shops`);
