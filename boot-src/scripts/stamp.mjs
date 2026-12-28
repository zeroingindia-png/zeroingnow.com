// The last step before publishing. For every page: puts the release number on each local style and script, so a new page can never load an
// old file; adds safe.js, good.js, console.js and inside.js; and writes the page's own rule for what may run on it (a Content-Security-Policy). Only our files, and the exact
// inline scripts we wrote (known by their fingerprint), can run. A script someone sneaks in through a name, a review or a link does nothing.
import { readdirSync, readFileSync, writeFileSync } from "node:fs"; import { join } from "node:path"; import { fileURLToPath } from "node:url"; import { createHash } from "node:crypto"; import { createRequire } from "node:module";
const app = fileURLToPath(new URL("../app/", import.meta.url)), v = readFileSync(join(app, "sw.js"), "utf8").match(/boot-v(\d+)/)[1]; let n = 0;
const ENGINE = readFileSync(join(app, "config.js"), "utf8").match(/https:\/\/[a-z0-9.-]+/)[0];
export function policy(html) {
  const own = [...html.matchAll(/<script(?![^>]*\bsrc=)([^>]*)>([\s\S]*?)<\/script>/g)].filter(([, a]) => !/type="(application\/|text\/plain)/.test(a)).map(([, , code]) => "'sha256-" + createHash("sha256").update(code).digest("base64") + "'");
  return ["default-src 'none'", `script-src 'self' ${[...new Set(own)].join(" ")} https://eu-assets.i.posthog.com`.replace(/ +/g, " "), "style-src 'self' 'unsafe-inline'", "font-src 'self'", "img-src 'self' https: data: blob:", "media-src 'self' blob:",
    `connect-src 'self' ${ENGINE} https://raw.githubusercontent.com https://eu.i.posthog.com https://eu-assets.i.posthog.com data: blob:`, "manifest-src 'self'", "worker-src 'self'", "form-action 'self'", "base-uri 'none'", "object-src 'none'", "frame-src 'self'"].join("; ");
}
for (const f of readdirSync(app, { recursive: true })) { if (!String(f).endsWith(".html")) continue; const p = join(app, String(f)), s = readFileSync(p, "utf8"), up = "../".repeat(String(f).split(/[\\/]/).length - 1);
  let t = s.replace(/<meta http-equiv="Content-Security-Policy"[^>]*>/g, "").replace(/<script defer src="[^"]*(?:safe|good|console|inside)\.js[^"]*"><\/script>/g, "");
  if (!/<meta charset="utf-8">/i.test(t)) throw new Error("no charset line in " + f);
  t = t.replace(/<meta charset="utf-8">/i, (m) => `${m}<meta http-equiv="Content-Security-Policy" content="@@CSP@@"><script defer src="${up}safe.js"></script><script defer src="${up}good.js"></script><script defer src="${up}console.js"></script><script defer src="${up}inside.js"></script>`);
  t = t.replace(/(<(?:script|link)\b[^>]*?\b(?:src|href)=")([^":?]+\.(?:js|css))(?:\?v=\d+)?"/g, `$1$2?v=${v}"`);
  t = t.replace("@@CSP@@", policy(t)); if (t !== s) { writeFileSync(p, t); n++; } }
{ // the names and addresses of everything on the shelf, for the engine (worker/src/want.js)
  const core = createRequire(import.meta.url)("../app/guides-core.js"), at = (u) => { try { const x = new URL(u); return x.hostname.replace(/^www\./, "") + x.pathname.replace(/\/$/, ""); } catch { return ""; } };
  const l = core.assignIds(JSON.parse(readFileSync(join(app, "catalog.json"), "utf8")).items); writeFileSync(join(app, "shelf.json"), JSON.stringify({ ids: l.map((i) => i.gid), urls: [...new Set(l.map((i) => at(i.url)))].filter(Boolean) })); }
console.log(`stamped v${v}: ${n} pages`);
