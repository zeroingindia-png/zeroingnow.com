// Boot by Zeroing: the free online engine behind the Boot app.
// Runs on Cloudflare Workers (free tier). Reads public pages as text only, checks them, and stores
// a run in the database ONLY when the founder ticks "share to improve Boot".

const UA = "BootByZeroing/0.1 (+https://github.com/zeroingindia-png/zeroingnow.com/tree/main/boot-src)";
const MAX_BYTES = 2_000_000;

const CORS = {
  "access-control-allow-origin": "*",
  "access-control-allow-methods": "GET,POST,OPTIONS",
  "access-control-allow-headers": "content-type",
};

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json; charset=utf-8", ...CORS } });

// ---------- safe fetch ----------
export function checkUrl(raw) {
  let url = String(raw || "").trim();
  if (/^[a-z][a-z0-9+.-]*:/i.test(url) && !/^https?:\/\//i.test(url)) throw new Error("Only http and https web addresses are allowed.");
  if (!/^https?:\/\//i.test(url)) url = "https://" + url;
  const u = new URL(url);
  const h = u.hostname.toLowerCase();
  if (h === "localhost" || h.endsWith(".local") || h.endsWith(".internal") ||
      /^(127\.|10\.|192\.168\.|169\.254\.|0\.|172\.(1[6-9]|2\d|3[01])\.)/.test(h) || h.startsWith("[") || !h.includes("."))
    throw new Error("Private or local network addresses are blocked.");
  return u.toString();
}

export async function fetchText(raw, ctx) {
  const url = checkUrl(raw);
  const cache = typeof caches !== "undefined" ? caches.default : null;
  const key = new Request("https://boot-cache/" + encodeURIComponent(url));
  if (cache) {
    const hit = await cache.match(key);
    if (hit) return { url: hit.headers.get("x-final-url") || url, html: await hit.text() };
  }
  const r = await fetch(url, { headers: { "user-agent": UA, accept: "text/html,text/plain;q=0.9" }, redirect: "follow" });
  if (!r.ok) throw new Error(`The page answered ${r.status}.`);
  const ct = r.headers.get("content-type") || "";
  if (!/html|text|xml/.test(ct)) throw new Error("Not a text page; skipped to save data.");
  const reader = r.body.getReader();
  const parts = [];
  let size = 0;
  while (size < MAX_BYTES) {
    const { done, value } = await reader.read();
    if (done) break;
    parts.push(value);
    size += value.length;
  }
  reader.cancel().catch(() => {});
  const html = new TextDecoder().decode(concat(parts).slice(0, MAX_BYTES));
  const finalUrl = checkUrl(r.url || url);
  if (cache) {
    const res = new Response(html, { headers: { "cache-control": "max-age=86400", "x-final-url": finalUrl } });
    const p = cache.put(key, res);
    ctx?.waitUntil ? ctx.waitUntil(p) : await p;
  }
  return { url: finalUrl, html };
}

function concat(parts) {
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let o = 0;
  for (const p of parts) { out.set(p, o); o += p.length; }
  return out;
}

// ---------- parse ----------
const decode = (s) => s.replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&#8377;|&#x20b9;/gi, "₹")
  .replace(/&quot;/g, '"').replace(/&#39;|&rsquo;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">");
const attr = (tag, name) => (tag.match(new RegExp(`\\b${name}\\s*=\\s*["']([^"']*)["']`, "i")) || [])[1] || "";

export function parse(html) {
  const meta = {};
  for (const m of html.matchAll(/<meta\b[^>]*>/gi)) {
    const k = (attr(m[0], "name") || attr(m[0], "property")).toLowerCase();
    if (k) meta[k] = decode(attr(m[0], "content"));
  }
  const heads = [...html.matchAll(/<(h[1-3])\b[^>]*>([\s\S]*?)<\/\1>/gi)]
    .map((m) => [m[1].toLowerCase(), decode(m[2].replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim()]).filter((x) => x[1]);
  const imgs = [...html.matchAll(/<img\b[^>]*>/gi)].map((m) => m[0]);
  const ld = [];
  for (const m of html.matchAll(/<script[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)) {
    try {
      const d = JSON.parse(m[1]);
      for (const x of Array.isArray(d) ? d : d["@graph"] || [d]) {
        const t = x && x["@type"];
        if (t) ld.push(...[].concat(t));
      }
    } catch { /* ignore broken JSON-LD */ }
  }
  const text = decode(html.replace(/<(script|style|noscript|svg|template|iframe)\b[\s\S]*?<\/\1>/gi, " ")
    .replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();
  const canon = (html.match(/<link\b[^>]*rel=["']canonical["'][^>]*>/i) || [""])[0];
  return {
    title: decode((html.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [, ""])[1]).replace(/\s+/g, " ").trim(),
    meta, heads, text, ld: [...new Set(ld)],
    imgs: imgs.length, imgsNoAlt: imgs.filter((t) => !attr(t, "alt").trim()).length,
    canonical: attr(canon, "href"), lang: attr((html.match(/<html\b[^>]*>/i) || [""])[0], "lang"),
  };
}

// ---------- checks ----------
export const CLAIMS = [
  [/clinically (proven|tested|backed)|dermatologi(st|cally) (tested|approved|recommended)/gi, "Test report naming the lab, sample size and date."],
  [/\bFDA[- ]approved|FDA[- ]registered|approved by (CDSCO|FSSAI)/gi, "In India CDSCO/FSSAI license products; they don't 'approve' brands. Show the licence number, or reword."],
  [/certified organic|\borganic\b/gi, "Certificate from an accredited body (e.g. NPOP/India Organic, Jaivik Bharat) with its number."],
  [/\bISO\s?\d{3,5}|\bGMP[- ]certified/gi, "Certificate number and who holds it (the brand or its manufacturer)."],
  [/100%\s*natural|chemical[- ]free|toxin[- ]free|non[- ]toxic/gi, "Usually impossible to prove; reword to the actual ingredients."],
  [/\bno\.?\s?1\b|number one|india'?s (first|best|only)|\bbest\b/gi, "Independent ranking or market data, dated; or remove."],
  [/\bcures?\b|\bheals?\b|\btreats?\b|\bprevents?\b/gi, "Health or medical effect: not allowed for cosmetics and most foods. Remove."],
  [/eco[- ]friendly|sustainable|plastic[- ]free|carbon[- ]neutral|biodegradable/gi, "The specific practice, and who checked it."],
  [/hand[- ]?made|handloom|handcrafted|artisan/gi, "Who makes it and where; first-hand or documented."],
  [/only \d+ left|hurry|ends (today|tonight|in)|limited time|last chance/gi, "Must be true at that moment, or it is a false-urgency dark pattern (CCPA 2023)."],
  [/\b(was|mrp)\s*:?\s*(₹|rs\.?|inr)\s?[\d,]+/gi, "The 'was'/MRP price must be real, not inflated to enlarge the discount."],
  [/guarantee(d)?|money[- ]back|results? in \d+ days/gi, "The exact terms, and that they are honoured."],
];

export function claimScan(text) {
  const seen = new Set(), flags = [];
  for (const [re, proof] of CLAIMS) {
    for (const m of text.matchAll(re)) {
      const s = Math.max(0, m.index - 70), e = Math.min(text.length, m.index + m[0].length + 70);
      const k = m[0].toLowerCase() + "|" + s;
      if (seen.has(k)) continue;
      seen.add(k);
      flags.push({ phrase: m[0], context: "…" + text.slice(s, e).trim() + "…", proof_needed: proof });
    }
  }
  return flags.slice(0, 60);
}

export function auditPage(url, p) {
  const f = [];
  const add = (severity, finding, fix) => f.push({ severity, finding, fix });
  if (!url.startsWith("https://")) add("high", "Page is not served over HTTPS.", "Turn on HTTPS and redirect http to https.");
  if (!p.title) add("high", "No page title.", "Add a title under 60 characters with the main keyword first.");
  else if (p.title.length > 60) add("medium", `Title is ${p.title.length} characters; search results cut it near 60.`, "Shorten it, main keyword first, brand last.");
  const d = p.meta.description || "";
  if (!d) add("high", "No meta description.", "Write one under 155 characters with one concrete fact and a reason to click.");
  else if (d.length > 160) add("low", `Description is ${d.length} characters.`, "Trim it to about 155.");
  const h1 = p.heads.filter((h) => h[0] === "h1").map((h) => h[1]);
  if (h1.length !== 1) add("medium", `${h1.length} H1 headings on the page.`, "Use exactly one H1 that says what the page is about.");
  if (p.imgsNoAlt) add("medium", `${p.imgsNoAlt} of ${p.imgs} images have no alt text.`, "Describe what each image shows, in plain words.");
  if (!p.canonical) add("low", "No canonical link.", 'Add <link rel="canonical"> pointing to the page\'s own clean address.');
  if (!p.lang) add("low", "No language set on <html>.", 'Use lang="en-IN" (or hi-IN etc.).');
  if (!p.ld.length) add("medium", "No structured data.", "Add Organization on the home page, Product with INR price on product pages, BreadcrumbList.");
  if (!p.meta["og:image"]) add("low", "No og:image, so shared links show no picture.", "Add og:title, og:description and a 1200x630 og:image.");
  if (!p.meta.viewport) add("high", "No mobile viewport tag.", 'Add <meta name="viewport" content="width=device-width, initial-scale=1">.');
  const order = { high: 0, medium: 1, low: 2 };
  return { title: p.title, description: d, h1, structured_data: p.ld, findings: f.sort((a, b) => order[a.severity] - order[b.severity]) };
}

async function keywordIdeas(seed, expand) {
  const qs = [seed];
  if (expand) {
    for (const m of ["best", "how to", "why", "is"]) qs.push(`${m} ${seed}`);
    for (const m of ["price", "for", "online", "vs", "review", "near me", "india", "under"]) qs.push(`${seed} ${m}`);
  }
  const found = new Map();
  await Promise.all(qs.map(async (q) => {
    const got = [];
    try {
      const r = await fetch("https://duckduckgo.com/ac/?kl=in-en&q=" + encodeURIComponent(q), { headers: { "user-agent": UA } });
      got.push(...(await r.json()).map((x) => x.phrase));
    } catch { /* free endpoint may be down */ }
    try {
      const r = await fetch("https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=in&q=" + encodeURIComponent(q), { headers: { "user-agent": UA } });
      got.push(...(await r.json())[1]);
    } catch { /* free endpoint may be down */ }
    for (const s of got.filter(Boolean)) { const k = s.toLowerCase().trim(); found.set(k, (found.get(k) || 0) + 1); }
  }));
  return {
    seed, ideas: [...found.keys()].sort((a, b) => found.get(b) - found.get(a) || a.localeCompare(b)).slice(0, 120),
    check_demand: "https://trends.google.com/trends/explore?geo=IN&date=today%205-y&q=" + encodeURIComponent(seed),
    note: "Autocomplete lists real searches but not how many. Compare demand in Google Trends.",
  };
}

const PRICE = /(?:₹|rs\.?|inr)\s?([\d,]+(?:\.\d{1,2})?)/gi;

// ---------- the anonymous learning database (opt-in only) ----------
// Stores: category, city tier, goal, which checks fired, keyword seeds. Never stores names, emails, phone numbers.
async function share(env, body) {
  if (!env.DB) return { saved: false, note: "No database is connected to this engine." };
  if (body.consent !== true) return { saved: false, note: "Nothing saved: consent was not given." };
  const clean = (s, n = 80) => String(s || "").replace(/[^\p{L}\p{N} .,&'/-]/gu, "").slice(0, n);
  const domain = (() => { try { return new URL(checkUrl(body.site)).hostname.replace(/^www\./, ""); } catch { return ""; } })();
  const id = crypto.randomUUID();
  await env.DB.prepare(
    "INSERT INTO runs (id, created, domain, category, city_tier, goal, high_findings, medium_findings, claim_types, keyword_seed, delete_token) VALUES (?,?,?,?,?,?,?,?,?,?,?)"
  ).bind(id, new Date().toISOString(), domain, clean(body.category), clean(body.city_tier, 20), clean(body.goal, 120),
    Number(body.high) || 0, Number(body.medium) || 0, clean((body.claim_types || []).join("|"), 400), clean(body.seed),
    crypto.randomUUID()).run();
  const row = await env.DB.prepare("SELECT delete_token FROM runs WHERE id=?").bind(id).first();
  return { saved: true, id, delete_token: row.delete_token, note: "Keep this token to delete your entry any time." };
}

async function forget(env, body) {
  if (!env.DB) return { deleted: 0 };
  const r = await env.DB.prepare("DELETE FROM runs WHERE id=? AND delete_token=?").bind(String(body.id || ""), String(body.delete_token || "")).run();
  return { deleted: r.meta?.changes || 0 };
}

async function insights(env) {
  if (!env.DB) return { runs: 0 };
  const total = await env.DB.prepare("SELECT COUNT(*) n FROM runs").first();
  const cats = await env.DB.prepare("SELECT category, COUNT(*) n, ROUND(AVG(high_findings),1) avg_high FROM runs GROUP BY category HAVING n>=5 ORDER BY n DESC LIMIT 20").all();
  return { runs: total.n, by_category: cats.results, note: "Groups with fewer than 5 brands are hidden." };
}

// ---------- router ----------
export default {
  async fetch(req, env, ctx) {
    if (req.method === "OPTIONS") return new Response(null, { headers: CORS });
    const { pathname, searchParams } = new URL(req.url);
    const body = req.method === "POST" ? await req.json().catch(() => ({})) : {};
    const q = (k) => body[k] ?? searchParams.get(k);
    try {
      switch (pathname) {
        case "/":
        case "/api":
          return json({ name: "Boot by Zeroing", version: "0.1", endpoints: ["/api/check", "/api/read", "/api/keywords", "/api/compare", "/api/share", "/api/forget", "/api/insights"] });
        case "/api/check": {
          const { url, html } = await fetchText(q("url"), ctx);
          const p = parse(html);
          return json({ url, audit: auditPage(url, p), claims: claimScan(p.text), checked: new Date().toISOString() });
        }
        case "/api/read": {
          const { url, html } = await fetchText(q("url"), ctx);
          const p = parse(html);
          const max = Math.min(Number(q("max_chars")) || 6000, 20000);
          return json({ url, title: p.title, description: p.meta.description || "", headings: p.heads.slice(0, 40).map((h) => `${h[0].toUpperCase()}: ${h[1]}`), text: p.text.slice(0, max), truncated: p.text.length > max });
        }
        case "/api/keywords":
          return json(await keywordIdeas(String(q("seed") || "").slice(0, 80), q("expand") === true || q("expand") === "true"));
        case "/api/compare": {
          const urls = [].concat(q("urls") || []).slice(0, 5);
          const rows = await Promise.all(urls.map(async (u) => {
            try {
              const { url, html } = await fetchText(u, ctx);
              const p = parse(html);
              const prices = [...new Set([...p.text.matchAll(PRICE)].map((m) => Number(m[1].replace(/,/g, ""))).filter((n) => n > 0))].sort((a, b) => a - b);
              return { url, title: p.title, promise: p.meta.description || (p.heads[0] || [, ""])[1], headings: p.heads.slice(0, 12).map((h) => h[1]), prices_seen_inr: prices.slice(0, 20) };
            } catch (e) { return { url: u, error: e.message }; }
          }));
          return json({ compared: rows });
        }
        case "/api/share": return json(await share(env, body));
        case "/api/forget": return json(await forget(env, body));
        case "/api/insights": return json(await insights(env));
        default: return json({ error: "Not found" }, 404);
      }
    } catch (e) {
      return json({ error: e.message }, 400);
    }
  },
};
