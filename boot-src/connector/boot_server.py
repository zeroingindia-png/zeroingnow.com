"""Boot by Zeroing: a free connector that gives Claude, ChatGPT or any MCP client a small brand's core-team tools.

It runs on your own computer, needs no paid API and no account, and saves data:
pages are read as text only, capped in size, and cached on disk for a day.

    python boot_server.py           # for Claude Desktop and other local apps (stdio)
    python boot_server.py --http    # serves http://127.0.0.1:8000/mcp for apps that connect over HTTP
"""
from __future__ import annotations

import csv
import datetime as dt
import hashlib
import ipaddress
import json
import os
import re
import socket
import sys
import time
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import quote_plus, urljoin, urlparse

import httpx

try:  # MCP Python SDK 2.x
    from mcp.server.mcpserver import MCPServer as _Server
except ImportError:  # MCP Python SDK 1.x
    from mcp.server.fastmcp import FastMCP as _Server

VERSION = "0.1.0"
HOME = Path(os.environ.get("BOOT_HOME", Path.home() / ".zeroing-boot"))
CACHE = HOME / "cache"
FACTS = HOME / "fact-desk.csv"
MAX_BYTES = 2_000_000          # never download more than 2 MB for one page
CACHE_SECONDS = 24 * 3600       # reuse a page for a day instead of fetching it again
UA = "BootByZeroing/" + VERSION + " (+https://github.com/zeroingindia-png/zeroing-boot)"
FACT_FIELDS = ["claim", "value", "source_url", "source_name", "as_of", "sample", "verdict", "used_in", "logged_on"]

mcp = _Server(
    "Boot by Zeroing",
    instructions=(
        "Tools for a small Indian brand's core team: read pages as text, audit a site's SEO, flag claims that need proof, "
        "find keyword ideas, compare competitors' public pages, list free official research sources, and keep a fact desk. "
        "Cite the URL for every fact. Never invent numbers, reviews or certifications."
    ),
)


# ---------- safe, low-data fetching ----------

class UnsafeURL(ValueError):
    pass


def _check_url(url: str) -> str:
    """Allow only public http(s) pages, so a prompt can't point the tool at your router or local files."""
    if re.match(r"^[a-z][a-z0-9+.-]*:", url, re.I) and not re.match(r"^https?://", url, re.I):
        raise UnsafeURL("Only http and https web addresses are allowed.")
    if not re.match(r"^https?://", url, re.I):
        url = "https://" + url
    p = urlparse(url)
    if p.scheme not in ("http", "https") or not p.hostname:
        raise UnsafeURL("Only http and https web addresses are allowed.")
    try:
        infos = socket.getaddrinfo(p.hostname, p.port or (443 if p.scheme == "https" else 80))
    except socket.gaierror as e:
        raise UnsafeURL(f"Could not find {p.hostname}.") from e
    for info in infos:
        ip = ipaddress.ip_address(info[4][0])
        if ip.is_private or ip.is_loopback or ip.is_link_local or ip.is_reserved or ip.is_multicast or ip.is_unspecified:
            raise UnsafeURL("Private or local network addresses are blocked.")
    return url


def _fetch(url: str) -> tuple[str, str]:
    """Return (final_url, html). Text pages only, capped at MAX_BYTES, cached for a day."""
    url = _check_url(url)
    CACHE.mkdir(parents=True, exist_ok=True)
    key = CACHE / (hashlib.sha256(url.encode()).hexdigest()[:24] + ".json")
    if key.exists() and time.time() - key.stat().st_mtime < CACHE_SECONDS:
        d = json.loads(key.read_text(encoding="utf-8"))
        return d["url"], d["html"]
    headers = {"User-Agent": UA, "Accept": "text/html,application/xhtml+xml,text/plain;q=0.9", "Accept-Encoding": "gzip, br"}
    with httpx.Client(follow_redirects=False, timeout=20, headers=headers) as c:
        for _ in range(5):  # follow redirects ourselves so each hop is checked
            with c.stream("GET", url) as r:
                if r.is_redirect:
                    url = _check_url(urljoin(url, r.headers.get("location", "")))
                    continue
                ctype = r.headers.get("content-type", "")
                if not any(t in ctype for t in ("html", "text", "xml")):
                    raise ValueError(f"Not a text page ({ctype or 'unknown type'}); skipped to save data.")
                body = b""
                for chunk in r.iter_bytes():
                    body += chunk
                    if len(body) > MAX_BYTES:
                        break
                r.raise_for_status()
                html = body[:MAX_BYTES].decode(r.encoding or "utf-8", errors="replace")
                key.write_text(json.dumps({"url": url, "html": html}), encoding="utf-8")
                return url, html
    raise ValueError("Too many redirects.")


class _Page(HTMLParser):
    SKIP = {"script", "style", "noscript", "svg", "template", "iframe"}

    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.title = ""
        self.meta: dict[str, str] = {}
        self.links: list[str] = []
        self.heads: list[tuple[str, str]] = []
        self.imgs = 0
        self.imgs_no_alt = 0
        self.canonical = ""
        self.lang = ""
        self.ld_types: list[str] = []
        self.ld_broken = 0
        self.text: list[str] = []
        self._skip = 0
        self._in = None
        self._buf = ""
        self._ld = False

    def handle_starttag(self, tag, attrs):
        a = {k: (v or "") for k, v in attrs}
        if tag == "html":
            self.lang = a.get("lang", "")
        if tag == "script" and a.get("type") == "application/ld+json":
            self._ld = True
        if tag in self.SKIP:
            self._skip += 1
        if tag == "meta":
            k = (a.get("name") or a.get("property") or "").lower()
            if k:
                self.meta[k] = a.get("content", "")
        elif tag == "link" and "canonical" in a.get("rel", "").lower():
            self.canonical = a.get("href", "")
        elif tag == "a" and a.get("href"):
            self.links.append(a["href"])
        elif tag == "img":
            self.imgs += 1
            if not a.get("alt", "").strip():
                self.imgs_no_alt += 1
        elif tag in ("title", "h1", "h2", "h3"):
            self._in, self._buf = tag, ""

    def handle_endtag(self, tag):
        if tag in self.SKIP and self._skip:
            self._skip -= 1
        if tag == "script":
            self._ld = False
        if tag == self._in:
            t = " ".join(self._buf.split())
            if tag == "title":
                self.title = t
            elif t:
                self.heads.append((tag, t))
            self._in = None

    def handle_data(self, data):
        if self._ld:
            try:
                d = json.loads(data)
                for x in d if isinstance(d, list) else d.get("@graph", [d]):
                    t = x.get("@type") if isinstance(x, dict) else None
                    if t:
                        self.ld_types += t if isinstance(t, list) else [t]
            except ValueError:
                self.ld_broken += 1  # broken JSON-LD on the page: counted, not fatal
        if self._in:
            self._buf += data
        if not self._skip:
            s = data.strip()
            if s:
                self.text.append(s)


def _parse(html: str) -> _Page:
    p = _Page()
    p.feed(html)
    return p


def _clean_text(p: _Page) -> str:
    return re.sub(r"\s+", " ", " ".join(p.text)).strip()


# ---------- tools ----------

def friendly(fn):
    """Return a plain error the AI can show the founder, instead of a crash."""
    import functools

    @functools.wraps(fn)
    def wrap(*a, **k):
        try:
            return fn(*a, **k)
        except UnsafeURL as e:
            return {"error": f"Blocked for safety: {e}"}
        except httpx.HTTPError as e:
            return {"error": f"Could not load the page: {e.__class__.__name__}. Check the address or try again later."}
        except Exception as e:  # noqa: BLE001
            return {"error": str(e)}
    return wrap


@mcp.tool()
@friendly
def read_page(url: str, max_chars: int = 6000) -> dict:
    """Read one public web page as plain text (no images or scripts), with its title, description and headings.
    Use it for a brand's own pages or a source you need to quote. max_chars caps the text returned (default 6000)."""
    final, html = _fetch(url)
    p = _parse(html)
    text = _clean_text(p)
    return {"url": final, "title": p.title, "description": p.meta.get("description", ""),
            "headings": [f"{t.upper()}: {h}" for t, h in p.heads[:40]],
            "text": text[: max(500, min(max_chars, 20000))], "truncated": len(text) > max_chars,
            "note": "Cite this URL for anything taken from the page."}


@mcp.tool()
@friendly
def audit_site(url: str) -> dict:
    """Check a website's basics for search and trust: title, description, headings, image alt text, canonical,
    language, structured data, social cards, HTTPS, robots.txt and sitemap. Returns findings with fixes."""
    final, html = _fetch(url)
    p = _parse(html)
    f: list[dict] = []

    def add(sev, what, fix):
        f.append({"severity": sev, "finding": what, "fix": fix})

    if not final.startswith("https://"):
        add("high", "Page is not served over HTTPS.", "Turn on HTTPS and redirect http to https.")
    n = len(p.title)
    if not n:
        add("high", "No page title.", "Add a title under 60 characters with the main keyword first.")
    elif n > 60:
        add("medium", f"Title is {n} characters; search results cut it near 60.", "Shorten it, main keyword first, brand last.")
    d = p.meta.get("description", "")
    if not d:
        add("high", "No meta description.", "Write one under 155 characters with one concrete fact and a reason to click.")
    elif len(d) > 160:
        add("low", f"Description is {len(d)} characters.", "Trim it to about 155.")
    h1 = [h for t, h in p.heads if t == "h1"]
    if len(h1) != 1:
        add("medium", f"{len(h1)} H1 headings on the page.", "Use exactly one H1 that says what the page is about.")
    if p.imgs_no_alt:
        add("medium", f"{p.imgs_no_alt} of {p.imgs} images have no alt text.", "Describe what each image shows, in plain words.")
    if not p.canonical:
        add("low", "No canonical link.", "Add <link rel=\"canonical\"> pointing to the page's own clean address.")
    if not p.lang:
        add("low", "No language set on <html>.", "Use lang=\"en-IN\" (or hi-IN etc.).")
    if not p.ld_types:
        add("medium", "No structured data.", "Add Organization on the home page, Product with INR price on product pages, BreadcrumbList.")
    if not p.meta.get("og:image"):
        add("low", "No og:image, so shared links show no picture.", "Add og:title, og:description and a 1200x630 og:image.")
    if not p.meta.get("viewport"):
        add("high", "No mobile viewport tag.", "Add <meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">.")
    root = f"{urlparse(final).scheme}://{urlparse(final).netloc}"
    extras = {}
    for path in ("/robots.txt", "/sitemap.xml", "/llms.txt"):
        try:
            _, body = _fetch(root + path)
            extras[path] = "found"
            if path == "/sitemap.xml":
                extras["sitemap_urls"] = body.count("<loc>")
            if path == "/robots.txt" and re.search(r"^Disallow:\s*/\s*$", body, re.M | re.I):
                add("high", "robots.txt blocks the whole site for some crawler.", "Check which user-agent is blocked and whether you mean it.")
        except Exception:
            extras[path] = "missing"
    if extras.get("/sitemap.xml") == "missing":
        add("medium", "No sitemap.xml at the site root.", "Publish one and submit it in Google Search Console.")
    order = {"high": 0, "medium": 1, "low": 2}
    return {"url": final, "title": p.title, "description": d, "h1": h1, "structured_data": sorted(set(p.ld_types)),
            "files": extras, "findings": sorted(f, key=lambda x: order[x["severity"]])}


CLAIMS = [
    (r"clinically (proven|tested|backed)|dermatologi(st|cally) (tested|approved|recommended)", "Test report naming the lab, sample size and date."),
    (r"\bFDA[- ]approved|FDA[- ]registered|approved by (CDSCO|FSSAI)", "In India CDSCO/FSSAI license products; they don't 'approve' brands. Show the licence number, or reword."),
    (r"certified organic|\borganic\b", "Certificate from an accredited body (e.g. NPOP/India Organic, Jaivik Bharat) with its number."),
    (r"\bISO\s?\d{3,5}|\bGMP[- ]certified", "Certificate number and who holds it (the brand or its manufacturer)."),
    (r"100%\s*natural|chemical[- ]free|toxin[- ]free|non[- ]toxic", "Usually impossible to prove; reword to the actual ingredients."),
    (r"\bno\.?\s?1\b|number one|india'?s (first|best|only)|\bbest\b", "Independent ranking or market data, dated; or remove."),
    (r"\bcures?\b|\bheals?\b|\btreats?\b|\bprevents?\b", "Health or medical effect: not allowed for cosmetics and most foods. Remove."),
    (r"eco[- ]friendly|sustainable|plastic[- ]free|carbon[- ]neutral|biodegradable", "The specific practice, and who checked it."),
    (r"hand[- ]?made|handloom|handcrafted|artisan", "Who makes it and where; first-hand or documented."),
    (r"only \d+ left|hurry|ends (today|tonight|in)|limited time|last chance", "Must be true at that moment, or it is a false-urgency dark pattern (CCPA 2023)."),
    (r"\b(was|mrp)\s*:?\s*(₹|rs\.?|inr)\s?[\d,]+", "The 'was'/MRP price must be real, not inflated to enlarge the discount."),
    (r"guarantee(d)?|money[- ]back|results? in \d+ days", "The exact terms, and that they are honoured."),
]


@mcp.tool()
@friendly
def claim_scan(url: str = "", text: str = "") -> dict:
    """Flag phrases on a page (or in pasted text) that need proof or may break Indian ad and consumer rules:
    clinical, organic, certification, 'natural', 'best', health, green, handmade, urgency, MRP and guarantee claims."""
    if url:
        _, html = _fetch(url)
        text = _clean_text(_parse(html))
    if not text:
        return {"error": "Give a url or some text."}
    hits = []
    for pat, proof in CLAIMS:
        for m in re.finditer(pat, text, re.I):
            s, e = max(0, m.start() - 70), min(len(text), m.end() + 70)
            hits.append({"phrase": m.group(0), "context": "…" + text[s:e].strip() + "…", "proof_needed": proof})
    seen, out = set(), []
    for h in hits:
        k = (h["phrase"].lower(), h["context"][:60])
        if k not in seen:
            seen.add(k)
            out.append(h)
    return {"source": url or "pasted text", "flags": out[:60], "count": len(out),
            "note": "A flag is a question to answer, not a verdict. Not legal advice."}


def _suggest(q: str) -> list[str]:
    out: list[str] = []
    with httpx.Client(timeout=10, headers={"User-Agent": UA}) as c:
        try:
            r = c.get("https://duckduckgo.com/ac/", params={"q": q, "kl": "in-en"})
            out += [x.get("phrase", "") for x in r.json()]
        except Exception as e:  # free endpoint may be down; Google suggestions still tried
            print(f"boot: duckduckgo suggestions unavailable: {e}", file=sys.stderr)
        try:
            r = c.get("https://suggestqueries.google.com/complete/search", params={"client": "firefox", "hl": "en", "gl": "in", "q": q})
            out += r.json()[1]
        except Exception as e:  # free endpoint may be down
            print(f"boot: google suggestions unavailable: {e}", file=sys.stderr)
    return [x for x in out if x]


@mcp.tool()
@friendly
def keyword_ideas(seed: str, expand: bool = False) -> dict:
    """Collect what Indian shoppers type around a seed word, from free public autocomplete (DuckDuckGo India, Google India).
    expand=True also tries question and buying modifiers (about 12 lookups). Shows what people type, not search volumes."""
    queries = [seed]
    if expand:
        queries += [f"{m} {seed}" for m in ("best", "how to", "why", "is")] + \
                   [f"{seed} {m}" for m in ("price", "for", "online", "vs", "review", "near me", "india", "under")]
    found: dict[str, int] = {}
    for q in queries:
        for s in _suggest(q):
            s = s.strip().lower()
            found[s] = found.get(s, 0) + 1
        time.sleep(0.3)
    ideas = sorted(found, key=lambda k: (-found[k], k))
    return {"seed": seed, "ideas": ideas[:120], "lookups": len(queries),
            "check_demand": f"https://trends.google.com/trends/explore?geo=IN&date=today%205-y&q={quote_plus(seed)}",
            "note": "Autocomplete lists real searches but not how many. Compare demand in Google Trends (link above). "
                    "These endpoints are free and unofficial and may stop working."}


PRICE = re.compile(r"(?:₹|rs\.?|inr)\s?([\d,]+(?:\.\d{1,2})?)", re.I)


@mcp.tool()
@friendly
def compare_competitors(urls: list[str]) -> dict:
    """Read up to 5 public pages (competitors' home or product pages) and line up their title, promise, headings and
    the rupee prices shown. Public pages only: never log in or use a brand's private data."""
    rows = []
    for u in urls[:5]:
        try:
            final, html = _fetch(u)
            p = _parse(html)
            text = _clean_text(p)
            prices = sorted({float(x.replace(",", "")) for x in PRICE.findall(text) if x.replace(",", "").replace(".", "").isdigit()})
            rows.append({"url": final, "title": p.title, "promise": p.meta.get("description", "") or (p.heads[0][1] if p.heads else ""),
                         "headings": [h for _, h in p.heads[:12]],
                         "prices_seen_inr": prices[:20], "structured_data": sorted(set(p.ld_types))})
        except Exception as e:
            rows.append({"url": u, "error": str(e)})
    return {"compared": rows, "note": "Describe what each does well. Cite each URL. Prices are as shown on the page today."}


SOURCES = {
    "Government data (search)": "https://www.data.gov.in/search?title={q}",
    "MoSPI (statistics ministry)": "https://www.mospi.gov.in/search/node?keys={q}",
    "PIB press releases": "https://www.google.com/search?q=site%3Apib.gov.in+{q}",
    "IBEF industry reports": "https://www.ibef.org/search?q={q}",
    "RBI publications": "https://www.google.com/search?q=site%3Arbi.org.in+{q}",
    "Google Trends, India, 5 years": "https://trends.google.com/trends/explore?geo=IN&date=today%205-y&q={q}",
    "Google Scholar": "https://scholar.google.com/scholar?q={q}+India",
    "Company filings (DRHPs at SEBI)": "https://www.google.com/search?q=site%3Asebi.gov.in+DRHP+{q}",
    "ASCI ad rulings": "https://www.google.com/search?q=site%3Aascionline.in+{q}",
    "Reddit India discussions": "https://www.reddit.com/search/?q={q}+india",
    "Amazon.in shopper questions": "https://www.amazon.in/s?k={q}",
    "Wayback Machine (archive a source)": "https://web.archive.org/save/{raw}",
}


@mcp.tool()
def research_links(topic: str) -> dict:
    """Return direct links to free, mostly official Indian sources for a topic: government data, statistics, press
    releases, industry reports, trends, filings, ad rulings and shopper discussions. Makes no network calls."""
    q = quote_plus(topic)
    return {"topic": topic, "links": {k: v.format(q=q, raw=topic) for k, v in SOURCES.items()},
            "how_to_use": "Open the official sources first. Log every number you take with fact_desk_add."}


@mcp.tool()
def fact_desk_add(claim: str, value: str, source_url: str, source_name: str, as_of: str,
                  sample: str = "", verdict: str = "check", used_in: str = "") -> dict:
    """Log one figure or claim in the brand's fact desk (a CSV on this computer). verdict: current, outdated, check or excluded.
    source_url must be the page that first published it."""
    if verdict not in ("current", "outdated", "check", "excluded"):
        return {"error": "verdict must be current, outdated, check or excluded"}
    HOME.mkdir(parents=True, exist_ok=True)
    new = not FACTS.exists()
    with FACTS.open("a", newline="", encoding="utf-8") as fh:
        w = csv.DictWriter(fh, fieldnames=FACT_FIELDS)
        if new:
            w.writeheader()
        w.writerow({"claim": claim, "value": value, "source_url": source_url, "source_name": source_name, "as_of": as_of,
                    "sample": sample, "verdict": verdict, "used_in": used_in, "logged_on": dt.date.today().isoformat()})
    return {"saved_to": str(FACTS), "claim": claim, "verdict": verdict}


@mcp.tool()
def fact_desk_list(search: str = "", verdict: str = "") -> dict:
    """List what is in the fact desk, optionally filtered by a word or a verdict."""
    if not FACTS.exists():
        return {"rows": [], "note": f"Nothing logged yet. Facts are saved to {FACTS}."}
    with FACTS.open(encoding="utf-8") as fh:
        rows = list(csv.DictReader(fh))
    if search:
        rows = [r for r in rows if search.lower() in json.dumps(r, ensure_ascii=False).lower()]
    if verdict:
        rows = [r for r in rows if r.get("verdict") == verdict]
    return {"file": str(FACTS), "count": len(rows), "rows": rows[-200:]}


def main() -> None:
    if "--http" in sys.argv:
        port = int(os.environ.get("PORT", "8000"))
        host = os.environ.get("HOST", "127.0.0.1")
        try:
            mcp.run("streamable-http", host=host, port=port)
        except TypeError:  # SDK 1.x takes host/port as settings
            mcp.settings.host, mcp.settings.port = host, port
            mcp.run("streamable-http")
    else:
        mcp.run("stdio")


if __name__ == "__main__":
    main()
