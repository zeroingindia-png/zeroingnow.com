"""Product check screen: paste a link, and arrive from another app's share sheet. Needs run_all.sh's servers."""
from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    b = p.chromium.launch()
    for width in (390, 1280):
        pg = b.new_page(viewport={"width": width, "height": 860})
        errors = []
        pg.on("pageerror", lambda e, errs=errors: errs.append(str(e)))
        pg.add_init_script("window.BOOT_ENGINE='http://127.0.0.1:8799'; localStorage.setItem('boot:hello','1')")
        pg.goto("http://127.0.0.1:8798/index.html#product")
        pg.fill("#purl", "look at this https://glowco.example.in/products/glow-cream, thanks")
        pg.click("#pgo")
        pg.wait_for_selector("#presult:not(.hidden)")
        assert pg.input_value("#purl") == "https://glowco.example.in/products/glow-cream"
        assert "Not yet" in pg.inner_text("#pverdict")
        sc = pg.locator(".pscore").get_attribute("aria-label"); assert sc and sc.startswith("Page score "), sc
        v = pg.inner_text("#pverdict")
        assert "It leaves out" in v and ("Falls short on" in v) == (pg.locator(".meter button.fails").count() > 0), "fails are not called missing"
        assert pg.locator("#plist details.gl").count() == 7
        assert pg.locator(".meter button").count() == 7
        pg.click('.meter button[data-gl="origin"]')
        assert pg.locator("#gl-origin").get_attribute("open") is not None
        assert pg.locator("#pfacts div").count() == 3
        pg.click('[data-pv="label"]'); assert pg.locator("#pv-label").is_visible() and pg.locator("#plabel .chk").count() == 7
        assert "Kanchipuram Silk" in pg.inner_text("#plic") and pg.locator("#plic .chk.gi a").count() == 1, "GI names shown with a registry link"
        pg.click('[data-pv="price"]'); assert "₹2,000" in pg.inner_text("#pprice")
        pg.click('[data-pv="ai"]'); assert "Net quantity" in pg.inner_text("#pai") and "dropped" in pg.inner_text("#pai")
        pg.click('[data-pv="std"]')
        assert pg.locator("#pask li").count() >= 4
        pg.screenshot(path=f"/tmp/product-{width}.png", full_page=True)
        # arriving from the Android share sheet
        pg.goto("http://127.0.0.1:8798/index.html?text=" + "Check%20this%20https%3A%2F%2Fglowco.example.in%2Fp")
        pg.wait_for_selector("#presult:not(.hidden)")
        assert pg.url.endswith("#product"), pg.url
        # My files keeps the check; Ask Boot answers and files it too
        pg.click('[data-tab="more"]'); pg.wait_for_timeout(300)
        assert pg.locator("#files .frow").count() >= 1, "product check filed"
        pg.click('[data-tab="check"]'); pg.wait_for_timeout(200); pg.fill("#atask", "Write three honest captions for my gel"); pg.click("#ago")
        pg.wait_for_selector("#aout:not(.hidden)"); assert "honest marketing" in pg.inner_text("#askill").lower()
        assert not errors, errors
    # Hindi: the result screen reads in Hindi, quotes stay as written, no page errors
    pg = b.new_page(viewport={"width": 390, "height": 860}); errors = []
    pg.on("pageerror", lambda e: errors.append(str(e)))
    pg.add_init_script("window.BOOT_ENGINE='http://127.0.0.1:8799'; localStorage.setItem('boot:hello','1'); localStorage.setItem('boot:lang','hi')")
    pg.goto("http://127.0.0.1:8798/index.html#product"); pg.fill("#purl", "https://glowco.example.in/products/glow-cream"); pg.click("#pgo")
    pg.wait_for_selector("#presult:not(.hidden)"); pg.wait_for_timeout(300)
    v = pg.inner_text("#pverdict"); assert "पेज स्कोर" in v or "बताता" in v, v[:200]
    assert "इसमें नहीं है" in v, "three-line labels in Hindi"
    pg.screenshot(path="/tmp/product-hi.png", full_page=False)
    assert not errors, errors
    b.close()
print("product screen: ok")
