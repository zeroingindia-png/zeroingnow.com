import { parse, claimScan, auditPage, checkUrl } from "../worker/src/index.js";
import fs from "node:fs";
const html = fs.readFileSync("/tmp/site/index.html", "utf8");
const p = parse(html);
console.log("title:", p.title.slice(0, 30), "| h1:", p.heads.filter(h => h[0] === "h1").length, "| ld:", p.ld, "| noalt:", p.imgsNoAlt);
console.log("claims:", claimScan(p.text).map(f => f.phrase).join(", "));
console.log("audit:", auditPage("https://x.in", p).findings.map(f => f.severity + ":" + f.finding.slice(0, 30)).join(" / "));
for (const u of ["http://127.0.0.1/", "localhost:8080", "file:///etc/passwd", "http://192.168.0.1", "http://[::1]/", "example.in"]) {
  try { console.log("allowed:", checkUrl(u)); } catch (e) { console.log("blocked:", u); }
}

// Regression: "<" inside a script (e.g. innerWidth<=760) once swallowed </script> and hid every heading after it.
import assert from "node:assert/strict";
const r = parse('<title>T</title><script>if(innerWidth<=760){x="</div>"}</script><h1>One</h1><p>a < b</p><svg/><h2>Two</h2>');
assert.equal(r.title, "T");
assert.deepEqual(r.heads, [["h1", "One"], ["h2", "Two"]]);
let t0 = Date.now(); parse("<p>" + "< ".repeat(1000000) + ">");
assert.ok(Date.now() - t0 < 2000, "stray < must not make parsing quadratic");
console.log("parser regression: ok");
