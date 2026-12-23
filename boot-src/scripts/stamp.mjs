// Puts the release number on every local style and script link, so a new page can never load an old file from the browser's memory.
import { readdirSync, readFileSync, writeFileSync } from "node:fs"; import { join } from "node:path"; import { fileURLToPath } from "node:url";
const app = fileURLToPath(new URL("../app/", import.meta.url)), v = readFileSync(join(app, "sw.js"), "utf8").match(/boot-v(\d+)/)[1]; let n = 0;
for (const f of readdirSync(app, { recursive: true })) { if (!String(f).endsWith(".html")) continue; const p = join(app, String(f)), s = readFileSync(p, "utf8");
  const t = s.replace(/(<(?:script|link)\b[^>]*?\b(?:src|href)=")([^":?]+\.(?:js|css))(?:\?v=\d+)?"/g, `$1$2?v=${v}"`); if (t !== s) { writeFileSync(p, t); n++; } }
console.log(`stamped v${v}: ${n} pages`);
