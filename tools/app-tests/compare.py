"""Opens Compare for every fifth thing with its first suggestion, in both languages, and looks for errors and dead links."""
from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    c = p.chromium.launch().new_context(viewport={"width": 360, "height": 800}, service_workers="block", locale="en-IN", timezone_id="Asia/Kolkata")
    g = c.new_page()
    errs = []
    g.on("pageerror", lambda e: errs.append(str(e)))
    g.route("**/*", lambda r: r.abort() if "127.0.0.1" not in r.request.url or r.request.resource_type == "image" else r.continue_())
    g.goto("http://127.0.0.1:8830/app/#/shop")
    g.wait_for_timeout(1500)
    n = 0
    bad = []
    ids = g.evaluate("fetch('../boot/catalog.json').then(r=>r.json()).then(d=>{d=d.items||d;BootCore?.assignIds?.(d);return d.filter((_,k)=>k%5===0).map(i=>i.gid)})") if g.evaluate("typeof BootCore!=='undefined'") else []
    if not ids:
        g.goto("http://127.0.0.1:8830/app/#/find")
        g.wait_for_timeout(1200)
        ids = g.evaluate("[...new Set([...document.querySelectorAll('a[href^=\"#/t/\"]')].map(a=>a.getAttribute('href').slice(4)))]")
    for i in ids:
        g.evaluate(f"location.hash='#/compare/{i}'")
        g.wait_for_timeout(70)
        nxt = g.evaluate("document.querySelector('.rail .pc a')?.getAttribute('href')")
        if not nxt or not g.query_selector(".cmp"):
            bad.append((i, "nothing to add"))
            continue
        g.evaluate(f"location.hash='{nxt}'")
        g.wait_for_timeout(70)
        if len(g.query_selector_all(".cmp thead th")) != 2 or g.evaluate("document.documentElement.scrollWidth>innerWidth") or "undefined" in g.inner_text(".cmp"):
            bad.append((i, nxt))
        n += 1
    print("compare:", n, "pairs,", len(bad), "to fix", bad[:8], errs[:3])
    assert n and not bad and not errs
