// Which kinds of things have too few makers? Prints them, thinnest first, so the next makers we look for are the ones shoppers need.
// node scripts/thin-shelves.mjs [most makers a thin shelf may have, 3 unless told]
import { createRequire } from "node:module"; import { readFileSync } from "node:fs";
const C = createRequire(import.meta.url)("../app/guides-core.js"), MAX = Number(process.argv[2] || 3), m = new Map();
for (const i of JSON.parse(readFileSync(new URL("../app/catalog.json", import.meta.url), "utf8")).items) { if (i.gone || i.out) continue; const k = C.kindOf(i); if (!k) continue; const s = m.get(k) || { makers: new Set(), things: 0, told: 0 }; s.makers.add(i.brand); s.things++; if (i.gold && i.gold[0] / i.gold[1] >= .5) s.told++; m.set(k, s); }
for (const [k, s] of [...m].filter(([, s]) => s.makers.size <= MAX).sort((a, b) => a[1].makers.size - b[1].makers.size || a[1].told - b[1].told)) console.log(`${s.makers.size} makers, ${s.things} things, ${s.told} that tell enough: ${k} (${[...s.makers].join(", ")})`);
