// Every brand gets one line of its own: short, unlike any other, and free of words that say nothing or can't be proved.
import assert from "node:assert/strict"; import { readFileSync } from "node:fs";
const B = JSON.parse(readFileSync("app/brands/brands.json", "utf8")).brands, seen = new Set();
for (const b of B) { const l = b.only; assert.ok(l, "no line for " + b.name); const n = l.split(/\s+/).length;
  assert.ok(n >= 3 && n <= 11, `${b.name}: ${n} words`); assert.ok(!seen.has(l.toLowerCase()), "same line twice: " + l); seen.add(l.toLowerCase());
  assert.ok(!/\b(best|leading|premium|luxury|finest|unique|authentic|world[- ]class|timeless|elegan|passion|curated|one[- ]stop|natural|pure|only|first ever|no\.? ?1|water[- ]based|fake)\b/i.test(l), "empty or unprovable word: " + l); }
console.log("brand lines ok: " + B.length);
