# The shop: add, change, sold out, one checkout per brand with the right things and numbers, "did it go through", orders, buy again, junk in storage, Hindi, small phones. No checkout is really opened.
import json, re, sys
from playwright.sync_api import sync_playwright
bad = []; ok = lambda c, m: bad.append(m) if not c else None; B = "http://127.0.0.1:8830/app/"
with sync_playwright() as p:
    b = p.chromium.launch()
    for (w, H, hi) in [(390, 844, 0), (320, 568, 0), (390, 844, 1), (1280, 800, 0)]:
        n = f"{w}{'hi' if hi else ''}"; c = b.new_context(viewport={"width": w, "height": H}, service_workers="block", timezone_id="Asia/Kolkata"); g = c.new_page(); g.on("pageerror", lambda e: bad.append(f"{n} {e}")); went = []
        def route(r):
            u = r.request.url
            if "127.0.0.1" in u: return r.continue_()
            if "/cart/" in u: went.append(u); return r.fulfill(body="ok")
            return r.abort()
        c.route("**/*", route); g.goto(B)
        if hi: g.evaluate("localStorage.setItem('z:lang','hi')")
        g.goto(B + "#/store"); g.reload(); g.wait_for_selector(".doors a"); wide = lambda t: ok(g.evaluate("document.documentElement.scrollWidth-innerWidth") <= 0, f"{n} sideways {t}"); wide("front"); ok(g.locator(".doors a").count() == 4, "four doors"); g.screenshot(path=f"/tmp/store-{n}-front.png", full_page=True); g.goto(B + "#/store?a=1"); g.wait_for_timeout(300)
        ok(g.locator(".grid .pc:not(.askc)").count() == 25, "25 things"); ok(g.locator(".grid [data-bag]").count() == 25, "every one can be added"); wide("shop")
        t = [x.bounding_box() for x in g.locator(".tabs a").all()]; ok(all(x["width"] >= 44 for x in t), "tabs narrow"); ok(g.evaluate("[...document.querySelectorAll('.tabs a span')].every(e=>e.scrollWidth<=e.parentElement.clientWidth+1)"), f"{n} tab words cut")
        prices = lambda: [int(re.sub(r"\D", "", x)) for x in g.locator(".grid .p b").all_inner_texts()]
        g.goto(B + "#/store?s=low"); g.wait_for_timeout(200); x = prices(); ok(x == sorted(x), "low order"); g.goto(B + "#/store?s=high"); g.wait_for_timeout(200); x = prices(); ok(x == sorted(x)[::-1], "high order")
        g.goto(B + "#/store?c=Ampor"); g.wait_for_timeout(200); ok(g.locator(".grid .pc").count() == 10, "ten Ampor"); ok(g.inner_text("h1") == "Ampor", "brand front"); g.locator(".grid [data-bag]").nth(0).click(); g.locator(".grid [data-bag]").nth(2).click() if False else None
        ok(g.inner_text("#tabs .cnt") == "1", "count 1"); ok(g.locator("#bag").is_visible(), "bag bar")
        for _ in range(7):
            x = g.locator('.grid [data-by="1"]').first
            if x.is_enabled(): x.click()
        ok(g.inner_text("#tabs .cnt") == "5", "five at most")
        g.goto(B + "#/t/indso-calm-skin-duo-white-tea-gel-ashwagandha-gel"); g.wait_for_selector(".acts [data-bag]"); wide("thing"); g.click(".acts [data-bag]"); ok(g.locator(".acts .qty").count() == 1, "stepper"); g.wait_for_timeout(300); g.screenshot(path=f"/tmp/store-{n}-t.png")
        g.goto(B + "#/store?c=" + "Vedi%20Kade"); g.wait_for_timeout(200); g.locator(".grid [data-bag]").first.click(); g.goto(B + "#/bag"); g.wait_for_selector("[data-pay]"); wide("bag"); g.screenshot(path=f"/tmp/store-{n}-bag.png", full_page=True)
        ok(g.locator("[data-pay]").count() == 3, "three checkouts"); own = json.load(open("/home/claude/zeroingnow.com/public/app/own.json"))["items"]; vid = own["indso.in/products/control-by-night-calm-by-day"]["vid"]
        href = g.locator("[data-pay=Indso]").get_attribute("href"); ok(href.startswith(f"https://indso.in/cart/{vid}:1?utm_source=zeroing"), href); ok(":5?" in g.locator("[data-pay=Ampor]").get_attribute("href"), "ampor five")
        with c.expect_page() as pg: g.locator("[data-pay=Indso]").click()
        pg.value.wait_for_timeout(200); pg.value.close(); ok(went and "indso.in" in went[-1], "went to Indso"); g.wait_for_selector("#did", timeout=4000)
        g.click("[data-did=no]"); ok(g.locator("[data-pay]").count() == 3 and g.locator("#did").count() == 0, "not yet keeps the bag")
        with c.expect_page() as pg: g.locator("[data-pay=Indso]").click()
        pg.value.close(); g.wait_for_selector("#did"); g.click("[data-did=yes]"); g.wait_for_selector("[data-again]"); wide("orders"); ok("899" in g.inner_text(".ords"), "order total"); g.screenshot(path=f"/tmp/store-{n}-orders.png"); ok(g.inner_text("#tabs .cnt") == "6", "bag less the paid")
        g.click("[data-again]"); g.wait_for_selector("[data-pay=Indso]"); g.locator('[data-by="0"]').first.click(); ok(g.locator("[data-pay]").count() == 2, "taken out")
        # sold out: cannot be added, cannot be paid for
        g.evaluate("(()=>{const o=BootPrices.get; BootPrices.get=(u)=>({...(o(u)||{price:1,points:[],reads:1}),out:/ampor/.test(u)})})()") if g.evaluate("!!window.BootPrices") else None
        if g.evaluate("!!window.BootPrices"): g.goto(B + "#/store?c=Ampor"); g.wait_for_timeout(300); ok(g.locator(".grid > li .qty").count() + g.locator(".grid .bgc .sub").count() == 10 and g.locator(".grid .btn.sml[data-bag]").count() == 0, "sold out still sells"); g.goto(B + "#/bag"); g.wait_for_timeout(200); ok(g.locator("[data-pay=Ampor]").count() == 0, "pays for sold out")
        for j in ['{"a":', 'null', '7', '[null,1,{"g":"__proto__","n":3},{"g":"indso-calm-skin-duo-white-tea-gel-ashwagandha-gel","n":-4},{"g":"indso-calm-skin-duo-white-tea-gel-ashwagandha-gel","n":1e9},{"g":"<img src=x onerror=x()>","n":1}]']:
            g.evaluate("(j)=>{for(const k of ['zeroing:bag','zeroing:orders','zeroing:checkout'])localStorage.setItem(k,j)}", j)
            for u in ["#/bag", "#/orders", "#/store", "#/me", "#/"]: g.goto(B + u); g.wait_for_timeout(60); ok(g.locator("#view h1").count() == 1, f"junk {j[:9]} {u}")
        c.close()
print("\n".join(dict.fromkeys(bad)) or "store: ok"); sys.exit(bool(bad))
