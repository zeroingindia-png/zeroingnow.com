"""A thing's own pictures: swipe, small ones, large view, keys, a broken one. The shelf rail and the small tags. A maker's own listing on the shelves."""
import sys, json
from playwright.sync_api import sync_playwright
B = (sys.argv[1] if len(sys.argv) > 1 else "http://localhost:8830") + "/app/"; bad = []; ok = lambda c, m: c or bad.append(m); PIC = "public/app/own/enso-vintage-blush.webp"
LIVE = [{"id": "a" * 14, "name": "Asha's <b>soap</b>", "price": 180, "cat": "Hair and body", "who": "Asha", "town": "Pune, Maharashtra", "of": "Neem oil", "how": "Cut by hand", "size": "90 g", "care": "Keep dry", "back": "We send another", "brand": "Asha Soap", "url": "https://ashasoap.in/products/one", "pics": [f"https://ashasoap.in/{i}.jpg" for i in range(8)], "updated": "2026-12-24"}, {"id": "bad", "name": "x", "url": "javascript:alert(1)"}]
with sync_playwright() as p:
    b = p.chromium.launch()
    for w, h, hi in ((320, 640, 0), (390, 844, 0), (390, 844, 1), (1280, 850, 0)):
        c = b.new_context(bypass_csp=True, viewport={"width": w, "height": h}, service_workers="block", has_touch=w < 700, timezone_id="Asia/Kolkata", reduced_motion="reduce"); g = c.new_page(); g.on("pageerror", lambda e: bad.append(f"{w} {e}")); n = f"{w}{'hi' if hi else ''} "
        if hi: g.add_init_script("localStorage.setItem('z:lang','hi')")
        def go(r):
            u = r.request.url
            if "localhost" in u or "127.0.0.1" in u: return r.continue_()
            if "/api/listings/live" in u: return r.fulfill(status=200, content_type="application/json", headers={"access-control-allow-origin": "*"}, body=json.dumps({"listings": LIVE}))
            if r.request.resource_type == "image" and "Enso_VintageBlush_3" not in u and "ashasoap.in/5" not in u: return r.fulfill(path=PIC)
            r.abort()
        g.route("**/*", go); g.goto(B); g.wait_for_function("window.ZApp && ZApp.list"); g.wait_for_timeout(500)
        # no page may show its own code, on any shelf
        for d in g.evaluate("window.Shelves.DEPTS.map(d => d.id)"):
            g.evaluate("d => ZApp.go('#/find?d=' + d)", d); g.wait_for_timeout(60); t = g.evaluate("document.body.innerText"); ok('alt="' not in t and 'width="' not in t, n + d + " shows code")
            ok(g.evaluate("[...document.querySelectorAll('.side a')].every(a => a.querySelectorAll('img').length === 1)"), n + d + " rail pictures")
        x = g.evaluate("[...document.querySelectorAll('.filters .chip, .mini select')].map(e => Math.round(e.getBoundingClientRect().height))"); ok(x and max(x) <= 36, f"{n}tags are large {x}"); ok(g.locator(".chips.mini").count() == 1, n + "one line of choices")
        g.evaluate("ZApp.go('#/find?d=clothes')"); g.wait_for_timeout(200); g.click("[data-sift]"); g.wait_for_timeout(200); g.check(".siftd input[data-u] >> nth=0"); g.click("[data-done]"); g.wait_for_timeout(250); ok("u=" in g.url, n + "price pick"); g.select_option("#so", "low"); g.wait_for_timeout(200); ok("s=low" in g.url and "u=" in g.url, n + "sort pick"); ok(g.evaluate("document.documentElement.scrollWidth-innerWidth") <= 0, n + "sideways")
        g.evaluate("ZApp.go('#/t/by-' + 'a'.repeat(14))"); g.wait_for_timeout(700); ok(g.locator(".gal .shot").count() == 8 or g.locator(".gal .shot").count() == 7, n + "maker's pictures"); ok("Asha's <b>soap</b>" in g.inner_text("h1"), n + g.inner_text("h1")); t = g.evaluate("document.querySelector('.face.b').textContent"); ok("Asha" in t and "Neem oil" in t and "We send another" in t, n + "label " + t[:200])
        g.evaluate("ZApp.go('#/t/' + ZApp.list.items.find(i => i.url.includes('ampor.in/products/enso-vintage-blush')).gid)"); g.wait_for_timeout(900); k = g.locator(".gal .shot").count(); ok(2 <= k <= 8, f"{n}pictures {k}"); ok(g.locator(".thumbs button").count() == k, n + "small ones")
        g.click(".thumbs button >> nth=1"); g.wait_for_timeout(300); ok(g.inner_text(".gn").startswith("2 /"), n + g.inner_text(".gn")); ok(g.get_attribute(".thumbs button >> nth=1", "aria-current") == "true", n + "small one marked"); g.focus(".gal"); g.keyboard.press("ArrowLeft"); g.wait_for_timeout(300); ok(g.inner_text(".gn").startswith("1 /"), n + "arrow key")
        g.click(".gal .shot >> nth=0", position={"x": 40, "y": 80}); g.wait_for_timeout(300); ok(g.is_visible("dialog.viewer"), n + "large"); g.keyboard.press("ArrowRight"); g.wait_for_timeout(300); ok(g.inner_text(".vn").startswith("2 /"), n + g.inner_text(".vn")); w == 390 and not hi and g.screenshot(path="/tmp/gal-large.png"); g.keyboard.press("Escape"); g.wait_for_timeout(150); ok(not g.is_visible("dialog.viewer"), n + "closes")
        g.click(".pill"); g.wait_for_timeout(700); ok(g.evaluate("document.querySelector('.tag').classList.contains('back')"), n + "turns"); g.click(".pill"); g.wait_for_timeout(600); g.screenshot(path=f"/tmp/gal-{w}{hi}.png"); ok(g.evaluate("document.documentElement.scrollWidth-innerWidth") <= 0, n + "sideways"); c.close()
    b.close()
print("gallery:", "ok" if not bad else bad[:14]); sys.exit(bool(bad))
