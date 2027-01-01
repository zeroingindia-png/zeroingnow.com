"""After each publish: open the site the way people do, and report anything broken.

- every page of zeroingnow.com, and a sample of Boot's hundreds of guide and brand pages, on a small phone and a laptop
- every link inside the site, followed once
- facts that must agree: the number of brands and products, wherever a page mentions them
A page that answers "busy" is tried again twice before it counts, so a red mark here always means something.
"""
import concurrent.futures as cf, json, random, re, sys, time, urllib.error, urllib.request
from playwright.sync_api import sync_playwright

SITE = "https://zeroingnow.com/"
UA = {"User-Agent": "ZeroingSiteCheck/2 (+https://zeroingnow.com)"}


def get(url, tries=3):
    for k in range(tries):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=25) as r:
                return r.status, r.read().decode("utf-8", "replace")
        except urllib.error.HTTPError as e:
            if e.code < 500 and e.code != 429:
                return e.code, ""
            err = e.code
        except Exception as e:      # noqa: BLE001 - any network trouble is worth one more try
            err = str(e)[:60]
        time.sleep(3 * (k + 1))
    return err, ""


CHECK = """() => { const W = innerWidth, out = [];
  const scrolls = (el) => { for (let a = el.parentElement; a; a = a.parentElement) { const o = getComputedStyle(a).overflowX; if (o === 'auto' || o === 'scroll' || o === 'hidden' || o === 'clip') return true; } return false; };
  if (document.documentElement.scrollWidth > W + 1) out.push('page scrolls sideways');
  for (const el of document.querySelectorAll('h1,h2,h3,p,a,button,li,figcaption')) { const r = el.getBoundingClientRect(); const cs = getComputedStyle(el);
    if (r.width && r.right > W + 1 && cs.position !== 'fixed' && !scrolls(el)) { out.push('off screen: ' + (el.textContent||'').trim().slice(0,50)); break; } }
  document.querySelectorAll('img').forEach(i => { if (!i.hasAttribute('alt')) out.push('image without alt: ' + i.src.split('/').pop().slice(0,60)); if (i.complete && i.naturalWidth === 0 && i.loading !== 'lazy' && i.src.startsWith(location.origin)) out.push('broken image: ' + i.src.split('/').pop().slice(0,60)); });
  if (!document.title) out.push('no title'); if (!document.querySelector('meta[name=description]')) out.push('no description');
  const h1 = [...document.querySelectorAll('h1')].filter(h => h.getClientRects().length); if (h1.length !== 1) out.push(h1.length + ' main headings on show');
  if (/\\{[A-Z_]{2,}\\}|undefined|\\[object Object\\]|NaN\\b/.test(document.body.innerText)) out.push('unfinished text: ' + (document.body.innerText.match(/.{0,30}(\\{[A-Z_]{2,}\\}|undefined|\\[object Object\\]|NaN\\b).{0,20}/)||[''])[0]);
  return out; }"""

problems = []


def main():
    maps = [m for m in ("sitemap.xml",) if m]
    urls = []
    for m in maps:
        urls += re.findall(r"<loc>([^<]+)</loc>", get(SITE + m)[1])
    many = [u for u in urls if "/boot/guides/" in u or "/boot/brands/" in u]
    few = [u for u in urls if u not in set(many)]
    random.seed(int(time.time()) // 86400)      # a different sample each day
    visit = few + random.sample(many, min(50, len(many)))

    # 1. pages, on a small phone and a laptop
    with sync_playwright() as p:
        b = p.chromium.launch()
        for w, h in ((360, 740), (1440, 900)):
            pg = b.new_page(viewport={"width": w, "height": h})
            for u in visit:
                issues = []
                for k in range(3):
                    try:
                        r = pg.goto(u, wait_until="domcontentloaded", timeout=45000)
                        pg.wait_for_timeout(500)
                        issues = ([] if r and r.ok else [f"HTTP {r.status if r else 'no response'}"]) + pg.evaluate(CHECK)
                    except Exception as e:      # noqa: BLE001
                        issues = [str(e)[:80]]
                    if not issues:
                        break
                    time.sleep(4 * (k + 1))
                problems.extend(f"[{w}px] {u}: {i}" for i in issues[:6])
        b.close()

    # 2. every link inside the site, once
    links, where = set(), {}
    with cf.ThreadPoolExecutor(6) as ex:
        for u, (_, t) in zip(visit, ex.map(get, visit)):
            t = re.sub(r"<script[\s\S]*?</script>", "", t)
            for h in re.findall(r'\bhref="([^"#]+)', t):
                h = h.replace("&amp;", "&")
                if re.match(r"(mailto|tel|https?:|//|data:|javascript:)", h) and not h.startswith(SITE):
                    continue
                full = urllib.parse.urljoin(u if u.endswith("/") or "." in u.rsplit("/", 1)[-1] else u, h).split("#")[0].split("?")[0]
                links.add(full)
                where.setdefault(full, u)
        todo = sorted(links - set(visit))
        got = dict(zip(todo, ex.map(get, todo)))
        busy = [u for u in todo if got[u][0] == 429]   # the host asked us to slow down: that is about our speed, not about the page
        for n in range(4):
            if not busy:
                break
            time.sleep(60)
            for u in busy:
                got[u] = get(u, 1)
                time.sleep(.3)
            busy = [u for u in busy if got[u][0] == 429]
        if busy:
            print(f"{len(busy)} links could not be checked, the host asked us to slow down. Not counted as broken.")
        for u in todo:
            code = got[u][0]
            if code not in (200, 429):
                problems.append(f"dead link {u} ({code}), on {where[u]}")

    # 3. facts that must agree everywhere
    brands = len(json.loads(get(SITE + "boot/brands/brands.json")[1])["brands"])
    things = sum(1 for i in json.loads(get(SITE + "boot/catalog.json")[1])["items"] if not i.get("gone"))
    for page in ("explore", "boot/", "boot/brands/", "boot/guides/", "boot/help.html", ""):
        text = re.sub(r"<[^>]+>", " ", re.sub(r"<(script|style)[\s\S]*?</\1>", " ", get(SITE + page)[1]))
        for n, what in re.findall(r"\b(\d{2,4}) (Indian brands|homegrown Indian brands|brands|makers and brands|Indian makers)\b", re.sub(r"\s+", " ", text)):
            if int(n) not in (brands, 100) and not (page == "explore" and what == "brands"):      # shelves show their own smaller counts
                problems.append(f"{SITE}{page} says {n} {what}; the directory has {brands}")
        for n in re.findall(r"\b(\d{3,4}) (?:of their )?products\b", text):
            if int(n) != things and page != "explore":
                problems.append(f"{SITE}{page} says {n} products; the shelves have {things}")
    t = re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", get(SITE + "explore")[1]))
    if f"{brands} Indian brands" not in t or f"{things:,} products" not in t:
        problems.append(f"{SITE}explore does not say {brands} brands and {things:,} products")
    print(f"Opened {len(visit)} pages twice, followed {len(todo)} more links. {brands} brands, {things} products.")


import urllib.parse  # noqa: E402
main()
for x in problems:
    print(" -", x)
print(f"{len(problems)} problem(s).")
sys.exit(1 if problems else 0)
