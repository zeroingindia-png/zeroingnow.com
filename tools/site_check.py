"""After each publish: open every page in the sitemap as a phone and a laptop and report anything broken."""
import re, sys, urllib.request
from playwright.sync_api import sync_playwright
SITE = "https://zeroingnow.com/"
urls = re.findall(r"<loc>([^<]+)</loc>", urllib.request.urlopen(SITE + "sitemap.xml").read().decode())
CHECK = """() => { const W = innerWidth, out = [];
  const scrolls = (el) => { for (let a = el.parentElement; a; a = a.parentElement) { const o = getComputedStyle(a).overflowX; if (o === 'auto' || o === 'scroll') return true; } return false; };
  if (document.documentElement.scrollWidth > W + 1) out.push('page scrolls sideways');
  for (const el of document.querySelectorAll('h1,h2,h3,p,a,button,li,figcaption')) { const r = el.getBoundingClientRect(); const cs = getComputedStyle(el);
    if (r.width && r.right > W + 1 && cs.position !== 'fixed' && !scrolls(el)) { out.push('off screen: ' + (el.textContent||'').trim().slice(0,50)); break; } }
  document.querySelectorAll('img').forEach(i => { if (!i.hasAttribute('alt')) out.push('image without alt: ' + i.src.split('/').pop()); if (i.complete && i.naturalWidth === 0 && i.loading !== 'lazy') out.push('broken image: ' + i.src.split('/').pop()); });
  if (!document.title) out.push('no title'); if (!document.querySelector('meta[name=description]')) out.push('no description');
  return out; }"""
problems = 0
with sync_playwright() as p:
    b = p.chromium.launch()
    for w, h in ((375, 812), (1440, 900)):
        pg = b.new_page(viewport={"width": w, "height": h})
        for u in urls:
            r = pg.goto(u, wait_until="domcontentloaded")
            pg.wait_for_timeout(400)
            issues = ([] if r and r.ok else [f"HTTP {r.status if r else 'no response'}"]) + pg.evaluate(CHECK)
            if issues:
                problems += len(issues)
                print(f"[{w}px] {u}\n   - " + "\n   - ".join(issues[:6]))
    b.close()
print(f"Checked {len(urls)} pages at phone and laptop width: {problems} problem(s).")
sys.exit(1 if problems else 0)
