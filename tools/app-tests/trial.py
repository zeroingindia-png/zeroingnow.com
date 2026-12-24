"""The test checkout and the things sold on asking: phone and computer, English and Hindi. Nothing may leave the page, and the bag must be as it was."""
import sys
from playwright.sync_api import sync_playwright
bad = []; ok = lambda c, m: bad.append(m) if not c else None; B = "http://127.0.0.1:8830/app/"
with sync_playwright() as p:
    b = p.chromium.launch()
    for w, H, hi in [(390, 844, 0), (320, 568, 0), (390, 844, 1), (1280, 800, 0)]:
        n = f"{w}{'hi' if hi else ''}"; c = b.new_context(viewport={"width": w, "height": H}, service_workers="block"); g = c.new_page(); g.on("pageerror", lambda e: bad.append(f"{n} {e}")); out = []
        c.route("**/*", lambda r: r.continue_() if "127.0.0.1" in r.request.url else (out.append((r.request.method, r.request.url, r.request.post_data or "")), r.abort()))
        g.goto(B); hi and g.evaluate("localStorage.setItem('z:lang','hi')"); wide = lambda t: ok(g.evaluate("document.documentElement.scrollWidth-innerWidth") <= 0, f"{n} sideways {t}")
        g.goto(B + "#/store"); g.reload(); g.wait_for_selector(".askc"); ok(g.locator(".askc").count() == 10, "ten Syzygy things"); ok(all("hello@syzygyliving.com" in a.get_attribute("href") for a in g.locator("[data-asked]").all()), "asks go to Syzygy"); wide("shop")
        g.locator(".grid [data-bag]").nth(0).click(); g.locator(".grid [data-by='1'].btn").nth(1).click(); g.goto(B + "#/bag"); g.click(".trialb a"); g.wait_for_selector("[data-trial='1']"); wide("address"); before = g.evaluate("localStorage.getItem('zeroing:bag')")
        g.fill("#tr-pin", "12"); g.fill("#tr-phone", "123"); g.fill("#tr-name", "<b>Zed</b>"); g.click("[data-trial] .btn.main"); ok(g.locator("[aria-invalid]").count() == 2, "two mistakes shown"); ok(g.evaluate("document.activeElement.id") == "tr-phone", "goes to the first mistake"); g.screenshot(path=f"/tmp/tr-{n}-1.png", full_page=True)
        g.fill("#tr-pin", "110 001"); g.fill("#tr-phone", "+91 90000 00000"); g.click("[data-trial] .btn.main"); g.wait_for_selector("[data-trial='2']"); ok(g.locator(".trial b >> text=Zed").count() == 0, "markup typed in runs"); wide("pay")
        g.check("[value=fail]"); g.click("[data-trial] .btn.main"); ok(g.locator("[role=alert]").count() == 1, "failed payment says so"); g.screenshot(path=f"/tmp/tr-{n}-2.png", full_page=True); g.check("[value=ok]"); g.click("[data-trial] .btn.main"); g.wait_for_selector(".track"); ok("TEST-" in g.inner_text(".trial"), "test number"); wide("parcels")
        while g.locator("[data-tr=move]").count(): g.locator("[data-tr=move]").first.click()
        ok(g.locator(".track li:not(.on)").count() == 0, "all arrived"); g.screenshot(path=f"/tmp/tr-{n}-3.png", full_page=True)
        ok(g.evaluate("localStorage.getItem('zeroing:bag')") == before, "bag changed"); ok("Zed" not in g.evaluate("JSON.stringify({...localStorage,...sessionStorage})"), "typed name kept"); ok(not any("Zed" in x[1] + x[2] or "cart" in x[1] for x in out), "something left the page")
        g.click("[data-tr=again]"); g.wait_for_selector("[data-trial='1']"); ok(g.input_value("#tr-name") == "Test Person", "starts clean")
        g.goto(B + "#/m/syzygy-living"); g.wait_for_selector(".askc"); wide("maker"); g.screenshot(path=f"/tmp/tr-{n}-m.png", full_page=True); c.close()
    # after opening day only testers see it
    c = b.new_context(service_workers="block"); g = c.new_page(); c.clock.install(time="2027-01-02T10:00:00+05:30"); c.route("**/*", lambda r: r.continue_() if "127.0.0.1" in r.request.url else r.abort())
    for q, want in [("", 0), ("?test", 1)]:
        g.goto(B + q + "#/store"); c.clock.run_for(2000); g.wait_for_selector(".grid .pc"); g.evaluate("localStorage.setItem('zeroing:bag',JSON.stringify([{g:'indso-calm-skin-duo-white-tea-gel-ashwagandha-gel',n:1}]))"); g.goto(B + q + "#/bag"); g.reload(); c.clock.run_for(2000); g.wait_for_selector("[data-pay]"); ok(g.locator(".trialb").count() == want, f"after opening {q or 'plain'}")
print("\n".join(dict.fromkeys(bad)) or "trial: ok"); sys.exit(bool(bad))
