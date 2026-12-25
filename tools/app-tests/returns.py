"""One returns line and one delivery line for each shop brand, the same on the thing, its brand's front, the bag, compare and buying.html; a way to write to the brand; no order lost; a maker's own listing shares a link that opens.
   Run after build.py, with public/ served on port 8830:  python3 tools/app-tests/returns.py"""
import json, re, sys, urllib.parse
from playwright.sync_api import sync_playwright
S = "http://localhost:8830/"; B = S + "app/"; bad = []; ok = lambda c, m: c or bad.append(m); flat = lambda t: re.sub(r"\s+", " ", t)
T = {"Indso": "indso-turmeric-milk-gel-with-saffron-and-honey", "Ampor": "ampor-enso-mystic-merlot", "Vedi Kade": "vedi-kade-coastal-marigold-stripe-handloom-saree"}
with sync_playwright() as p:
    b = p.chromium.launch()
    for hi in (0, 1):
        c = b.new_context(viewport={"width": 360, "height": 760}, service_workers="block", timezone_id="Asia/Kolkata"); c.add_init_script(f"localStorage.setItem('z:lang','{'hi' if hi else 'en'}')")
        def route(r):
            u = r.request.url
            if "localhost:8830" in u: return r.continue_()
            if "/cart/" in u: return r.fulfill(body="ok")
            if "/api/listings/live" in u: return r.fulfill(status=200, headers={"access-control-allow-origin": "*"}, content_type="application/json", body=json.dumps({"listings": [{"id": "abcdefghij1234", "name": "Test Basket", "brand": "Asha", "cat": "Home", "price": 700, "url": "https://asha.example.in/b", "pics": [], "town": "Agra, Uttar Pradesh", "of": "Sabai grass", "who": "Asha"}]}))
            return r.abort()
        c.route("**/*", route); g = c.new_page(); g.on("pageerror", lambda e: bad.append(str(e))); go = lambda u: (g.goto(B + u), g.wait_for_timeout(450))
        g.goto(S + "buying.html"); g.wait_for_timeout(700); page = flat(g.inner_text("main")); go("#/store"); g.wait_for_selector(".doors")
        for n, t in T.items():
            go("#/store?c=" + urllib.parse.quote(n)); d, r = [flat(x) for x in g.locator(".sfront dd").all_inner_texts()[:2]]; ok(len(r) > 20 and r in page, f"{hi} {n}: returns not the same in buying.html: {r}"); ok(d in page, f"{hi} {n}: delivery not the same: {d}")
            go("#/t/" + t); x = flat(g.inner_text("#view")); ok(r in x and d in x and "SIZE EXCHANGES" not in x, f"{hi} {n}: thing"); ok(g.locator(f'.right a[href^="mailto:"]').first.is_visible(), f"{hi} {n}: no way to write"); g.locator(".acts [data-bag]").first.click()
            go("#/compare/" + t); ok(r in flat(g.inner_text(".cmp")), f"{hi} {n}: compare"); go("#/bag"); x = flat(g.inner_text("#view")); ok(r in x and d in x, f"{hi} {n}: bag"); ok(g.evaluate("document.documentElement.scrollWidth<=innerWidth"), "bag too wide")
        with c.expect_page() as pg: g.locator("[data-pay]").first.click()
        pg.value.close(); go("#/me"); ok(g.locator("#did").count() == 1, "You doesn't ask"); go("#/orders"); ok(g.locator("#did").count() == 1, "Orders doesn't ask"); g.click("[data-did=yes]"); g.wait_for_timeout(400); ok(g.locator(".ords li").count() == 1 and not g.locator("#did").count(), "the order is not kept")
        go("#/t/by-abcdefghij1234"); g.wait_for_selector(".pd"); ok(g.locator("#want").count() == 0, "an ask box that can't work"); g.evaluate("Object.defineProperty(navigator,'share',{value:undefined,configurable:true})"); g.locator(".acts [data-share]").click(); ok(g.locator("[data-copy]").get_attribute("data-copy").endswith("/app/#/t/by-abcdefghij1234"), "a dead link"); c.close()
print("\n".join(dict.fromkeys(bad)) or "returns: ok"); sys.exit(bool(bad))
