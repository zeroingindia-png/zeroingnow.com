"""The phone's Back button: a pop-up closes and nothing else moves, the map goes back a step at a time, and a long list opens where you left it.
   Run with public/ served on port 8830:  python3 tools/app-tests/back.py"""
import sys
from playwright.sync_api import sync_playwright
B = "http://localhost:8830/app/"; bad = []; ok = lambda c, m: c or bad.append(m)
with sync_playwright() as p:
    b = p.chromium.launch()
    for w in (360, 1280):
        c = b.new_context(viewport={"width": w, "height": 760}, service_workers="block", timezone_id="Asia/Kolkata"); g = c.new_page(); g.on("pageerror", lambda e: bad.append(str(e)))
        c.route("**/*", lambda r: r.continue_() if "localhost:8830" in r.request.url else r.abort()); wait = g.wait_for_timeout; up = lambda: g.locator("dialog[open]").count(); here = lambda: g.url.split("/app/")[1]; back = lambda: (g.go_back(), wait(700))
        g.goto(B + "#/shop"); g.wait_for_selector('a.chip[href="#/map"]'); g.click('a.chip[href="#/map"]'); g.wait_for_selector("[data-ready]"); wait(300)
        g.locator('.im-list [data-k="uttar-pradesh"]').click(); g.wait_for_selector('.im-list [data-k="varanasi"]'); wait(700); g.locator('.im-list [data-k="varanasi"]').click(); g.wait_for_selector(".im-pop[open]"); ok(here() == "#/map/uttar-pradesh/varanasi", f"{w} district in the address")
        back(); ok(here() == "#/map/uttar-pradesh" and not up() and g.locator(".im-back").count() == 1, f"{w} back closes the district: {here()} {up()}")
        g.locator('.im-list [data-k="varanasi"]').click(); wait(500); g.locator(".im-x").click(); wait(600); ok(here() == "#/map/uttar-pradesh" and not up(), f"{w} the cross: {here()}")
        back(); ok(here() == "#/map" and g.locator(".im-any").count() == 1, f"{w} back shows India: {here()}")
        back(); ok(here() == "#/shop" and not up() and "Categories" in g.inner_text("h1"), f"{w} back leaves the map: {here()}")
        g.go_forward(); wait(1200); ok(here() == "#/map" and g.locator(".im-any").count() == 1, f"{w} forward: {here()}")
        g.goto("about:blank"); g.goto(B + "#/map/uttar-pradesh/varanasi"); g.wait_for_selector(".im-pop[open]"); wait(300); ok(here() == "#/map/uttar-pradesh/varanasi", "a sent link keeps its place"); g.locator(".im-x").click(); wait(500); ok(here() == "#/map/uttar-pradesh" and not up(), f"sent link closed: {here()}")
        g.evaluate("location.hash='#/find?d=clothes'"); wait(400); ok(not up(), "nothing of the map left behind")
        # filter, share, picture
        n = g.locator("[role=status]").first.inner_text(); g.click("[data-sift]"); wait(200); ok(up() == 1, "filter opens"); back(); ok(not up() and here() == "#/find?d=clothes" and g.locator("[role=status]").first.inner_text() == n, f"{w} back closes the filter: {here()}")
        g.click("[data-sift]"); wait(200); g.locator(".siftd fieldset[data-g=m] label").first.click(); g.click("[data-done]"); wait(400); ok("m=" in here() and not up(), "filter used"); back(); ok(here() == "#/find?d=clothes", f"{w} back undoes the filter: {here()}")
        g.click("[data-sift]"); wait(200); g.click(".sf-x"); wait(400); ok(here() == "#/find?d=clothes" and not up(), "closed by the cross"); 
        for _ in range(2): g.click("[data-act=more]"); wait(200)
        a = g.locator(".grid .pc a").nth(60); a.scroll_into_view_if_needed(); wait(300); y = g.evaluate("scrollY"); a.click(); g.wait_for_selector(".pd"); wait(200); back(); ok(g.locator(".grid .pc").count() == 72 and abs(g.evaluate("scrollY") - y) < 80, f"{w} long list: {g.locator('.grid .pc').count()} {y} {g.evaluate('scrollY')}")
        back(); ok(not here().startswith("#/find"), f"{w} no dead press: {here()}")
        g.goto(B + "#/t/indso-calm-skin-duo-white-tea-gel-ashwagandha-gel"); g.wait_for_selector(".pd"); g.evaluate("Object.defineProperty(navigator,'share',{value:undefined,configurable:true})"); g.locator(".acts [data-share]").click(); wait(200); ok(up() == 1, "share sheet"); back(); ok(not up() and "/t/" in here(), "back closes the share sheet")
        g.locator("[data-large]").first.click(); wait(300); ok(up() == 1, "picture large"); back(); ok(not up() and "/t/" in here(), "back closes the picture")
        g.goto(B + "#/find?d=clothes&u=abc&f=xyz"); g.reload(); g.wait_for_selector(".grid .pc"); ok("NaN" not in g.inner_text("#view") and g.locator(".grid .pc").count() == 24, "a price that is not a number"); c.close()
print("\n".join(dict.fromkeys(bad)) or "back: ok"); sys.exit(bool(bad))
