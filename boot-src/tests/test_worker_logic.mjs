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
