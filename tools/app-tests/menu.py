"""The website's phone menu: every link can be reached, the page behind stays still, the bar does not jump."""
import sys
from playwright.sync_api import sync_playwright
B = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:8830"; bad = []; ok = lambda c, m: c or bad.append(m)
with sync_playwright() as p:
    b = p.chromium.launch()
    for w, h, u in ((320, 480, "/index.html"), (360, 620, "/index.html"), (390, 700, "/sell.html"), (360, 620, "/index.html?lang=hi"), (740, 340, "/standards.html")):
        c = b.new_context(viewport={"width": w, "height": h}, is_mobile=True, has_touch=True, service_workers="block"); g = c.new_page(); g.route("**/*", lambda r: r.continue_() if "localhost" in r.request.url else r.abort()); g.goto(B + u); g.wait_for_timeout(400); n = f"{w}x{h} {u} "
        for y in (900, 1300, 1290, 1500): g.evaluate(f"scrollTo({{top:{y},behavior:'instant'}})"); g.wait_for_timeout(450); ok(abs(g.evaluate("document.getElementById('head').getBoundingClientRect().top")) < 1, n + f"the bar moved at {y}")
        ok(g.evaluate("(() => { const r = document.getElementById('menu-open').getBoundingClientRect(); return r.right <= innerWidth && r.left >= 0 })()"), n + "menu button cut"); y0 = g.evaluate("scrollY"); (lambda r: g.touchscreen.tap(r["x"] + 20, r["y"] + 20))(g.locator("#menu-open").bounding_box()); g.wait_for_timeout(200)
        l = g.locator("#overlay nav a"); ok(l.count() > 8, n + "links"); l.last.scroll_into_view_if_needed(); r = l.last.bounding_box(); ok(r and r["y"] >= 0 and r["y"] + r["height"] <= h, n + f"last link out of reach {r}"); ok(g.locator("#overlay .overlay-top button").bounding_box()["y"] < 20, n + "close is lost"); ok(g.evaluate("scrollY") == y0, n + f"the page moved {y0} {g.evaluate('scrollY')}"); g.screenshot(path=f"/tmp/menu-{w}.png")
        g.wait_for_timeout(500); g.click("#overlay .overlay-top button"); g.wait_for_timeout(250); ok(not g.is_visible("#overlay") and g.evaluate("getComputedStyle(document.documentElement).overflowY") != "hidden", n + "stays locked"); c.close()
    b.close()
print("menu:", "ok" if not bad else bad); sys.exit(bool(bad))
