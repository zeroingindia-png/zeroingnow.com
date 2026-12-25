"""Few hands left: the shelf in the Shop, on a maker, a craft and a thing; every line has its source. After an order, two questions, once."""
from playwright.sync_api import sync_playwright as P
bad = []; ok = lambda c, w: None if c else bad.append(w)
with P() as p:
    b = p.chromium.launch(); g = b.new_context(viewport={"width": 390, "height": 844}, locale="en-IN", timezone_id="Asia/Kolkata", service_workers="block").new_page()
    go = lambda u: (g.goto("http://localhost:8830/app/#" + u), g.wait_for_selector("#view h1"), g.wait_for_timeout(500))
    go("/store"); ok(g.locator(".fewb").count() >= 5, "shop shelf"); go("/store?c=Indso"); ok(g.locator(".fewb").count() == 1, "one banner in a brand's shop"); go("/m/indso"); ok(g.locator(".fewb").count() == 1, "maker banner")
    go("/craft/toda"); ok(g.locator(".few1").count() == 1, "craft note"); go("/few"); n = g.evaluate("window.ZFew ? document.querySelectorAll('.fewg>li,.fewn>li').length : 0"); ok(n >= 13, f"few page {n}"); ok(g.locator(".fewg a[target=_blank],.fewn a[target=_blank]").count() == n, "a source for each"); ok(g.evaluate("document.documentElement.scrollWidth") <= 390, "too wide")
    g.locator(".fewg .btn").first.click(); g.wait_for_timeout(500); ok("#/t/" in g.url and g.locator(".few1").count() == 1, "thing note")
    g.evaluate("localStorage.setItem('zeroing:why', JSON.stringify({on:1}))"); go("/orders"); g.reload(); g.wait_for_selector("#why2"); g.locator("#why2 .chip").first.click(); ok("almost" in g.inner_text("#why2"), "second question"); g.locator("#why2 .chip").first.click(); g.wait_for_timeout(200); ok(g.locator("#why2").count() == 0, "asked once")
    b.close()
print("few:", bad or "ok")
