// The lists the understanding works from, read from the files in this repo (and the app's own, when the website is checked out beside it).
import { createRequire } from "node:module"; import { readFileSync, existsSync } from "node:fs"; import { fileURLToPath } from "node:url"; import { join } from "node:path";
const need = createRequire(import.meta.url), R = fileURLToPath(new URL("../", import.meta.url)), json = (p) => JSON.parse(readFileSync(p, "utf8"));
const SITE = [process.env.ZSITE, join(R, "../wt-next-site"), join(R, "../zeroingnow.com"), join(R, "..")].filter(Boolean).map((d) => join(d, "public/app")).find((d) => existsSync(join(d, "crafts.json")));
export const N = need(join(R, "app/need.js")), B = need(join(R, "app/guides-core.js")), Shelves = need(join(R, "app/shelves.js")), why = need(join(R, "app/why.js"));
const key = (u) => { try { const x = new URL(u); return x.hostname.replace(/^www\./, "") + x.pathname.replace(/\/$/, ""); } catch { return ""; } };
export function context(day = 20447) {
  const items = B.assignIds(json(join(R, "app/catalog.json")).items).filter((i) => !i.gone), makers = json(join(R, "app/brands/brands.json")).brands, by = Object.fromEntries(makers.map((m) => [m.name, m])), india = json(join(R, "app/india/find.json")), states = json(join(R, "app/india/india.json")).s.map((s) => [s.id, s.n, s.h]), mk = json(join(R, "app/india/makers.json")).m, districtOf = {};
  for (const s in mk) for (const d in mk[s]) if (d) for (const m of mk[s][d]) districtOf[m[0]] = d;
  const facts = SITE ? json(join(SITE, "facts.json")) : { craft: {} }, crafts = SITE ? json(join(SITE, "crafts.json")).items : [], own = SITE ? json(join(SITE, "own.json")).items : {}, of = {}; for (const [c, l] of Object.entries(facts.craft || {})) for (const k of l) (of[k] ??= []).push(c);
  const stateId = (p) => { const s = String(p || "").split(",").pop().trim(); return states.find((x) => x[1] === (s === "New Delhi" ? "Delhi" : s))?.[0] || ""; };
  return { items, makers, makerOf: (i) => by[i.brand] || {}, india, states, districtOf, stateId, crafts, craftsOf: (i) => of[key(i.url)] || [], own: (i) => own[key(i.url)], timeOf: (i) => facts.time?.[key(i.url)], handsOf: (i) => facts.hands?.[key(i.url)], backOf: (m) => facts.back?.[m?.id], cost: (i) => i.price, why, Shelves, B, day, today: "2026-12-25" };
}
