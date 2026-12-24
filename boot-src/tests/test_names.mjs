// Protected names on a product page: the well-known ones, the long tail, and no false alarms.
import assert from "node:assert/strict"; import { giNames } from "../worker/src/product.js";
const n = (t) => giNames(t).map((x) => x.name);
assert.deepEqual(n("Roasted Mithila Makhana, 100 g, from a pond in Darbhanga"), ["Mithila Makhana"]); assert.ok(n("Pure lakadong turmeric powder").includes("Lakadong Turmeric")); assert.ok(n("A Channapatna toy train").some((x) => /Channapatna/.test(x))); assert.ok(n("Bastar dhokra horse").includes("Bastar Dhokra"));
assert.deepEqual(n("A cotton shirt, made in India, soft and light. Wash cold. Free delivery."), []); assert.deepEqual(n("A cup of tea and honey with rice"), []); assert.ok(giNames("Warangal Durries ".repeat(5)).length === 1); const t = Date.now(); giNames("word ".repeat(200000)); assert.ok(Date.now() - t < 1500);
console.log("protected names: ok");
{ const { readFileSync, readdirSync, existsSync } = await import("node:fs"), dir = new URL("../app/names/", import.meta.url), f = readdirSync(dir).filter((x) => x.endsWith(".html")); assert.ok(f.length >= 25);
  for (const x of f) { const t = readFileSync(new URL(x, dir), "utf8"); assert.ok(!/undefined|\[object|null</.test(t), x); assert.ok(t.includes("Wikipedia") || t.includes("विकिपीडिया"), x); for (const [, h] of t.matchAll(/href="((?:\.\.\/brands\/)?[a-z0-9-]+\.html)"/g)) assert.ok(existsSync(new URL(h, new URL(x, dir))), x + " → " + h); }
  const n = JSON.parse(readFileSync(new URL("names.json", dir), "utf8")); assert.ok(n.names.length > 550 && n.names.every((r) => r[2].every((k) => n.states[k]))); console.log("protected name pages: ok,", f.length); }
