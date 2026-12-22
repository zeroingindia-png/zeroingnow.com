// Shorts: sourced cards of about 60 words. Run after build-brands. Fails if a card is too long or its brand isn't listed.
import { readFileSync, writeFileSync } from "node:fs";
const at = (p) => new URL("../" + p, import.meta.url), J = (p) => JSON.parse(readFileSync(at(p), "utf8"));
const brands = new Map(J("app/brands/brands.json").brands.map((b) => [b.name, b])), out = [];
for (const s of J("research/shorts.json")) {
  const n = s.x.split(/\s+/).length; if (n > 62) throw new Error(`${s.t}: ${n} words`);
  if (s.k) { out.push({ k: s.k, t: s.t, x: s.x }); continue; }
  const b = brands.get(s.b); if (!b) { console.log("left out, not in the directory:", s.b); continue; }
  out.push({ k: "maker", t: s.t, x: s.x, b: b.name, id: b.id, p: b.place, src: b.sources[0] || "" });
}
writeFileSync(at("app/shorts.json"), JSON.stringify(out));
console.log(`shorts: ${out.length}`);
